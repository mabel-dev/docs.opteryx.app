---
title: CREATE PROPERTY GRAPH Statement — Opteryx Reference
description: SQL/PGQ CREATE PROPERTY GRAPH syntax and examples for defining a property graph over existing tables in Opteryx
---

# CREATE PROPERTY GRAPH

The `CREATE PROPERTY GRAPH` statement defines a property graph over tables that already exist. Some tables become vertex tables, and others become edge tables that connect vertices.

A property graph stores only its definition. Its vertices and edges are the rows of the tables it names, so it is never out of date and never needs refreshing. Query it with [GRAPH_TABLE](graph-table) or with [GQL](../advanced/adv-gql).

A graph can also build on other graphs with `INCLUDES`, adding its own tables to theirs without copying their definitions.

The definition is checked against its tables when it is created, and stored with every clause written out. [SHOW CREATE PROPERTY GRAPH](show-create) returns that stored text.

## Syntax

~~~sql
CREATE [ OR REPLACE ] PROPERTY GRAPH [ IF NOT EXISTS ] <graph_name>
  [ INCLUDES <included_graph> [, ...] ]
  VERTEX TABLES (
    <vertex_table> [, ...]
  )
  [ EDGE TABLES (
    <edge_table> [, ...]
  ) ];
~~~

`VERTEX TABLES` is optional when the graph has an `INCLUDES` clause.

Where `<vertex_table>` is:

~~~sql
<relation> [ AS <element_name> ]
  KEY ( <column> [, ...] )
  [ LABEL <label> ]
  [ { PROPERTIES ( <column> [ AS <property> ] [, ...] )
    | PROPERTIES ALL COLUMNS
    | NO PROPERTIES } ]
~~~

And `<edge_table>` is:

~~~sql
<relation> [ AS <element_name> ]
  KEY ( <column> [, ...] )
  SOURCE { KEY ( <column> [, ...] ) REFERENCES <vertex_element> ( <column> [, ...] ) | <vertex_element> }
  DESTINATION { KEY ( <column> [, ...] ) REFERENCES <vertex_element> ( <column> [, ...] ) | <vertex_element> }
  [ LABEL <label> ]
  [ { PROPERTIES ( <column> [ AS <property> ] [, ...] )
    | PROPERTIES ALL COLUMNS
    | NO PROPERTIES } ]
~~~

## Parameters

- **`<graph_name>`** — fully qualified as `<workspace>.<collection>.<graph_name>`. It shares
  the namespace with tables and views.
