import json
import sys
import os
sys.path.insert(0, os.getcwd())
from app import create_app
app = create_app()
routes = []
for rule in app.url_map.iter_rules():
    if rule.endpoint != 'static':
        routes.append({'endpoint': rule.endpoint, 'methods': list(rule.methods), 'path': str(rule)})
with open('../backend_routes.json', 'w') as f:
    json.dump(routes, f, indent=4)
