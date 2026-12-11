---
title: Traversing a Graph - Walk a Property Graph One Relationship at a Time
description: Traverse is a Studio page for walking a property graph by clicking, starting from one vertex and adding its neighbours one relationship at a time. How to start a walk, expand it, rewind it, share it, and turn it into a GRAPH_TABLE query.
---

# Traversing a Graph

**Traverse** walks a [property graph](/docs/guides/querying-graphs) by clicking. You start at one vertex, see how many neighbours it has along each relationship, and add the ones you want to the canvas. Then you select one of those and keep going. The path you took is drawn as the strongest line on the canvas and listed step by step, so you can always see how you got where you are.

Try it on the world's land borders, which you can walk without signing in: [`public.geopolitics.borders` in Traverse](https://opteryx.app/studio/traverse.html?graph=public.geopolitics.borders). Or on MITRE ATT&CK threat groups, techniques, software and mitigations: [`public.security.threat_graph`](https://opteryx.app/studio/traverse.html?graph=public.security.threat_graph).

<img src="/images/studio/traverse.png" alt="Traverse open on public.security.threat_graph. The canvas shows APT28, a threat group, with a ring of 25 technique vertices around it. A dark line labelled step 2, GROUP_USES_TECHNIQUE, runs from APT28 to LSASS Memory, which is selected and ringed by seven mitigations such as Credential Access Protection and Password Policies. The left panel lists the labels in view (Technique 25, ThreatGroup 1, Mitigation 7) and How you got here: 1 Found APT28, 2 Expanded APT28: 25 techniques, 3 Expanded LSASS Memory: 7 mitigations. The right panel shows LSASS Memory, Technique T1003.001, with its incoming and outgoing relationships, counts and Add buttons. The footer shows the last GRAPH_TABLE statement, 33 vertices, 32 edges and 15 reads." width="900">

