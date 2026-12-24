import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
const url=process.env.GRAMMAR_URL||new URL('./grammar.html',import.meta.url).href;
await p.goto(url);
assert.equal(await p.locator('.card').count(),145);
assert.equal(await p.evaluate(()=>DATA.lessons.slice(0,25).every(l=>l.explanation&&['ideaTh','comparisonTh','pitfallTh'].every(k=>l.explanation[k].length>80))),true);
await p.evaluate(()=>openLesson(7));assert.match(await p.locator('#lesson').innerText(),/I've lost my key/);assert.match(await p.locator('#lesson').innerText(),/How to think about it/);await p.evaluate(()=>catalog());
assert.equal(await p.evaluate(()=>DATA.categories.length),16);
assert.equal(await p.evaluate(()=>DATA.lessons.every(l=>l.questions.length===5)&&DATA.lessons.flatMap(l=>l.questions).every(q=>q.options.length===4&&new Set(q.options).size===4&&q.options.includes(q.answer)&&q.explanationTh&&!q.prompt.includes('[['))),true);
assert.match(await p.locator('.card').first().innerText(),/5 practice questions/);
await p.locator('#search').fill('145');assert.equal(await p.locator('.card').count(),1);await p.locator('.card').click();await p.waitForFunction(()=>document.querySelector('#lesson h1')?.textContent.includes('Phrasal'));assert.match(await p.locator('#lesson h1').textContent(),/Phrasal/i);
// A returning visitor keeps the original 2-question score and attempt count.
const old={version:1,lessons:{1:{read:true,best:2,attempts:3,lastScore:1,lastStudied:'2026-12-22T00:00:00.000Z'}}};
await p.evaluate(old=>localStorage.setItem('thai-grammar-progress-v1',JSON.stringify(old)),old);
await p.goto(url+'#unit-1');await p.reload();assert.match(await p.locator('#practice').textContent(),/2\/2/);assert.match(await p.locator('#practice').textContent(),/Previous score/);assert.equal(await p.evaluate(()=>passed(1)),false);
async function play(correctCount){await p.locator('#start').click();for(let i=0;i<5;i++){assert.match(await p.locator('#practice>p').textContent(),new RegExp(`${i+1}/5`));const answer=await p.evaluate(({i,correctCount})=>DATA.lessons[0].questions[i].options[i<correctCount?0:1],{i,correctCount});await p.getByRole('button',{name:answer,exact:true}).click();assert.equal(await p.locator('[data-answer]:disabled').count(),4);assert.ok((await p.locator('#feedback').textContent()).includes(await p.evaluate(i=>DATA.lessons[0].questions[i].explanationTh,i)));await p.locator('#next').click()}}
await play(4);assert.match(await p.locator('#practice h2').textContent(),/4\/5/);assert.deepEqual(await p.evaluate(()=>{const x=progress.lessons[1];return [x.best,x.lastScore,x.questionCount,x.legacyBest,x.attempts,passed(1)]}),[4,4,5,2,4,false]);
await p.reload();assert.match(await p.locator('#practice').textContent(),/4\/5/);assert.match(await p.locator('#practice').textContent(),/Previous 2-question best: 2\/2/);await play(5);assert.equal(await p.evaluate(()=>passed(1)),true);
await p.locator('#retry').click();await play(1);assert.deepEqual(await p.evaluate(()=>[progress.lessons[1].best,progress.lessons[1].lastScore,progress.lessons[1].attempts]),[5,1,6]);
// Importing the old backup twice cannot replace the new 5-question best.
for(let i=0;i<2;i++)await p.locator('#import').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});assert.deepEqual(await p.evaluate(()=>[progress.lessons[1].best,progress.lessons[1].questionCount,progress.lessons[1].attempts,progress.lessons[1].legacyBest]),[5,5,6,2]);
await p.evaluate(()=>localStorage.setItem(PREF,JSON.stringify({version:1,words:[{word:'preserve',streak:2}],language:'en',theme:'light',publishedSeen:['preserve']})));
await p.locator('#language').click();assert.match(await p.locator('#brand').textContent(),/แกรมมาร์/);assert.match(await p.locator('#practice h2').textContent(),/5 ข้อ/);await p.locator('#theme').click();assert.equal(await p.evaluate(()=>document.body.classList.contains('dark')),true);assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(PREF)).words),[{word:'preserve',streak:2}]);
const downloadPromise=p.waitForEvent('download');await p.locator('#export').click();const download=await downloadPromise;const path=await download.path();await p.locator('#import').setInputFiles(path);assert.match(await p.locator('#status').textContent(),/นำเข้า/);await p.locator('#import').setInputFiles(path);assert.equal(await p.evaluate(()=>progress.lessons[1].attempts),6);
for(const payload of [{}, {version:2,lessons:{1:{...old.lessons[1],best:6,questionCount:5}}}]){await p.locator('#import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});assert.match(await p.locator('#status').textContent(),/ไม่ถูกต้อง/);assert.equal(await p.evaluate(()=>progress.lessons[1].best),5)}
// Exercise every authored question through rendered answer and next buttons.
const checked=await p.evaluate(()=>{let n=0;const saved=structuredClone(progress);for(const l of DATA.lessons){openLesson(l.id);document.getElementById('start').click();for(const q of l.questions){const buttons=[...document.querySelectorAll('[data-answer]')];if(buttons.length!==4)throw Error('Missing options '+q.id);buttons.find(b=>b.dataset.answer===q.answer).click();if(!document.getElementById('feedback').textContent.includes(q.completed))throw Error('Missing feedback '+q.id);document.getElementById('next').click();n++}if(progress.lessons[l.id].lastScore!==5)throw Error('Wrong score '+l.id)}progress=saved;save();return n});assert.equal(checked,725);
await p.reload();assert.equal(await p.evaluate(()=>progress.lessons[1].best),5);
for(const width of [320,390,430,1100]){await p.setViewportSize({width,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
await p.setViewportSize({width:390,height:844});await p.evaluate(()=>document.getElementById('status').textContent='');await p.locator('#start').click();await p.getByRole('button',{name:'is singing',exact:true}).click();await mkdir(new URL('./qa/',import.meta.url),{recursive:true});await p.screenshot({path:new URL('./qa/grammar-five-mobile.png',import.meta.url).pathname,fullPage:true});
assert.deepEqual(errors,[]);console.log('PASS: 145 lessons × 5 questions, all 725 rendered answer/feedback/next flows, 4/5 and 5/5 scoring, lower retry preserves best, legacy 2-question migration and backup merge, EN/TH, dark mode, vocab preservation, invalid import, persistence and 320–1100px layouts.');
}finally{await browser.close()}
