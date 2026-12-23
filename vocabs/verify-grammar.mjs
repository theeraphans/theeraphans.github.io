import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(process.env.GRAMMAR_URL||new URL('./grammar.html',import.meta.url).href);
assert.equal(await p.locator('.card').count(),145);
assert.equal(await p.evaluate(()=>DATA.categories.length),16);
assert.equal(await p.evaluate(()=>DATA.lessons.flatMap(l=>l.questions).every(q=>q.options.length===4&&new Set(q.options).size===4&&q.options.includes(q.answer)&&!q.prompt.includes('[['))),true);
await p.locator('#search').fill('145');assert.equal(await p.locator('.card').count(),1);await p.locator('.card').click();assert.match(await p.locator('#lesson h1').textContent(),/Phrasal/i);
await p.goto((process.env.GRAMMAR_URL||new URL('./grammar.html',import.meta.url).href)+'#unit-1');
await p.locator('#read').click();await p.locator('#start').click();
let answer=await p.evaluate(()=>DATA.lessons[0].questions[0].answer);await p.getByRole('button',{name:answer,exact:true}).click();assert.match(await p.locator('#feedback').textContent(),/Correct/);assert.equal(await p.locator('[data-answer]:disabled').count(),4);await p.locator('#next').click();
let wrong=await p.evaluate(()=>DATA.lessons[0].questions[1].options[1]);await p.getByRole('button',{name:wrong,exact:true}).click();assert.ok((await p.locator('#feedback').textContent()).includes(await p.evaluate(()=>DATA.lessons[0].questions[1].explanationTh)));await p.locator('#next').click();assert.equal(await p.evaluate(()=>progress.lessons[1].lastScore),1);
await p.reload();assert.equal(await p.evaluate(()=>progress.lessons[1].attempts),1);await p.locator('#start').click();for(let i=0;i<2;i++){answer=await p.evaluate(i=>DATA.lessons[0].questions[i].answer,i);await p.getByRole('button',{name:answer,exact:true}).click();await p.locator('#next').click()}
assert.deepEqual(await p.evaluate(()=>[progress.lessons[1].best,progress.lessons[1].attempts]),[2,2]);
await p.evaluate(()=>localStorage.setItem(PREF,JSON.stringify({version:1,words:[{word:'preserve',streak:2}],language:'en',theme:'light',publishedSeen:['preserve']})));
await p.locator('#language').click();assert.match(await p.locator('#brand').textContent(),/แกรมมาร์/);await p.locator('#theme').click();assert.equal(await p.evaluate(()=>document.body.classList.contains('dark')),true);assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(PREF)).words),[{word:'preserve',streak:2}]);
const downloadPromise=p.waitForEvent('download');await p.locator('#export').click();const download=await downloadPromise;const path=await download.path();await p.locator('#import').setInputFiles(path);assert.match(await p.locator('#status').textContent(),/นำเข้า/);await p.locator('#import').setInputFiles(path);assert.equal(await p.evaluate(()=>progress.lessons[1].attempts),2);
await p.locator('#import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});assert.match(await p.locator('#status').textContent(),/ไม่ถูกต้อง/);assert.equal(await p.evaluate(()=>progress.lessons[1].best),2);
for(const width of [320,390,430,1100]){await p.setViewportSize({width,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
await p.setViewportSize({width:390,height:844});await mkdir(new URL('./qa/',import.meta.url),{recursive:true});await p.screenshot({path:new URL('./qa/grammar-mobile.png',import.meta.url).pathname,fullPage:true});
assert.deepEqual(errors,[]);console.log('PASS: 145 lessons, 290 valid questions, search, first/last unit, feedback, scores, persistence, bilingual preferences preserve vocabulary, dark theme, backup roundtrip/idempotence/invalid input, 320–1100px layout.');
}finally{await browser.close()}