- **`INCLUDES <included_graph> [, ...]`** — other property graphs, each fully qualified,
  whose vertex and edge tables become part of this graph. This graph's edges can
  reference their vertex tables, and patterns can use their labels. The included
  definitions are not copied: they are read each time this graph is, so a change to an
  included graph takes effect here straight away. See
  [Building on Another Graph](#building-on-another-graph).
- **`<relation>`** — a table or view, fully qualified. The same relation can appear more
  than once, under different element names (for example, as a vertex table and as an edge
  table).
- **`<element_name>`** — the name this element goes by inside the graph. Edges use it in
  `REFERENCES` to name their vertex tables. It defaults to the relation's last name part,
  and must be unique within the graph, including the graphs it includes.
- **`KEY ( <column> [, ...] )`** — the columns that identify one vertex or one edge.
  Required on every element table, vertex and edge alike: Opteryx tables have no primary
  key for it to default to.
- **`SOURCE` / `DESTINATION`** — the edge's two ends. `KEY (...)` lists the edge table's
  columns, and `REFERENCES <vertex_element> (...)` lists the vertex table's key columns
  they match, in the same order and of the same number. The short form, a bare
  `<vertex_element>`, takes the columns from the edge relation's one informational
  `FOREIGN KEY` to that vertex table.
- **`LABEL <label>`** — the name patterns use for this element (`(p:Person)`,
  `-[:MANAGES]->`). It defaults to the element name. Each element table has one label, and
  each label belongs to one element table.
- `PROPERTIES ( <column> [ AS <property> ] [, ...] )` — the columns a pattern can read, and
  optionally the names it reads them by.
- `PROPERTIES ALL COLUMNS` — every column of the relation, as it is when the graph is
  created. This is the default when no properties clause is given.
- `NO PROPERTIES` — the element exposes no properties. This is common for edges whose
  only job is to connect two vertices.
- `OR REPLACE` — overwrite an existing graph's definition instead of failing.
- `IF NOT EXISTS` — leave an existing graph untouched instead of failing. Cannot be
  combined with `OR REPLACE`.

## Examples

### An Edge Table from a View
This is the graph the [GRAPH_TABLE](graph-table) and [GQL](../advanced/adv-gql) examples
use. It already exists in the public workspace. `countries` lists each country's
neighbours as a comma-separated string in its `borders` column, so a view splits that
into one row per border, and the view is the edge table:
~~~sql
CREATE VIEW public.geopolitics.country_borders AS
SELECT iso_alpha3 AS country, neighbour
FROM public.geopolitics.countries
CROSS JOIN UNNEST(SPLIT(borders, ',')) AS neighbour;

CREATE PROPERTY GRAPH public.geopolitics.borders
  VERTEX TABLES (
    public.geopolitics.countries AS countries KEY (iso_alpha3) LABEL Country
      PROPERTIES (iso_alpha3, country_name_common AS name, capital, region, subregion, area_km2)
  )
  EDGE TABLES (
    public.geopolitics.country_borders AS borders KEY (country, neighbour)
      SOURCE      KEY (country)   REFERENCES countries (iso_alpha3)
      DESTINATION KEY (neighbour) REFERENCES countries (iso_alpha3)
      LABEL BORDERS NO PROPERTIES
  );
~~~

### Vertices and Edges from Separate Tables
~~~sql
CREATE PROPERTY GRAPH acme.hr.org
  VERTEX TABLES (
    acme.hr.people AS people KEY (id) LABEL Person PROPERTIES (id, name),
    acme.hr.teams  AS teams  KEY (id) LABEL Team   PROPERTIES (id, name)
  )
  EDGE TABLES (
    acme.hr.memberships AS member_of KEY (person_id, team_id)
      SOURCE      KEY (person_id) REFERENCES people (id)
      DESTINATION KEY (team_id)   REFERENCES teams (id)
      LABEL MEMBER_OF NO PROPERTIES
  );
~~~

### An Edge Stored on Its Vertex Table
A `people` table with a `manager_id` column holds both the people and the reporting line
between them:
~~~sql
CREATE PROPERTY GRAPH acme.hr.reporting
  VERTEX TABLES (
    acme.hr.people AS people KEY (id) LABEL Person PROPERTIES (id, name)
  )
  EDGE TABLES (
    acme.hr.people AS manages KEY (id)
      SOURCE      KEY (manager_id) REFERENCES people (id)
      DESTINATION KEY (id)         REFERENCES people (id)
      LABEL MANAGES NO PROPERTIES
  );
~~~

### Renaming Properties
~~~sql
CREATE PROPERTY GRAPH acme.sales.accounts
  VERTEX TABLES (
    acme.sales.companies KEY (id) LABEL Company PROPERTIES (id, legal_name AS name)
  );
~~~

### Endpoints from a Foreign Key
If the edge table declares an informational foreign key, the endpoint can name just the
vertex table:
~~~sql
CREATE TABLE acme.social.knows (
  a BIGINT,
  b BIGINT,
  CONSTRAINT fk_a FOREIGN KEY (a) REFERENCES acme.social.people (id) NOT ENFORCED
);

CREATE PROPERTY GRAPH acme.social.g
  VERTEX TABLES (acme.social.people KEY (id) LABEL Person PROPERTIES (id, name))
  EDGE TABLES (
    acme.social.knows KEY (a, b)
      SOURCE people
      DESTINATION KEY (b) REFERENCES people (id)
      LABEL KNOWS NO PROPERTIES
  );
~~~
The stored definition spells the source out as `SOURCE KEY (a) REFERENCES people (id)`.

### One Edge Table, Several Labels
Each element table has one label. To split one table of typed links into several edge
labels, define a view per type and use each view as its own edge table:
~~~sql
CREATE VIEW acme.infra.runs_as AS
SELECT * FROM acme.infra.links WHERE relation = 'runs_as';

CREATE VIEW acme.infra.invokes AS
SELECT * FROM acme.infra.links WHERE relation = 'invokes';

CREATE PROPERTY GRAPH acme.infra.g
  VERTEX TABLES (acme.infra.resources AS resources KEY (id) LABEL Resource)
  EDGE TABLES (
    acme.infra.runs_as KEY (source_id, target_id)
      SOURCE      KEY (source_id) REFERENCES resources (id)
      DESTINATION KEY (target_id) REFERENCES resources (id)
      LABEL RUNS_AS NO PROPERTIES,
    acme.infra.invokes KEY (source_id, target_id)
      SOURCE      KEY (source_id) REFERENCES resources (id)
      DESTINATION KEY (target_id) REFERENCES resources (id)
      LABEL INVOKES NO PROPERTIES
  );
~~~

### Building on Another Graph
`public.security.threat_graph` is a graph of published vulnerability data: CVEs, the
weaknesses behind them, and the attack techniques that exploit them. This graph adds a
team's own images and scanner findings to it. The `has_finding` edge ends on `cves`, a
vertex table of the included graph:
~~~sql
CREATE PROPERTY GRAPH acme.estate.attack_surface
  INCLUDES public.security.threat_graph
  VERTEX TABLES (
    acme.estate.images AS images KEY (id) LABEL Image PROPERTIES (id, name)
  )
  EDGE TABLES (
    acme.estate.findings AS has_finding KEY (image_id, cve_id)
      SOURCE      KEY (image_id) REFERENCES images (id)
      DESTINATION KEY (cve_id)   REFERENCES cves (cve_id)
      LABEL HAS_FINDING NO PROPERTIES
  );
~~~
A pattern over `acme.estate.attack_surface` can now run from `Image` through
`HAS_FINDING` into `Cve`, and on along the included graph's own edges. The
[Querying graphs](/docs/guides/querying-graphs#building-on-another-graph) guide works
through a full example.

### Another Name for a Graph
A graph that includes one graph and adds nothing reads exactly as that graph does:
~~~sql
CREATE PROPERTY GRAPH acme.estate.threats
  INCLUDES public.security.threat_graph;
~~~

### Redefine a Graph
~~~sql
CREATE OR REPLACE PROPERTY GRAPH acme.hr.org
  VERTEX TABLES (acme.hr.people KEY (id) LABEL Person PROPERTIES (id, name, title));
~~~

## Notes

- **Checked when created.** Every relation must exist and be readable by you. Every key,
  endpoint, reference and property column must exist. Every `REFERENCES` must name a
  vertex table of this graph or of a graph it includes, with the same number of columns. Element names must be
  unique, labels must be unique across element tables, and property names must be unique
  within an element. A definition that breaks any of these rules is refused by name.
- **Names ignore case.** Element names and labels match whatever their case, in the
  definition and in patterns: `REFERENCES People` finds the vertex table `people`, and
  `(p:person)` matches the label `Person`. Two names that differ only by case are the
  same name, so a graph cannot have both.
- **Included graphs.**
  - You need `READ` on each included graph to create the graph, and so does everyone who
    queries it.
  - An element name or a label can belong to only one of the graphs. A clash is refused
    when the graph is created, with an error naming both graphs.
  - The check is repeated on every read, because an included graph can change. If it
    gains a name or label that this graph already uses, queries over this graph fail with
    that error until one of them is renamed.
  - An included graph cannot itself have an `INCLUDES` clause.
  - Dropping an included graph is not prevented. Graphs that include it then fail with
    "no such graph" until it is re-created or the clause is removed.
  - The stored definition keeps the `INCLUDES` clause and holds none of the included
    graphs' tables. This is the one part of a definition that is not written out in full.
- **Stored in full.** The stored definition writes out every element name, key, endpoint,
  label and property. `PROPERTIES ALL COLUMNS` and a missing properties clause are expanded
  to the column list, and a foreign-key endpoint is written out. A column added to a table
  later does not become a property until the graph is re-created, the same trade-off
  [CREATE VIEW](create-view) makes with its recorded columns.
- **One namespace.** A graph can't take the name of an existing table or view, and a table
  or view can't take a graph's name.
- **A foreign-key endpoint needs exactly one foreign key** from the edge table to that
  vertex table. With none, or with several, the statement is refused and names the
  problem. Foreign keys are single-column, so an endpoint taken from one is too.
- Requires `WRITE` on the graph's name, the same tier as [CREATE VIEW](create-view), and
  `READ` on every relation it names. See
  [Access and permissions](/docs/core-concepts/access-and-permissions).
- Anyone with `READ` on the graph can read its definition, including the names of the
  tables it maps. Unlike a view's, a graph's definition is meant for its readers: they need
  its labels and properties to write patterns.
- Creating a graph grants nobody access to its tables. Querying it needs `READ` on each
  table the query reads.
- **Not supported** (each is refused with an error naming it): expressions as properties,
  `DEFAULT LABEL`, more than one `LABEL` on an element table, and `ALTER PROPERTY GRAPH`.
- Graphs are stored in the workspace catalog. An embedded engine stores them in a local
  store workspace. Other connectors refuse graph DDL.

## See Also

- [Querying graphs](/docs/guides/querying-graphs)
- [DROP PROPERTY GRAPH](drop-property-graph)
- [GRAPH_TABLE](graph-table)
- [SHOW CREATE](show-create)
- [CREATE VIEW](create-view)
- [GQL](../advanced/adv-gql)
