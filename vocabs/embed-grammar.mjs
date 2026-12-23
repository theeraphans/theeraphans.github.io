import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('./',import.meta.url);
const data=JSON.parse(readFileSync(new URL('grammar-lessons.json',root)));
const questions=data.lessons.flatMap(l=>l.questions);
if(data.lessons.length!==145||!data.lessons.every(l=>l.questions.length===5)||questions.length!==725)throw Error('Incomplete curriculum');
if(new Set(questions.map(q=>q.id)).size!==725||new Set(questions.map(q=>q.prompt)).size!==725||!questions.every(q=>q.options.length===4&&new Set(q.options).size===4&&q.options.includes(q.answer)&&q.explanationTh&&q.completed&&!q.prompt.includes('[[')))throw Error('Invalid quiz data');
writeFileSync(new URL('grammar.html',root),readFileSync(new URL('grammar-template.html',root),'utf8').replace('__GRAMMAR_DATA__',JSON.stringify(data).replaceAll('<','\\u003c')));
console.log('Embedded 145 units and 725 questions');
