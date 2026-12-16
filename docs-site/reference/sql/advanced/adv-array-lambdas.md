---
title: Array Lambdas in Opteryx - TRANSFORM, FILTER, ANY_MATCH, ALL_MATCH
description: Apply an expression to every element of an array in Opteryx. TRANSFORM maps, FILTER keeps matching elements, ANY_MATCH and ALL_MATCH test them - with NULL semantics, captures and the limits of the current release.
---

# Array Lambdas

Four functions take an array and a **lambda** - an expression that is evaluated once for
each element of the array:

| Function | Returns | |
|----------|---------|---|
| [`TRANSFORM(arr, LAMBDA x : expression)`](/docs/reference/sql/functions/transform) | `ARRAY` of the body's type | the body's result for every element |
| [`FILTER(arr, LAMBDA x : condition)`](/docs/reference/sql/functions/filter) | same type as `arr` | the elements for which the body is true |
| [`ANY_MATCH(arr, LAMBDA x : condition)`](/docs/reference/sql/functions/any_match) | `BOOLEAN` | true if the body is true for any element |
| [`ALL_MATCH(arr, LAMBDA x : condition)`](/docs/reference/sql/functions/all_match) | `BOOLEAN` | true if the body is true for every element |

## Writing a Lambda

`LAMBDA x : body` names one parameter, `x`, which stands for the current element. The
keyword is case-insensitive and the parameter can have any name.

~~~sql
SELECT TRANSFORM(SPLIT('Venus,Earth,Mars', ','), LAMBDA x : UPPER(x));
-- ['VENUS', 'EARTH', 'MARS']
~~~

~~~sql
SELECT name, TRANSFORM(SPLIT(name, 'a'), LAMBDA part : LENGTH(part))
  FROM $planets
 WHERE id <= 4;
~~~

| name    | |
|---------|---|
| Mercury | [7] |
| Venus   | [5] |
| Earth   | [1, 3] |
| Mars    | [1, 2] |

The body can be any scalar expression: functions, operators, `CASE`, `CAST`, `LIKE`, `IN`.

### Reading the row's other columns

The body can also read the row's other columns. Each element sees the values of the row
its array came from.

~~~sql
SELECT name, TRANSFORM(SPLIT('a,b', ','), LAMBDA x : x || '-' || name)
  FROM $planets
 WHERE id <= 2;
~~~

| name    | |
|---------|---|
| Mercury | ['a-Mercury', 'b-Mercury'] |
| Venus   | ['a-Venus', 'b-Venus'] |

An unqualified name that matches the parameter means the parameter. To reach a column with
the same name, qualify it:

~~~sql
SELECT p.id, TRANSFORM(SPLIT('1,2', ','), LAMBDA id : id || '-' || CAST(p.id AS VARCHAR))
  FROM $planets AS p
 WHERE p.id = 3;
-- 3 | ['1-3', '2-3']
~~~

## Keeping Elements: FILTER

`FILTER` keeps the elements for which the body is `TRUE`, in their original order. The
body must be `BOOLEAN`.

~~~sql
SELECT FILTER(SPLIT('Venus,,Earth,,Mars', ','), LAMBDA x : x <> '');
-- ['Venus', 'Earth', 'Mars']
~~~

~~~sql
SELECT name, FILTER(SPLIT(name, 'r'), LAMBDA part : LENGTH(part) > 1)
  FROM $planets
 WHERE id <= 4;
~~~

| name    | |
|---------|---|
| Mercury | ['Me', 'cu'] |
| Venus   | ['Venus'] |
| Earth   | ['Ea', 'th'] |
| Mars    | ['Ma'] |

## Testing Elements: ANY_MATCH and ALL_MATCH

`ANY_MATCH` is true when the body is true for at least one element; `ALL_MATCH` when it is
true for all of them. They return `BOOLEAN`, so they can be used directly as a predicate in
`WHERE`, `HAVING`, `CASE` and join conditions.

