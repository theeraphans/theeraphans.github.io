import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('./',import.meta.url);
const data=JSON.parse(readFileSync(new URL('grammar-lessons.json',root)));
if(data.lessons.length!==145||data.lessons.reduce((n,l)=>n+l.questions.length,0)!==290)throw Error('Incomplete curriculum');
writeFileSync(new URL('grammar.html',root),readFileSync(new URL('grammar-template.html',root),'utf8').replace('__GRAMMAR_DATA__',JSON.stringify(data).replaceAll('<','\\u003c')));
console.log('Embedded 145 units and 290 questions');
