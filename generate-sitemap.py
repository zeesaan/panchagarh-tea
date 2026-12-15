#!/usr/bin/env python3
"""Generate sitemap from local self-canonical, indexable public HTML. No dependencies."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
class Head(HTMLParser):
 def __init__(self): super().__init__(); self.canonical=None; self.noindex=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='link' and a.get('rel','').lower()=='canonical': self.canonical=a.get('href')
  if tag=='meta' and a.get('name','').lower()=='robots' and 'noindex' in a.get('content','').lower():self.noindex=True
root=Path(__file__).resolve().parent; base='https://panchagarhtea.com'; urls=[]
for p in root.rglob('*.html'):
 rel=p.relative_to(root).as_posix(); expected=base+'/'+(rel[:-10] if rel.endswith('index.html') else rel)
 h=Head();h.feed(p.read_text(encoding='utf-8'))
 if not h.noindex and h.canonical==expected:urls.append(expected)
ns='http://www.sitemaps.org/schemas/sitemap/0.9';ET.register_namespace('',ns)
for name,entries in [('sitemap.xml',urls),('sitemap-products.xml',[u for u in urls if '/products/' in urlsplit(u).path])]:
 tree=ET.Element('{'+ns+'}urlset')
 for u in sorted(set(entries)): ET.SubElement(ET.SubElement(tree,'{'+ns+'}url'),'{'+ns+'}loc').text=u
 ET.indent(tree);ET.ElementTree(tree).write(root/name,encoding='utf-8',xml_declaration=True)
 print(name,len(set(entries)))
