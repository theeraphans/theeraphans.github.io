// macOS: generate lazily loaded pronunciation files for published words.
import {readFile,mkdir,stat,rename,rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=new URL('./',import.meta.url),catalog=JSON.parse(await readFile(new URL('published-words.json',root),'utf8'));
const run=(bin,args)=>new Promise((resolve,reject)=>{const proc=spawn(bin,args,{stdio:['ignore','ignore','pipe']});let error='';proc.stderr.on('data',chunk=>error+=chunk);proc.on('error',reject);proc.on('exit',code=>code===0?resolve():reject(Error(bin+': '+error)))});
const jobs=[];for(const [accent,voice] of [['uk','Daniel (English (UK))'],['us','Samantha (English (US))']]){
 await mkdir(new URL('audio/'+accent+'/',root),{recursive:true});
 for(const {word,meaning} of catalog.words){if(!meaning?.trim())continue;if(!/^[a-z]+(?:[ '\-][a-z]+)*$/.test(word))throw Error('Invalid word');jobs.push({word,accent,voice})}
}
let index=0,completed=0;
async function worker(){while(index<jobs.length){const {word,accent,voice}=jobs[index++],target=fileURLToPath(new URL('audio/'+accent+'/'+word.replaceAll(' ','-')+'.m4a',root));
 try{if((await stat(target)).size>1000){completed++;continue}}catch{}
 const aiff=target+'.aiff',temporary=target+'.partial.m4a';
 try{await run('say',['-v',voice,'-r','155','-o',aiff,word]);await run('afconvert',['-f','m4af','-d','aac','-b','48000',aiff,temporary]);if((await stat(temporary)).size<1000)throw Error('Empty audio');await rename(temporary,target)}finally{await rm(aiff,{force:true});await rm(temporary,{force:true})}
 completed++;if(completed%40===0)console.log('Audio',completed+'/'+jobs.length);
}}
await Promise.all(Array.from({length:4},worker));
console.log('PASS: '+completed+' UK/US audio files ready.');
