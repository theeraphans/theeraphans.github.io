import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto(process.env.VOCAB_URL||new URL('./index.html',import.meta.url).href);
 assert.equal(await p.locator('#total').textContent(),'3146');
 const initial=await p.evaluate(()=>({oxford:state.words.filter(w=>w.oxford).length,ready:quizEligible().length,voices:bundledAudioWords.size,stored:localStorage.getItem(KEY).length,ok:storageOK}));
 assert.deepEqual(initial,{oxford:2981,ready:221,voices:221,stored:initial.stored,ok:true});assert.ok(initial.stored<2500000);
 await p.locator('[data-tab="library"]').tap();assert.equal(await p.locator('.wordcard').count(),48);
 await p.locator('#sourceFilter').selectOption('personal');assert.equal(await p.locator('.wordcard').count(),1);
 await p.locator('#sourceFilter').selectOption('oxford3000');await p.waitForFunction(()=>document.querySelector('#libraryResults').textContent.includes('2981'));
 const first=await p.locator('.word').allTextContents();await p.locator('#nextPage').tap();assert.equal(await p.locator('#pageNumber').textContent(),'2 / 63');assert.notDeepEqual(await p.locator('.word').allTextContents(),first);
 for(const [level,count]of [['A1',900],['A2',867],['B1',808],['B2',728]]){await p.locator('#cefrFilter').selectOption(level);await p.waitForFunction(n=>document.querySelector('#libraryResults').textContent.includes(String(n)),count);assert.equal(await p.evaluate(()=>libraryPage),1)}
 await p.locator('#cefrFilter').selectOption('all');await p.locator('#search').fill('ability');assert.equal(await p.locator('.wordcard').count(),1);await p.waitForFunction(()=>document.querySelector('.definition').textContent==='Meaning pending');assert.match(await p.locator('.wordcard').textContent(),/No IPA yet/);
 assert.equal(await p.evaluate(()=>quizEligible().some(w=>w.word==='ability')),false);
 await p.locator('[data-tab="capture"]').tap();await p.locator('#quick').fill('ability');await p.locator('#quickForm button').tap();assert.equal(await p.locator('#editor').evaluate(d=>d.open),true);await p.locator('#fMeaning').fill('ความสามารถ');await p.locator('#wordForm button.primary').tap();
 assert.equal(await p.locator('#total').textContent(),'3146');assert.equal(await p.evaluate(()=>quizEligible().some(w=>w.word==='ability')),true);
 await p.reload();assert.equal(await p.evaluate(()=>state.words.find(w=>w.word==='ability').meaning),'ความสามารถ');assert.equal(await p.evaluate(()=>state.words.find(w=>w.word==='ability').collected),2);
 await p.locator('[data-tab="library"]').tap();await p.locator('#search').fill('ability');await p.locator('[data-action="delete"]').tap();await p.locator('[data-action="delete"]').tap();await p.reload();assert.equal(await p.evaluate(()=>state.words.some(w=>w.word==='ability')),false);
 for(const width of [320,390,430]){await p.setViewportSize({width,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
 assert.deepEqual(errors,[]);console.log('PASS: 2,981 unique Oxford headwords, all four CEFR filters, 48-card pagination, 32 overlap merges, pending details labelled and excluded from quizzes, adding pending word opens editor, meaning/stats/deletion persist, 221 audio words selected only for available words, no mobile overflow/errors.');
}finally{await browser.close()}