This walk started at APT28, added 25 of the techniques it uses, then followed one of them, LSASS Memory, to the seven mitigations for it. [Open this walk](https://opteryx.app/studio/traverse.html?graph=public.security.threat_graph&trail=W3siZmluZCI6IlRocmVhdEdyb3VwIiwia2V5IjpbIkcwMDA3Il19LHsiZXhwYW5kIjoiVGhyZWF0R3JvdXAiLCJrZXkiOlsiRzAwMDciXSwiZWRnZSI6IkdST1VQX1VTRVNfVEVDSE5JUVVFIiwiZGlyIjoib3V0In0seyJleHBhbmQiOiJUZWNobmlxdWUiLCJrZXkiOlsiVDEwMDMuMDAxIl0sImVkZ2UiOiJNSVRJR0FURVMiLCJkaXIiOiJpbiIsIm4iOjd9XQ&sel=W3siZmluZCI6IlRlY2huaXF1ZSIsImtleSI6WyJUMTAwMy4wMDEiXX1d) to pick it up from there.

Traverse is for following connections you don't know in advance: which techniques does this group use, what mitigates the second one, which other groups use that. When you know the shape of the question, write it as a [`GRAPH_TABLE`](/docs/reference/sql/statements/graph-table) query instead, and Traverse can start that query for you.

## Opening a graph

- In Studio's catalog, open the menu on a property graph and choose **Traverse**.
- Or open `https://opteryx.app/studio/traverse.html?graph=<workspace>.<collection>.<name>` directly.

The graph's name in the header is a picker, so you can switch to another graph you can read.

## Starting a walk

The empty canvas offers a few example vertices for graphs that have them. Otherwise, use **Find** in the header (press `/`): pick a label, type part of a name or key, and choose a result. That vertex becomes step 1 of a new walk. If you already have a walk of more than one step, Traverse asks first, and the browser's Back button returns to the old walk.

Searching for a vertex that's already on the canvas selects it instead of starting over.

## Expanding

Select a vertex and its panel opens on the right:

- **Neighbours** lists each relationship the vertex has, grouped into **Incoming** and **Outgoing**, with the label at the far end and how many neighbours there are: `← BORDERS  Country · 9`. Relationships with no neighbours are summarised in one line at the end.
- **Add** puts the neighbours on the canvas. One Add adds at most 25. For more, the button's menu has **Add 25 more**, **Add all**, which asks first above 200, and **Pick…**, which lists up to 1,000 neighbours to choose from. Once every neighbour is shown, the button reads **All shown**.
- **Properties** lists the vertex's properties, each with a copy button. **Copy key** copies the vertex's key.

Each Add is a step. The new vertices are drawn in a ring around the vertex they came from, and the vertex the walk continues from is pulled out of its ring, so the walk reads left to right. A ring of more than 60 vertices shows 59 and one **+N more** vertex that opens the pick list.

## The canvas

- **Graph | Table**. Table view lists the same vertices with their label, the step that added them and the relationship they came through. It is sortable, and it's the quickest way to scan a large step.
- **Layout**: *by step* (the default, described above), *force*, which groups clusters together, or *hierarchy*, with steps as columns. You can drag a vertex to move it.
- **Names**: *auto* names the walk, the selected vertex and whatever fits without overlapping. *All* names every vertex that fits, and *none* names them only on hover. Past about 400 vertices, auto turns names off.
- Colours follow labels. The walk and the selected vertex are drawn in the reserved navy and teal, so they never look like a label.
- Zoom with the buttons, the wheel or a trackpad. Drag empty canvas to pan, and press `F` to fit.

## How you got here

The left panel lists the steps of the walk, numbered to match the badges on the canvas: *Expanded Germany: 9 countries* and the relationship with its direction. **Click a step to rewind** to the canvas as it was after that step. The later steps are kept, so you can go forward again, until you take a different step from there. `Backspace` rewinds one step. **Start over** clears the walk.

The left panel's **In view** section lists the labels on the canvas, with a count and a checkbox to hide each one.

## Sharing and SQL

- **Copy link**. The walk is in the URL: the graph, every step and the selected vertex. The link rebuilds the same walk for anyone who can read the graph's tables.
- The footer shows the **last statement**, the `GRAPH_TABLE` query equivalent to the last read, with a **Copy** button. For example, adding Germany's neighbours is:

~~~sql
SELECT * FROM GRAPH_TABLE (public.geopolitics.borders
  MATCH (v:Country WHERE v.iso_alpha3 = 'DEU')-[:BORDERS]->(w:Country)
  COLUMNS (w.iso_alpha3 AS iso_alpha3, w.name AS name, w.capital AS capital,
           w.region AS region, w.subregion AS subregion, w.area_km2 AS area_km2))
ORDER BY iso_alpha3
LIMIT 10
~~~

- **Open as SQL** writes the last statement into the Studio editor.
- The footer's read count opens the list of every read this walk made.

Traverse doesn't add anything to Studio's **Recent queries**.

## Keyboard

| Key | Does |
| --- | --- |
| `/` | Find a vertex |
| `Tab` | Move between vertices, the walk first |
| `Enter` | Select the focused vertex |
| `E` | Open the first relationship's Add menu |
| `Backspace` | Rewind one step |
| `F` | Fit the canvas |
| `+` / `-` | Zoom |
| `Esc` | Close a panel or menu |
| `?` | Show the shortcuts |

## How it reads, and what it costs

Traverse reads the graph's definition to learn its labels, keys and how its edges join. After that, it reads the element tables directly through [OData](/docs/guides/querying-via-odata). Selecting a vertex counts its neighbours along each relationship, and Add reads the next 25 keys from the edge table and then those vertices. No SQL job runs, so a step answers quickly, and public graphs can be walked without signing in.

Each read is an ordinary billed read, at least 10 MB per table read. Every read is cached for the visit, so rewinding and stepping forward again costs nothing.

A graph grants nothing on its own: you see the vertices and edges whose tables you can read. See [Querying graphs](/docs/guides/querying-graphs#access-and-permissions) and the [Cost model](/docs/core-concepts/cost-model).

## See Also

- [Querying graphs](/docs/guides/querying-graphs): define a property graph and query it with `GRAPH_TABLE` or GQL
- [GRAPH_TABLE](/docs/reference/sql/statements/graph-table)
- [Exploring a dataset](/docs/guides/exploring-a-dataset): the same idea for a single table or view