~~~sql
SELECT name
  FROM $planets
 WHERE ANY_MATCH(SPLIT(name, 'r'), LAMBDA part : LENGTH(part) = 1);
-- Mercury, Mars, Saturn, Uranus
~~~

~~~sql
SELECT name, ALL_MATCH(SPLIT(name, 'r'), LAMBDA part : LENGTH(part) > 1)
  FROM $planets
 WHERE id <= 4;
~~~

| name    | |
|---------|---|
| Mercury | false |
| Venus   | true |
| Earth   | true |
| Mars    | false |

Over an array built by an aggregate - here `FILTER` in the `SELECT` list:

~~~sql
SELECT LENGTH(name) AS n, FILTER(ARRAY_AGG(name), LAMBDA x : x LIKE 'M%')
  FROM $planets
 GROUP BY LENGTH(name)
 ORDER BY n;
~~~

| n | |
|---|---|
| 4 | ['Mars'] |
| 5 | [] |
| 6 | [] |
| 7 | ['Mercury'] |

and `ANY_MATCH` in `HAVING`:

~~~sql
SELECT LENGTH(name) AS n, COUNT(*)
  FROM $planets
 GROUP BY LENGTH(name)
HAVING ANY_MATCH(ARRAY_AGG(name), LAMBDA x : x LIKE 'M%');
~~~

| n | COUNT(*) |
|---|----------|
| 7 | 3 |
| 4 | 1 |

`ANY_MATCH(arr, LAMBDA x : x = v)` answers the same question as `v = ANY(arr)`. Use the
lambda form when the test is anything other than a comparison with one value.

## NULLs and Empty Arrays

| Input | TRANSFORM | FILTER | ANY_MATCH | ALL_MATCH |
|-------|-----------|--------|-----------|-----------|
| `NULL` array | `NULL` | `NULL` | `NULL` | `NULL` |
| empty array | `[]` | `[]` | `false` | `true` |
| a `NULL` element | passed to the body like any other value | | | |
| body is `NULL` for an element | that element is `NULL` | element is dropped | see below | see below |

`ANY_MATCH` and `ALL_MATCH` use three-valued logic, the same as `OR` and `AND` across the
elements:

- `ANY_MATCH` is `TRUE` if the body is true for any element; otherwise `NULL` if it is
  `NULL` for any element; otherwise `FALSE`.
- `ALL_MATCH` is `FALSE` if the body is false for any element; otherwise `NULL` if it is
  `NULL` for any element; otherwise `TRUE`.

`FILTER` drops an element whose body is `NULL`, just as `WHERE` drops a row.

## Composing

The result of one lambda function can be the input of another, or of any other array
function:

~~~sql
SELECT TRANSFORM(FILTER(SPLIT('3,10,,7', ','), LAMBDA x : x <> ''), LAMBDA x : CAST(x AS INTEGER) * 2);
-- [6, 20, 14]

SELECT SORT(TRANSFORM(SPLIT('b,C,a', ','), LAMBDA x : LOWER(x)));
-- ['a', 'b', 'c']
~~~

## Limitations

These are refused when the query is planned, each with its own error message:

- A lambda can only be the second argument of `TRANSFORM`, `FILTER`, `ANY_MATCH` or
  `ALL_MATCH`. It cannot be selected or stored as a value.
- A lambda takes exactly one parameter.
- The first argument must be an `ARRAY`.
- The body cannot contain an aggregate, a window function or a subquery.
- The body of `FILTER`, `ANY_MATCH` and `ALL_MATCH` must be `BOOLEAN`.
- The body cannot return an array, so `TRANSFORM` cannot build an array of arrays.
- The body cannot compute an array itself and use it, as in
  `LENGTH(SPLIT(x, ' '))` or a nested `ANY_MATCH` over `SPLIT(x, …)`. Arrays that come from
  the row, such as a column, can still be passed to the outer function.

## See Also

- [Working with Arrays](/docs/reference/sql/advanced/working-with-lists)
- [NULL semantics](/docs/reference/sql/advanced/null-semantics)
