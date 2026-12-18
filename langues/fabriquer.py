#!/usr/bin/env python3
"""Fabrique langues/sle.<code>.js à partir de langues/sources/sle.<code>.json.
La clé d'un texte est le texte français exact affiché par l'appli. Lancer : python3 langues/fabriquer.py"""
import json, os
ici = os.path.dirname(os.path.abspath(__file__))
for c in ['en', 'es', 'de', 'it', 'pt', 'zh', 'ja', 'ar']:
    d = json.load(open(os.path.join(ici, 'sources', 'sle.%s.json' % c), encoding='utf-8'))
    with open(os.path.join(ici, 'sle.%s.js' % c), 'w', encoding='utf-8') as f:
        f.write("/* Screen Light · %s — fabriqué par langues/fabriquer.py, ne pas modifier à la main */\n" % c)
        f.write("window.Langues&&Langues.ajouter('%s',%s);\n" % (c, json.dumps(d, ensure_ascii=False, separators=(',', ':'))))
    print(c, len(d), 'textes')
