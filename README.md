# Construction Project Typology Ontology (CPO)

An OWL ontology of building projects, their phases, the products installed in their buildings, and the requirements on their spaces. It is the worked example of the course TADS23 Advanced Building Information Delivery at Jönköping University.

![CPO: the project, product and requirement modules composed with BOT, with the spanning axioms, in Graffoo](diagrams/cpo-composed-graffoo.png)

*The composed ontology in Graffoo (Lecture 4c, step 8): yellow boxes are classes, blue arrows object properties, and dotted boxes modules. The spanning axioms `hasBuilding`, `installedIn` and `hasLightingRequirement` connect the modules with BOT.*

- Website: https://richzele.github.io/cpo/, with the modules, the merged ontology, the data, their documentation and every file
- Ontology: https://w3id.org/cpo
- Reference documentation (HTML): https://richzele.github.io/cpo/doc/cpo/, made with [WIDOCO](https://github.com/dgarijo/Widoco), with a WebVOWL diagram of each ontology (folder `doc/`)
- Namespace: `https://w3id.org/cpo#` (prefix `cpo:`)
- Design documentation (PDF), module by module in the MODL layout, with the axioms in description logic: [module-docs-pdf/](module-docs-pdf/)

| Ontology IRI | File | Documentation | Content |
|---|---|---|---|
| `https://w3id.org/cpo` | `ontology/cpo.ttl` | [doc/cpo](https://richzele.github.io/cpo/doc/cpo/) | The composed ontology: imports the modules and BOT, with the alignment and spanning axioms. BOT is the reduced copy used in the course, `ontology/bot.ttl`, with only the terms CPO uses. Its documentation covers every term of CPO. |
| `https://w3id.org/cpo/project` | `ontology/cpo-project.ttl` | [doc/project](https://richzele.github.io/cpo/doc/project/) | Building projects, their types, phases and status |
| `https://w3id.org/cpo/product` | `ontology/cpo-product.ttl` | [doc/product](https://richzele.github.io/cpo/doc/product/) | Installed products, their types and quantities |
| `https://w3id.org/cpo/requirement` | `ontology/cpo-requirement.ttl` | [doc/requirement](https://richzele.github.io/cpo/doc/requirement/) | Lighting requirements for types of space |

## The use case

ABID-Mo starts from a use case: lighting in a school building project (Lecture 4a).

**Process map in BPMN 2.0, today and with the knowledge graph.** Two pools with the same five roles as lanes. Today (top): tasks, a start and an end event and an exclusive gateway joined by sequence flows; the six pieces of information exchanged as data objects; and the pain point, the late manual check of illuminance, as a text annotation. With the CPO knowledge graph (bottom): a lane of automated service tasks that convert, load, validate, compute and return the results to Revit on every IFC export, with two loops back, one for the data and one for the design. The phases are groups across both pools.

![CPO process map in BPMN 2.0: today (top) and with the CPO knowledge graph (bottom), from the brief by the client to the as-built data received by the facility manager](process-model/cpo-process-map.png)

**System architecture.** Who provides the data, its source and format, each step that turns it into RDF with its tool, GraphDB, and what uses it.

![CPO system architecture: four data sources, the tools that turn them into RDF, GraphDB, and the SPARQL, SHACL, analysis and Dynamo outputs](architecture/cpo-architecture.png)

## Folders

| Folder | What is in it |
|---|---|
| `process-model/` | The use case as a process map in BPMN 2.0 (`cpo-process-map.drawio` and `.png`, Figure 2 of the paper), in two pools. **Today (as-is):** five roles as lanes; tasks, a start and an end event and an exclusive gateway joined by sequence flows; the six pieces of information exchanged as data objects; and the pain point as a text annotation: the check is made room by room in a lighting tool after the luminaires are placed, and its result stays in the tool's report. **With the CPO knowledge graph (to-be):** the same lanes plus a lane *Knowledge graph (GraphDB), automated*, whose service tasks convert the IFC export, load it with the product data and requirements, validate it against the level of information need, compute the illuminance per room and return the results to Revit; two loops go back, to fix the data at source and to select other luminaires; the GraphDB data store; and a note on the gap of the worked example, the luminaires missing from the IFC export. The phases are groups across both pools; purple marks what is new or changed. The earlier one-pool map is kept as `cpo-process-map_as-is-only.drawio` and `.png`. |
| `architecture/` | The system architecture (`cpo-architecture.drawio` and `.png`): who provides the data, its source and format, each step that turns it into RDF with its tool, GraphDB, and what uses it. |
| `ontology/` | The composed ontology and the three modules. `bot.ttl` is the reduced copy of BOT 0.3.2 used in the course, and `catalog-v001.xml` maps each import to its local file, so that Protégé opens `cpo.ttl` with the files in this folder. Also `cpo-merged.ttl`, the merged ontology: the modules, the composed ontology and the reduced BOT in one file, with no imports, handy for tools that do not follow imports. |
| `diagrams/` | The schema diagrams in Graffoo: the composed ontology (step 7, the modules side by side; step 8, with the spanning axioms), the project module (classes; data and definitions), the product module and the requirement module. Each `.drawio` file is the source, to open and edit in [draw.io](https://app.diagrams.net); each `.png` is an export of one of its pages. |
| `data/` | `cpo-school-data.ttl`: the individuals of the worked example, one school building project with its building, spaces, lighting requirement, luminaire types and installed luminaires. They have their own namespace, `https://w3id.org/cpo/data/`, and the file imports the composed ontology. `cpo-duplex-lighting.ttl` (Lecture 9): eight luminaires in each of the Duplex classrooms A102 and B102, with their area and requirement. |
| `graphdb/` | The three files to load into GraphDB, each into its own named graph: the ontology (`cpo-all.ttl`), the school data (`cpo-school-data.ttl`) and the duplex model converted from IFC (`ifcmodel_LBD.ttl`). Its README lists the named graphs. |
| `queries/` | The SPARQL queries of Lecture 6 (`cpo-sparql-queries.rq`), numbered as on the slides: the competency questions CQ1 to CQ6 run on the graph, and the update that links the school data with the duplex model. Its README gives each result. Also the Lecture 8 query for luminaire types below 110 lm/W (`cpo-below-minimum-efficacy.rq`), and the Lecture 9 queries (`cpo-deliver-queries.rq`): the lumen method as a SPARQL rule, CQ1 and CQ3, and the query for Dynamo. |
| `classification/` | The classes of the worked example as SKOS (`cpo-classification.ttl`): Uniclass 2015, which follows ISO 12006-2, and IEC 81346-2; and the links from the spaces and luminaire types to their classes, with two duplex rooms used as classrooms (`cpo-lecture7-data.ttl`). |
| `loin/` | The level of information need for classroom lighting (ISO 7817-1) as a spreadsheet (`cpo-loin-classroom-lighting.xlsx`): the prerequisites, and one row per piece of information with its unit, definition and provider. |
| `shapes/` | The level of information need for classroom lighting (ISO 7817-1) as SHACL shapes (`cpo-lighting-shapes.ttl`). Its README gives the LOIN table, the constraint for each row, and the validation report. Also two files beyond SHACL Core: a SHACL-SPARQL constraint on luminous efficacy (`cpo-efficacy-sparql-shape.ttl`) and a SHACL rule (`cpo-derive-type-rule.ttl`). |
| `rules/` | The SWRL rules of Lecture 8 (`cpo-rules.ttl`), in one ontology with CPO and the data, to open in Protégé and run with the SWRLTab and Drools. |
| `notebooks/` | The two Lecture 8 notebooks and the Lecture 9 notebook (`cpo-lecture9-deliver.ipynb`, the lumen method as a SPARQL rule), each with a Colab link in the folder's README; open one, then File > Save a copy in Drive. `cpo-lecture8-shacl.ipynb` validates the data against the shapes with pySHACL ([open in Colab](https://colab.research.google.com/github/RichZele/cpo/blob/main/notebooks/cpo-lecture8-shacl.ipynb)). `cpo-lecture8-rules.ipynb` asks whether a luminaire type is below or above 110 lm/W four ways: a SPARQL query, a SHACL-SPARQL constraint, a SHACL rule, and the SWRL rules with Pellet ([open in Colab](https://colab.research.google.com/github/RichZele/cpo/blob/main/notebooks/cpo-lecture8-rules.ipynb)). |
| `dynamo/` | Lecture 9: from GraphDB back to Revit. A Dynamo graph (`cpo-graphdb-to-revit-everything.dyn`) that brings everything in your GraphDB repository into Dynamo, one row per element with an IFC GlobalId; you pick a column and do your own analysis in Revit with ordinary Dynamo nodes. Its README describes the three steps. |
| `doc/` | Reference documentation (HTML), made with WIDOCO: one website per ontology, with every class and property and a WebVOWL diagram. Browsers that open `https://w3id.org/cpo` are sent here. |
| `module-docs-pdf/` | Design documentation (PDF), module by module, in the MODL layout: one PDF per module with its module card, Graffoo diagram, summary, axioms in description logic, explanations and competency questions. Its README lists each PDF with its ontology IRI. |
| `paper/` | The CPO paper, the worked example written with the course's report template, as a PDF: [cpo-paper.pdf](paper/cpo-paper.pdf). It covers the whole course, Lectures 4 to 9: the ontology and the six steps of the information delivery cycle, with the Discussion and the Conclusions. |

Every ontology and the school data are available as Turtle (`.ttl`), RDF/XML (`.owl`), JSON-LD (`.jsonld`) and N-Triples (`.nt`). The Turtle files are laid out for reading: one statement per line. The files of Lectures 6 to 9, in `queries/`, `classification/`, `loin/`, `shapes/`, `rules/`, `notebooks/` and `dynamo/`, are the files used in class, in Turtle, SPARQL, a spreadsheet, Colab notebooks and a Dynamo graph. Everything for the lectures is here; Canvas holds only the quizzes.

To use it in Protégé, open the merged ontology with File > Open from URL, `https://richzele.github.io/cpo/ontology/cpo-merged.ttl`: every module and BOT in one file. To work with the modules as separate files, download the repository and open `ontology/cpo.ttl`; `catalog-v001.xml` beside it resolves each import, BOT included, to its local file. To see the ontology with the example data, open `data/cpo-school-data.ttl` the same way.

## For education

This repository is made for teaching. CPO is the worked example of the course TADS23 Advanced Building Information Delivery at Jönköping University. In the lectures, students build it step by step with ABID-Mo, the course's modular ontology modeling method:

| Lecture | What is built |
|---|---|
| 4a | The project module: building projects, their phases and status |
| 4b | The product module: installed products and their types from a manufacturer catalogue |
| 4c | The requirement module, and the composed ontology that imports the modules, aligns them with BOT and connects them with spanning axioms |

After the ontology, the course runs the information delivery cycle on it:

| Lecture | Step of the cycle | What is done |
|---|---|---|
| 5 | 1 · Revit to the graph | The duplex model, exported from Revit as IFC, read with IfcOpenShell, checked against the competency questions, and converted to RDF with BOT by IFCtoLBD (`graphdb/ifcmodel_LBD.ttl`) |
| 6 | 5 · Answers | The ontology, the school data and the duplex graph in GraphDB, each in its own named graph; the competency questions as SPARQL queries; one update that links the two (`queries/`) |
| 7 | 2 · Classification; 3 · Requirements | The spaces and luminaire types classified with Uniclass and IEC 81346-2, as SKOS (`classification/`); the level of information need for classroom lighting (`shapes/README.md`) |
| 8 | 3 · Requirements; 4 · Rules | The LOIN as SHACL shapes, the graph validated with pySHACL and fixed at the source (`shapes/`); two SWRL rules run in Protégé (`rules/`); one condition, an efficacy below 110 lm/W, as a SPARQL query, a SHACL-SPARQL constraint, a SHACL rule and SWRL with Pellet (`notebooks/cpo-lecture8-rules.ipynb`) |
| 9 | 5 · Answers; 6 · Back to Revit | The lumen method as a SPARQL rule, which answers CQ7: three of four classrooms below 500 lx (`queries/cpo-deliver-queries.rq`, `notebooks/cpo-lecture9-deliver.ipynb`); everything in the graph brought into Revit with Dynamo, where A102 shows in red; the designer changes its luminaire type, and the checks run again (`dynamo/`) |

The whole example is written up as a paper with the course's report template: [paper/cpo-paper.pdf](paper/cpo-paper.pdf).

### Modeling notes

**Why is the required illuminance a quantity value, and the other requirement values are not?** A literal holds only a value, never a value and its unit: "500 lx" in one string cannot be compared or calculated with, and "500" alone loses the unit. So a value with a unit becomes a node of its own, a `qudt:QuantityValue` with a number and a unit. `hasRequiredIlluminance` (500, `unit:LUX`) is therefore an object property with the range `qudt:QuantityValue`. `ugrLimit`, `uniformity` and `minColourRendering` have no physical unit, and `sourceStandard` is text, so each is a data property with a plain literal. All five have the domain `LightingRequirement` and are functional. The same pattern holds the luminous flux (lm), the rated power (W) and the area (m²). QUDT could also model the four unitless values as quantity values with `unit:UNITLESS`; CPO keeps the simpler model, with fewer nodes.

**Why does the area of a duplex room fail the SHACL check?** IFCtoLBD writes the area of a space from the Revit property set as `props:area`, a plain number with no unit. The level of information need asks for `cpo:hasArea`, a quantity value in square metres, as on the school's classrooms. The SHACL report shows the difference, and a SPARQL update fixes it at the source: it makes a `qudt:QuantityValue` with `unit:M2` from each `props:area`. The shape stays as it is, because the shape is the requirement.

Students can compare their own ontology with the files here and reuse CPO in their projects. The ontology is kept small on purpose, so that each modeling decision can be explained in class; it is an example for learning, not a complete ontology for practice.

Maintainer: Rahel Kebede, rahel.kebede@ju.se

Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See `LICENSE`.
