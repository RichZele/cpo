# TADS23 Lecture 9 · Back to Revit · Node 2: pick a column and find the Revit elements
# Dynamo Python Script node (CPython3, Dynamo for Revit 2024).
#
# Inputs:  IN[0] the output of node 1 (Get everything from GraphDB)
#          IN[1] a column name, as listed by node 1, e.g. lightingStatus or hasCalculatedIlluminance
#                (the end of a name is enough when it is unique: hasLuminousFlux)
# Output:  OUT[0] the Revit elements that have a value in that column
#          OUT[1] their values: numbers where all values are numbers, otherwise text
#          OUT[2] for each element a position between 0 and 1, for Color Range:
#                 numbers from the lowest (0) to the highest (1); text in alphabetical order
#
# Matching: the IFC GlobalId in the graph is compared with the GlobalId the IFC exporter gives
# each Revit element. A room that does not match is matched by its number (props:number).

import clr, json
clr.AddReference('RevitAPI')
from Autodesk.Revit.DB import *
clr.AddReference('RevitServices')
from RevitServices.Persistence import DocumentManager
from RevitServices.Transactions import TransactionManager
clr.AddReference('RevitNodes')
import Revit
clr.ImportExtensions(Revit.Elements)

table = json.loads(IN[0][1])
wanted = str(IN[1]).strip()

# 1 · The column
names = set(k for record in table.values() for k in record)
if wanted in names:
    column = wanted
else:
    ends = sorted(n for n in names if n.endswith('.' + wanted) or n.lower() == wanted.lower())
    if len(ends) == 1:
        column = ends[0]
    else:
        near = sorted(n for n in names if wanted.lower() in n.lower())[:15]
        raise Exception('No single column "{}". Columns with that text: {}'.format(wanted, ', '.join(near) or 'none'))

# 2 · The Revit elements, by the IFC GlobalId of the exporter
CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$'
def ifc_guid(guid):
    """A .NET Guid as a 22-character IFC GlobalId."""
    n = int(str(guid).replace('-', ''), 16)
    s = ''
    for i in range(22):
        s = CHARS[n % 64] + s
        n //= 64
    return s

doc = DocumentManager.Instance.CurrentDBDocument
by_gid, rooms_by_number = {}, {}
for e in FilteredElementCollector(doc).WhereElementIsNotElementType():
    if e.Category is None:
        continue
    p = e.get_Parameter(BuiltInParameter.IFC_GUID)    # set when exported with "store the IFC GUID"
    g = p.AsString() if p is not None and p.HasValue else None
    try:
        by_gid[g or ifc_guid(ExportUtils.GetExportId(doc, e.Id))] = e
    except Exception:
        pass
    if e.Category.Id.IntegerValue == int(BuiltInCategory.OST_Rooms):
        rooms_by_number[e.get_Parameter(BuiltInParameter.ROOM_NUMBER).AsString()] = e

found = []                                            # (element, value)
for g, record in table.items():
    if column not in record or record[column] == '':
        continue
    e = by_gid.get(g) or rooms_by_number.get(record.get('number'))
    if e is not None:
        found.append((e, record[column]))

# 3 · Values: numbers if they all are, and a position 0..1 for colours
def number(v):
    try:
        return float(v)
    except ValueError:
        return None
values = [v for e, v in found]
if values and all(number(v) is not None for v in values):
    values = [number(v) for v in values]
    lo, hi = min(values), max(values)
    positions = [0.5 if hi == lo else (v - lo) / (hi - lo) for v in values]
else:
    kinds = sorted(set(values))
    positions = [0.5 if len(kinds) == 1 else kinds.index(v) / (len(kinds) - 1) for v in values]

# rooms are coloured through their interior fill: switch it on in the active view
if any(e.Category.Id.IntegerValue == int(BuiltInCategory.OST_Rooms) for e, v in found):
    view = doc.ActiveView
    for sc in Category.GetCategory(doc, BuiltInCategory.OST_Rooms).SubCategories:
        if sc.Name == 'Interior Fill' and view.CanCategoryBeHidden(sc.Id) and view.GetCategoryHidden(sc.Id):
            TransactionManager.Instance.EnsureInTransaction(doc)
            view.SetCategoryHidden(sc.Id, False)
            TransactionManager.Instance.TransactionTaskDone()

OUT = [[e.ToDSType(True) for e, v in found], values, positions]
