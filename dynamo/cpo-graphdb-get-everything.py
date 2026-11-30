# TADS23 Lecture 9 · Back to Revit · Node 1: get everything from GraphDB
# Dynamo Python Script node (CPython3, Dynamo for Revit 2024). Nothing in it is about lighting.
#
# It downloads every statement in your GraphDB repository (also those that GraphDB inferred),
# and makes one record for every thing that has an IFC GlobalId (props:globalIdIfcRoot):
# the rooms, doors, windows, luminaires ... of your Revit model, exported through IFCtoLBD.
# A record holds all properties of the thing, and follows links up to three steps, so that
# product data and requirements come along:
#     hasProductType.hasLuminousFlux                 4231
#     hasLightingRequirement.hasRequiredIlluminance  500
# A link to a measured value (qudt:numericValue) gives the number itself.
#
# Inputs:  IN[0] SPARQL endpoint, e.g. https://<server>/repositories/<repository>
#          IN[1] user name, IN[2] password: optional, only if the repository needs a login
# Output:  OUT[0] the column names, each with the number of things that have a value
#          OUT[1] the whole table, as text (JSON); give it to node 2, "Pick"

import json, urllib.request, urllib.parse

endpoint = IN[0]
user = IN[1] if len(IN) > 1 else ''
password = IN[2] if len(IN) > 2 else ''
DEPTH = 3                                    # how many links to follow from a thing

# 1 · Download: one query for all statements, the answer as SPARQL JSON
headers = {'Accept': 'application/sparql-results+json'}
if user:
    server = endpoint.split('/repositories/')[0]
    login = urllib.request.Request(server + '/rest/login', method='POST',
                                   data=json.dumps({'username': user, 'password': password}).encode('utf-8'),
                                   headers={'Content-Type': 'application/json'})
    headers['Authorization'] = urllib.request.urlopen(login, timeout=30).headers['Authorization']
url = endpoint + '?' + urllib.parse.urlencode({'query': 'SELECT ?s ?p ?o WHERE { ?s ?p ?o }'})
rows = json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=120)
                  .read().decode('utf-8'))['results']['bindings']

def local(iri):
    """The short name of an IRI: https://w3id.org/cpo#hasArea -> hasArea"""
    return iri.replace('#', '/').rstrip('/').split('/')[-1]

# 2 · Index: for every subject, its (property, object) pairs
out = {}
for r in rows:
    s = (r['s']['type'], r['s']['value'])
    o = (r['o']['type'], r['o']['value'])
    out.setdefault(s, set()).add((r['p']['value'], o))

def literal(node, name):
    """The value of a property of a node, if it is a literal, e.g. numericValue or label."""
    for p, o in out.get(node, ()):
        if local(p) == name and o[0] == 'literal':
            return o[1]

gid = {}                                     # node -> its IFC GlobalId
for node in out:
    g = literal(node, 'globalIdIfcRoot')
    if g:
        gid[node] = g

# 3 · Flatten: one record per thing with a GlobalId
def add(record, key, value):
    record.setdefault(key, set()).add(value)

def flatten(node, prefix, depth, record, seen):
    for p, o in out.get(node, ()):
        name = local(p)
        key = prefix + name
        if name == 'type':                   # the classes of the thing itself, not of what it links to
            if not prefix:
                add(record, 'type', local(o[1]))
            continue
        if o[0] == 'literal':
            add(record, key, o[1])
        elif o in gid:                       # a link to another element or room: its GlobalId
            add(record, key, gid[o])
        elif literal(o, 'numericValue') is not None:
            add(record, key, literal(o, 'numericValue'))
        else:                                # a product type, a requirement ...: its label, then follow it
            add(record, key, literal(o, 'label') or local(o[1]))
            if depth < DEPTH and o not in seen and o in out:
                flatten(o, key + '.', depth + 1, record, seen | {o})

table = {}
for node, g in gid.items():
    record = {}
    flatten(node, '', 1, record, {node})
    table[g] = {k: '; '.join(sorted(v)) for k, v in record.items()}

counts = {}
for record in table.values():
    for k in record:
        counts[k] = counts.get(k, 0) + 1
columns = ['{}  ({})'.format(k, counts[k]) for k in sorted(counts, key=str.lower)]

OUT = [['{} statements, {} things with a GlobalId, {} columns'.format(len(rows), len(table), len(counts))] + columns,
       json.dumps(table)]
