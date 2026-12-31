---
title: SQL Functions — Opteryx Reference
description: Concise list of SQL functions with links to detail pages.
---

<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# Functions

The following functions are supported by Opteryx.  Click a name for details.

## Array Functions

- [ALL_MATCH](functions/all_match) — True if a lambda is true for every element of an array.
- [ANY_MATCH](functions/any_match) — True if a lambda is true for any element of an array.
- [FILTER](functions/filter) — Keep the elements of an array for which a lambda is true.
- [GREATEST](functions/greatest) — Return maximum element of an array.
- [LEAST](functions/least) — Return minimum element of an array.
- [SORT](functions/sort) — Sort an array.
- [TRANSFORM](functions/transform) — Apply a lambda to every element of an array.

## Conversion Functions

- [CAST](functions/cast) — Type conversion. `TRY_CAST` and `SAFE_CAST` are the non-raising forms - they yield NULL where `CAST` raises.
- [HUMANIZE](functions/humanize) — Format number in human-readable form.

## Date & Time Functions

- [CURRENT_DATE](functions/current_date) — Current date.
- [CURRENT_TIME](functions/current_time) — Current time.
- [CURRENT_TIMESTAMP](functions/current_timestamp) — Current timestamp.
- [DATEDIFF](functions/datediff) — Difference between two dates in the specified unit.
- [EXTRACT](functions/extract) — Extract a part from a date/timestamp.
- [FORMAT_TIMESTAMP](functions/format_timestamp) — Format date/timestamp as string (BigQuery FORMAT_TIMESTAMP/FORMAT_DATE convention: pattern first).
- [FROM_UNIXTIME](functions/from_unixtime) — Convert Unix timestamp to TIMESTAMP.
- [TIMEDIFF](functions/timediff) — Whole hours from time1 to time2.
- [TIME_BUCKET](functions/time_bucket) — Bucket date into fixed-width intervals.
- [UNIXTIME](functions/unixtime) — Convert TIMESTAMP to Unix epoch seconds.

## Hash & Encoding Functions

- [BASE64_DECODE](functions/base64_decode) — Base64 decode.
- [BASE64_ENCODE](functions/base64_encode) — Base64 encode.
- [BASE85_DECODE](functions/base85_decode) — Base85 decode.
- [BASE85_ENCODE](functions/base85_encode) — Base85 encode.
- [HASH](functions/hash) — Generic hash.
- [HEX_DECODE](functions/hex_decode) — Hex decode.
- [HEX_ENCODE](functions/hex_encode) — Hex encode.
- [MD5](functions/md5) — MD5 hash.
- [SHA1](functions/sha1) — SHA-1 hash.
- [SHA224](functions/sha224) — SHA-224 hash.
- [SHA256](functions/sha256) — SHA-256 hash.
- [SHA384](functions/sha384) — SHA-384 hash.
- [SHA512](functions/sha512) — SHA-512 hash.

## Misc

- [UTC_TIMESTAMP](functions/utc_timestamp) — Current UTC timestamp.

## Numeric Functions

- [ABS](functions/abs) — Absolute value.
- [CEILING](functions/ceiling) — Round up to nearest integer.
- [E](functions/e) — Euler's number e.
- [FLOOR](functions/floor) — Round down to nearest integer.
- [LOG](functions/log) — Logarithm with arbitrary base.
- [PHI](functions/phi) — Golden ratio φ.
- [PI](functions/pi) — Mathematical constant π.
- [POWER](functions/power) — Raise base to exponent (SQL-92).
- [ROUND](functions/round) — Round to nearest integer.
- [SIGN](functions/sign) — Sign of number (-1, 0, 1).
- [SQRT](functions/sqrt) — Square root.
- [TRUNC](functions/trunc) — Truncate a numeric or temporal value.

## String Functions

- [BM25](functions/bm25) — Rank rows by how well a column matches some words, by its text index.
- [CONCAT](functions/concat) — Concatenate strings.
- [CONCAT_WS](functions/concat_ws) — Concatenate strings with separator.
- [INITCAP](functions/initcap) — Capitalize first letter of each word.
- [LEFT](functions/left) — Extract leftmost characters.
- [LENGTH](functions/length) — Return length of string or number of elements in an array.
- [LEVENSHTEIN](functions/levenshtein) — Compute Levenshtein distance.
- [LOWER](functions/lower) — Convert string to lowercase.
- [LPAD](functions/lpad) — Left-pad string to width.
- [LTRIM](functions/ltrim) — Remove leading whitespace.
- [MATCH](functions/match) — Search a column by its text index or its embedding index.
- [OCTET_LENGTH](functions/octet_length) — Return the number of bytes in a string, regardless of string type.
- [POSITION](functions/position) — Find position of substring.
- [REGEXP_COUNT](functions/regexp_count) — Count regex matches.
- [REGEXP_EXTRACT](functions/regexp_extract) — Extract the first regex match.
- [REGEXP_REPLACE](functions/regexp_replace) — Replace using regex pattern.
- [REPLACE](functions/replace) — Replace all occurrences.
- [REVERSE](functions/reverse) — Reverse a string.
- [RIGHT](functions/right) — Extract rightmost characters.
- [RPAD](functions/rpad) — Right-pad string to width.
- [RTRIM](functions/rtrim) — Remove trailing whitespace.
- [SOUNDEX](functions/soundex) — Return Soundex code of string.
- [SPLIT](functions/split) — Split string into array.
- [SUBSTRING](functions/substring) — Extract substring.
- [TO_ASCII](functions/to_ascii) — Convert character to codepoint.
- [TO_CHAR](functions/to_char) — Convert codepoint to character.
- [TRIM](functions/trim) — Remove leading and trailing whitespace.
- [UPPER](functions/upper) — Convert string to uppercase.

## Struct/JSON Functions

- [JSONB_OBJECT_KEYS](functions/jsonb_object_keys) — Extract keys from JSON object.

## Text Similarity Functions

- [COSINE_DISTANCE](functions/cosine_distance) — Cosine distance between the embeddings of two texts.
- [COSINE_SIMILARITY](functions/cosine_similarity) — Cosine similarity between the embeddings of two texts.

## Utility Functions

- [COALESCE](functions/coalesce) — Return first non-null argument.
- [CONNECTION_ID](functions/connection_id) — The session's query id.
- [DATABASE](functions/database) — Current database name.
- [GENERATE_SERIES](functions/generate_series) — Build an array of evenly spaced integers or timestamps.
- [IFNOTNULL](functions/ifnotnull) — Return second argument if first is not null.
- [IFNULL](functions/ifnull) — Return value if not null, else default.
- [IIF](functions/iif) — Inline if: return second or third arg based on condition.
- [IP_TRUNC](functions/ip_trunc) — Network address of an IPv4 address for a given prefix length.
- [NORMAL](functions/normal) — Generate normally-distributed random numbers.
- [NULLIF](functions/nullif) — Return null if equal, else first value.
- [RANDOM](functions/random) — Generate random numbers.
- [RANDOM_STRING](functions/random_string) — Generate random bytes.
- [USER](functions/user) — Current user name.
