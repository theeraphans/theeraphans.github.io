// Keep the downloadable app self-contained after editing published-words.json.
import {readFile,writeFile} from 'node:fs/promises';
const source=new URL('./published-words.json',import.meta.url),target=new URL('./index.html',import.meta.url);
const catalog=JSON.parse(await readFile(source,'utf8'));
if(catalog.version!==1||!Array.isArray(catalog.words))throw Error('Invalid published vocabulary');
const seen=new Set();
for(const w of catalog.words){
 if(typeof w.word!=='string'||!/^[a-z]+(?:[ '\-][a-z]+)*$/.test(w.word)||seen.has(w.word))throw Error('Invalid or duplicate word');
 seen.add(w.word);
 if(w.entryType==='reference'){if(!w.pos||!w.oxford?.levels?.length||w.meaning||w.examples.length)throw Error('Invalid reference entry: '+w.word);continue}
 if(!['pos','ipa','meaning','syn','ant','coll','tip'].every(k=>typeof w[k]==='string'&&w[k].trim()))throw Error('Incomplete word: '+w.word);
 if(!Array.isArray(w.examples)||w.examples.length!==2||w.examples.some(e=>!e.en?.includes(w.word)||!e.th))throw Error('Two translated examples required: '+w.word);
 if(['collected','wrong','streak','id','created'].some(k=>k in w))throw Error('Personal statistics must not be published');
}
const html=await readFile(target,'utf8');
const pattern=/<script id="publishedWords" type="application\/json">[\s\S]*?<\/script>/;
if(!pattern.test(html))throw Error('Missing embedded catalog');
const output=html.replace(pattern,()=>'<script id="publishedWords" type="application/json">'+JSON.stringify(catalog).replaceAll('<','\\u003c')+'</script>');
let final=output;try{const {stat}=await import('node:fs/promises');const available=[];for(const w of catalog.words){try{for(const accent of ['uk','us'])if((await stat(new URL('./audio/'+accent+'/'+w.word.replaceAll(' ','-')+'.m4a',import.meta.url))).size<1000)throw Error();available.push(w.word)}catch{}}final=final.replace(/<script id="audioWords" type="application\/json">[\s\S]*?<\/script>/,()=>'<script id="audioWords" type="application/json">'+JSON.stringify(available)+'</script>')}catch{}
await writeFile(target,final);
console.log('Embedded '+catalog.words.length+' published word(s)');
