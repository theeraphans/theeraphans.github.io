# coding: utf-8
"""Run with a local copy: python3 verify-ielts12.py /path/to/IELTS-12.pdf (requires pypdf)."""
import json,logging,re,sys
from pathlib import Path
from pypdf import PdfReader
logging.disable(logging.CRITICAL)
pages=[p.extract_text() or '' for p in PdfReader(sys.argv[1]).pages]
catalog=json.loads(Path(__file__).with_name('published-words.json').read_text())['words']
words=[w for w in catalog if 'IELTS 12' in w.get('source',{}).get('label','')]
assert len(words)==176
assert len({w['word'] for w in catalog})==len(catalog)
expected={('Reading',t,p) for t in range(5,9) for p in range(1,4)}|{('Listening',t,p) for t in range(5,9) for p in range(1,5)}
assert {(w['source']['skill'],w['source']['test'],w['source']['part']) for w in words}==expected
# Split the supplied audioscripts by their actual section headers, including OCR punctuation.
transcript='\n'.join(pages[94:115]);marks=list(re.finditer(r'SECTION\W*([1-4])\b',transcript));assert len(marks)==16
sections={};test=4
for i,m in enumerate(marks):
 part=int(m.group(1))
 if part==1:test+=1
 sections[(test,part)]=re.sub(r'\s+',' ',transcript[m.end():marks[i+1].start() if i+1<len(marks) else len(transcript)])
reading={5:{1:(16,19),2:(20,22),3:(23,26)},6:{1:(36,41),2:(42,45),3:(46,49)},7:{1:(59,62),2:(63,65),3:(66,70)},8:{1:(80,82),2:(83,87),3:(88,92)}}
for w in words:
 s=w['source'];pattern=r'\b'+re.escape(w['word'])+r'\b';text=re.sub(r'\s+',' ',pages[s['pdfPage']-1]);assert re.search(pattern,text,re.I),(w['word'],s['pdfPage'])
 if s['skill']=='Listening':assert re.search(pattern,sections[(s['test'],s['part'])],re.I),(w['word'],'incorrect listening section')
 else:
  lo,hi=reading[s['test']][s['part']];assert lo<=s['pdfPage']<=hi
 assert len(w['examples'])==2 and all(w['word'] in e['en'] and e['th'] for e in w['examples'])
for test in range(5,9):
 print('Test',test,': Reading',sum(w['source']['test']==test and w['source']['skill']=='Reading' for w in words),'words / 3 passages; Listening',sum(w['source']['test']==test and w['source']['skill']=='Listening' for w in words),'words / 4 sections')
print('PASS: 176 unique IELTS 12 words; all 12 reading passages and 16 listening sections; each word verified on its cited PDF page and section; 352 original translated examples.')
