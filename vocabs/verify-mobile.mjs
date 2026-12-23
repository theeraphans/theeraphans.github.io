import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.goto(process.env.VOCAB_URL||new URL('./index.html',import.meta.url).href);
for(const width of [320,375,390,430]){
 await page.setViewportSize({width,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 for(const id of ['#theme','#language','#backup']){const r=await page.locator(id).boundingBox();assert.ok(r.width>=44&&r.height>=44,id+' touch target');assert.ok(r.x>=0&&r.x+r.width<=width)}
 await page.locator('#theme').tap();assert.equal(await page.locator('#theme').getAttribute('aria-pressed'),'true');await page.locator('#theme').tap();assert.equal(await page.locator('#theme').getAttribute('aria-pressed'),'false');
}
await page.locator('[data-tab="library"]').tap();
await page.locator('#sourceFilter').selectOption('ielts12-reading');assert.equal(await page.locator('.wordcard').count(),48);assert.match(await page.locator('#libraryResults').textContent(),/96/);
await page.locator('#sourceFilter').selectOption('ielts12-listening');assert.equal(await page.locator('.wordcard').count(),48);assert.match(await page.locator('#libraryResults').textContent(),/80/);
await page.locator('#search').fill('Test 8');assert.equal(await page.locator('.wordcard').count(),20);
await page.locator('#sourceFilter').selectOption('all');await page.locator('#search').fill('beautiful');
// Published words use real, bundled UK/US audio directly from the tap.
await page.locator('[data-action="speakUK"]').tap();await page.waitForFunction(()=>document.querySelector('#pronunciationAudio').currentTime>0);assert.match(await page.locator('#pronunciationAudio').getAttribute('src'),/audio\/uk\/beautiful.m4a$/);
await page.locator('[data-action="speakUS"]').tap();await page.waitForFunction(()=>document.querySelector('#pronunciationAudio').currentTime>0);assert.match(await page.locator('#pronunciationAudio').getAttribute('src'),/audio\/us\/beautiful.m4a$/);
// Personal words still invoke the selected browser speech locale.
await page.evaluate(()=>{bundledAudioWords.delete('beautiful');window.spoken=[];speechSynthesis.getVoices=()=>[];speechSynthesis.speak=u=>{window.spoken.push(u.lang);u.onstart?.();u.onend?.()}});
await page.locator('[data-action="speakUK"]').tap();await page.locator('[data-action="speakUS"]').tap();assert.deepEqual(await page.evaluate(()=>window.spoken),['en-GB','en-US']);
await page.evaluate(()=>{speechSynthesis.speak=u=>u.onerror?.({error:'synthesis-unavailable'})});await page.locator('[data-action="speakUK"]').tap();assert.equal(await page.locator('#audioDialog').evaluate(d=>d.open),true);
await page.evaluate(()=>bundledAudioWords.add('beautiful'));
await page.locator('#loadRecording').tap();await page.waitForFunction(()=>!document.querySelector('#recording').hidden);
assert.equal(await page.locator('#recording').getAttribute('controls'),'');
await page.locator('#recording').evaluate(audio=>audio.play());await page.waitForFunction(()=>document.querySelector('#recording').currentTime>0);
await page.locator('[data-close="audioDialog"]').tap();assert.equal(await page.locator('#recording').evaluate(a=>a.paused),true);
await page.evaluate(()=>bundledAudioWords.delete('beautiful'));await page.locator('[data-action="audioOptions"]').tap();await page.locator('#loadRecording').tap();await page.waitForFunction(()=>document.querySelector('#recordingStatus').textContent.includes('No recording'));
await page.locator('[data-close="audioDialog"]').tap();
await page.locator('#language').tap();await page.locator('[data-action="audioOptions"]').tap();await page.waitForFunction(()=>document.querySelector('#loadRecording').textContent==='โหลดไฟล์เสียงสำรอง');
assert.deepEqual(errors,[]);
await page.locator('[data-close="audioDialog"]').tap();await page.setViewportSize({width:390,height:844});await page.locator('[data-tab="capture"]').tap();await mkdir(new URL('./qa/',import.meta.url),{recursive:true});await page.screenshot({path:new URL('./qa/mobile-updated.png',import.meta.url).pathname,fullPage:true});
console.log('PASS: 320–430px mobile layouts, 44px header targets, theme taps, Reading/Listening filters and Test search, UK/US gestures, speech-error fallback, recording loads and plays, close pauses, missing-audio message, TH labels; no browser errors. Bundled UK/US files really play in mobile Chrome emulation; native speech is mocked. Physical-phone speaker output is unverified.');
}finally{await browser.close()}
