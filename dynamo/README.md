# Dynamo: from GraphDB back to Revit

Lecture 9, step 6 of the information delivery cycle. A Dynamo graph for Dynamo for Revit 2024 (CPython3): [`cpo-graphdb-to-revit-everything.dyn`](cpo-graphdb-to-revit-everything.dyn). Open it in Dynamo, set the endpoint, open a floor plan in Revit, and **Run**.

| File | What it does |
|---|---|
| [`cpo-graphdb-to-revit-everything.dyn`](cpo-graphdb-to-revit-everything.dyn) | The Dynamo graph, in three groups: step 1, step 2 and step 3 below. |
| [`cpo-graphdb-get-everything.py`](cpo-graphdb-get-everything.py) | The script in the step 1 node, to read. |
| [`cpo-graphdb-pick.py`](cpo-graphdb-pick.py) | The script in the step 2 node, to read. |

The repository must be readable without login. If yours needs a login, click **+** on the step 1 Python node twice and connect two String nodes, the user name to IN[1] and the password to IN[2]; never save a file with a password in it.

Bring the whole knowledge graph into Dynamo, then decide yourself what to do with it in Revit. The graph has three groups:

**Step 1 · Get everything from GraphDB** (Python, [`cpo-graphdb-get-everything.py`](cpo-graphdb-get-everything.py)). Set the **GraphDB endpoint** node to your repository. The node downloads every statement in the repository, including those GraphDB inferred, and makes one record for every thing that has an IFC GlobalId: the rooms, doors, windows and luminaires of your model, exported through IFC and IFCtoLBD. A record holds all the properties of the thing and follows links up to three steps, so your product data, requirements and rule results come along:

| Column | A102 in the Duplex |
|---|---|
| `lightingStatus` | FAIL |
| `hasCalculatedIlluminance` | 491 |
| `hasLightingRequirement.hasRequiredIlluminance` | 500 |
| `containsElement.hasProductType.hasLuminousFlux` | 3853 |

The Watch node **Columns** lists every column with the number of things that have a value in it. Nothing in the script is about lighting: what you add to your graph (classifications, SHACL results, rule results) appears as new columns.

**Step 2 · Pick a column** (Python, [`cpo-graphdb-pick.py`](cpo-graphdb-pick.py)). Type a column name from the list into the **Column** node. The end of a name is enough when it is unique, for example `hasLuminousFlux`. The node returns three lists:

1. the Revit elements that have a value in that column;
2. their values: numbers if all values are numbers, otherwise text;
3. a position from 0 to 1 for each element: lowest to highest for numbers, alphabetical for text.

Elements are matched by the IFC GlobalId that the Revit IFC exporter gives them, so the model must be the one you exported. A room that does not match is matched by its number.

**Step 3 · Your analysis**, with ordinary Dynamo nodes. The example colours the elements in the active view, low values red and high values green (**Color Range** and **Element.OverrideColorInView**). Open a floor plan before you click Run. Replace or extend this step, for example:

- **Element.SetParameterByName**, to write the values into a parameter and show them in a schedule or a tag;
- **List.FilterByBoolMask**, to keep only the elements that fail;
- **FamilyInstance.SetType**, to change the type of the failing luminaires, doors or windows.

Then change the model, export IFC again, convert, load, run your rules, and run this graph again.
