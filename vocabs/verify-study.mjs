import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(process.env.VOCAB_URL||new URL('./index.html',import.meta.url).href);
assert.equal(await p.locator('#total').textContent(),'3146');
assert.equal(await p.evaluate(()=>state.words.filter(w=>w.image).length),24);
assert.equal(await p.evaluate(()=>quizEligible().length),221);
// Simulate a returning visitor with saved Oxford placeholders and existing progress.
await p.evaluate(()=>{const w=state.words.find(w=>w.word==='apple');Object.assign(w,{meaning:'',ipa:'',examples:[],entryType:'reference',image:null,collected:7,wrong:2,streak:1});const b=state.words.find(w=>w.word==='beautiful');b.streak=2;b.wrong=0;save()});
await p.reload();assert.deepEqual(await p.evaluate(()=>{const w=state.words.find(w=>w.word==='apple');return [w.meaning,w.image.file,w.collected,w.wrong,w.streak]}),['แอปเปิล','apple.svg',7,2,1]);
await p.locator('[data-tab="review"]').tap();await p.locator('[data-study-mode="flash"]').tap();await p.locator('#studySource').selectOption('personal');await p.locator('#startFlash').tap();
assert.equal(await p.locator('#flashKnown').isDisabled(),true);await p.locator('#flipCard').tap();assert.equal(await p.locator('#flipCard').getAttribute('aria-pressed'),'true');assert.match(await p.locator('.flash-meaning').textContent(),/สวยงาม/);await p.locator('#flashKnown').tap();
assert.equal(await p.evaluate(()=>state.words.find(w=>w.word==='beautiful').streak),3);assert.match(await p.locator('#quizArea').textContent(),/Remembered 1 of 1/);
await p.locator('#flashAgain').tap();await p.locator('#startFlash').tap();await p.locator('#flipCard').tap();await p.locator('#flashUnknown').tap();assert.deepEqual(await p.evaluate(()=>{const w=state.words.find(w=>w.word==='beautiful');return [w.streak,w.wrong]}),[0,1]);
await p.locator('#studySource').selectOption('oxford3000');await p.locator('#studyLevel').selectOption('A1');await p.locator('#startFlash').tap();assert.equal(await p.evaluate(()=>flashSession.ids.length),10);assert.equal(await p.evaluate(()=>new Set(flashSession.ids).size),10);await p.locator('#stopFlash').tap();
await p.locator('#studyLevel').selectOption('all');await p.locator('[data-study-mode="match"]').tap();assert.match(await p.locator('#quizArea').textContent(),/24 picture words ready/);await p.locator('#startMatching').tap();
const ids=await p.evaluate(()=>matchSession.ids);assert.equal(new Set(ids).size,6);assert.equal(await p.locator('[data-match-kind="word"]').count(),6);assert.equal(await p.locator('[data-match-kind="picture"]').count(),6);
await p.waitForFunction(()=>Array.from(document.querySelectorAll('[data-match-kind="picture"] img')).every(i=>i.complete&&i.naturalWidth>0));
const before=await p.evaluate(id=>{const w=state.words.find(w=>w.id===id);return {wrong:w.wrong,collected:w.collected}},ids[0]);
const tile=(kind,id)=>p.locator(`[data-match-kind="${kind}"][data-match-id="${id}"]`);
await tile('word',ids[0]).tap();await tile('picture',ids[1]).tap();assert.equal(await p.evaluate(id=>state.words.find(w=>w.id===id).wrong,ids[0]),before.wrong+1);assert.match(await p.locator('#matchFeedback').textContent(),/Not a match/);await p.waitForFunction(()=>!matchSession.busy);
await tile('picture',ids[0]).tap();await tile('word',ids[0]).tap();assert.equal(await p.locator('.pair-tile.matched').count(),2);assert.equal(await p.evaluate(id=>state.words.find(w=>w.id===id).streak,ids[0]),1);assert.equal(await p.evaluate(id=>state.words.find(w=>w.id===id).collected,ids[0]),before.collected);
const after=await p.evaluate(()=>JSON.stringify(state.words));await p.evaluate(id=>selectMatch('word',id),ids[0]);assert.equal(await p.evaluate(()=>JSON.stringify(state.words)),after);
for(const id of ids.slice(1)){await tile('word',id).tap();await tile('picture',id).tap()}
assert.match(await p.locator('#quizArea').textContent(),/All pairs matched/);await p.locator('#matchAgain').tap();await p.locator('#studySource').selectOption('ielts12-reading');assert.equal(await p.locator('#startMatching').isDisabled(),true);
await p.locator('#studySource').selectOption('all');await p.locator('#language').tap();await p.waitForFunction(()=>document.querySelector('#startMatching').textContent==='เริ่มจับคู่ภาพ');await p.locator('#startMatching').tap();
for(const width of [320,390,430]){await p.setViewportSize({width,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);for(const r of await p.locator('.pair-tile').evaluateAll(bs=>bs.map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height}))))assert.ok(r.w>=44&&r.h>=44)}
await p.setViewportSize({width:390,height:844});await mkdir(new URL('./qa/',import.meta.url),{recursive:true});await p.screenshot({path:new URL('./qa/matching-mobile.png',import.meta.url).pathname,fullPage:true});
await p.locator('#stopMatching').tap();await p.locator('[data-study-mode="flash"]').tap();await p.locator('#startFlash').tap();await p.locator('#flipCard').tap();await p.screenshot({path:new URL('./qa/flashcard-mobile.png',import.meta.url).pathname,fullPage:true});
await p.reload();assert.equal(await p.evaluate(()=>state.words.find(w=>w.word==='beautiful').wrong),1);assert.deepEqual(errors,[]);
console.log('PASS: 24 local pictures, returning-visitor enrichment preserves progress, 221 ready flashcards, flip/reveal gate, remembered/forgotten streak transitions, unique 10-card sessions, six image pairs, wrong/correct feedback and stats, duplicate clicks ignored, no-image filter state, TH/EN labels, loaded SVGs, 320–430px touch layout, persistence, no browser errors.');
}finally{await browser.close()}
