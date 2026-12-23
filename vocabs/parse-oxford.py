# coding: utf-8
# coding: utf-8
import sys,re,json,logging
from pathlib import Path
logging.disable(logging.CRITICAL)
from pypdf import PdfReader
base=Path(__file__).resolve().parent
(base/'sources').mkdir(exist_ok=True)
r=PdfReader(sys.argv[1] if len(sys.argv)>1 else base/'sources/oxford-3000-by-cefr.pdf');level=None;last_entry=[];entries={};unknown=[];raw_count=0
pat=re.compile(r'^(.*?)\s+(indefinite article|definite article|modal v\.|auxiliary v\.|(?:n|v|adj|adv|prep|conj|det|pron|exclam)\.|number|noun\.)(.*)$')
for page,p in enumerate(r.pages,1):
 lines=p.extract_text().splitlines()
 for raw in lines:
  line=' '.join(raw.replace('\xa0',' ').split())
  if not line or line.startswith(('©','The Oxford 3000')):continue
  if line in ['A1','A2','B1','B2']:level=line;continue
  m=pat.match(line)
  if not m:
   if line in ['adj.','number'] and last_entry:
    for e in last_entry:e['senses'][-1]['pos']+=line
    continue
   unknown.append((page,line));continue
  head,pos,rest=m.groups();pos+=rest;raw_count+=1;last_entry=[]
  sense='; '.join(re.findall(r'\((.*?)\)',head));head=re.sub(r'\s*\(.*?\)','',head)
  for word in head.split(','):
   display=re.sub(r'\d','',word).strip().replace('’',"'").replace('™','');word=display.lower()
   if not re.fullmatch(r"[a-z]+(?:[ '\-][a-z]+)*",word):unknown.append((page,word,line));continue
   if word not in entries:entries[word]={'word':word,'display':display,'levels':[],'senses':[]}
   e=entries[word];last_entry.append(e)
   if level not in e['levels']:e['levels'].append(level)
   record={'level':level,'pos':pos,'pdfPage':page}
   if sense:record['sense']=sense
   if record not in e['senses']:e['senses'].append(record)
print('raw',raw_count,'unique',len(entries),'level memberships',{l:sum(l in e['levels'] for e in entries.values()) for l in ['A1','A2','B1','B2']})
print('UNKNOWN',unknown)
assert not unknown
assert all(l is not None for e in entries.values() for l in e['levels'])
(base/'sources/oxford-3000-parsed.json').write_text(json.dumps({'version':1,'source':'https://www.oxfordlearnersdictionaries.com/external/pdf/wordlists/oxford-3000-5000/The_Oxford_3000_by_CEFR_level.pdf','entries':list(entries.values())},ensure_ascii=False,indent=2)+'\n')
