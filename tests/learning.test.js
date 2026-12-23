import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../learning/', import.meta.url);
test('all 52 source articles have readable bilingual summary pages and original attribution', async () => {
 const data = JSON.parse(await readFile(new URL('data/articles.json', root), 'utf8'));
 assert.equal(data.length, 52);
 assert.equal(new Set(data.map(x=>x.url)).size, 52);
 for (const article of data) {
  assert.match(article.url, /^https:\/\/lilianweng.github.io\/posts\//);
  for(const lang of ['en','th']) {
   assert.ok(article[lang].title.length > 3);
   assert.ok(article[lang].summary.length > 50);
   assert.equal(article[lang].points.length, 2);
  }
  const html = await readFile(new URL(`${article.slug}.html`, root), 'utf8');
  assert.ok(html.includes(article.url));
  assert.ok(html.includes('data-lang="th"'));
  assert.ok(html.includes('data-lang="en"'));
  assert.ok(html.includes('aria-pressed="true"'));
 }
});
test('catalog exposes all summaries and accessible filtering controls', async () => {
 const html = await readFile(new URL('index.html', root), 'utf8');
 assert.equal((html.match(/class="entry"/g)||[]).length,52);
 assert.ok(html.includes('id="search"'));
 assert.ok(html.includes('id="category"'));
 assert.ok(html.includes('role="status"'));
 assert.ok(html.includes('lang="th"'));
});

test('every article has a linked explanation, worked example, limitations and bilingual original diagram', async () => {
 const data = JSON.parse(await readFile(new URL('data/articles.json',root),'utf8'));
 for(const article of data){
  for(const lang of ['en','th']){
   assert.equal(article[lang].sections?.length,3,`${article.slug}: ${lang} sections`);
   for(const section of article[lang].sections){assert.ok(section.title.length>3);assert.ok(section.body.length>70);}
   assert.ok(article.figure[lang].caption.length>30);
   const svg=await readFile(new URL(`images/${article.slug}-${lang}.svg`,root),'utf8');
   assert.ok(svg.includes('<svg'));assert.ok(svg.includes('<title>'));
  }
  const html=await readFile(new URL(`${article.slug}.html`,root),'utf8');
  for(const id of ['mechanism','example','limits','takeaways']){
   assert.ok(html.includes(`id="${id}"`));assert.ok(html.includes(`href="#${id}"`));
  }
  assert.ok(html.includes('<figure'));
  assert.ok(html.includes(`${article.slug}-th.svg`));
  assert.ok(html.includes(`${article.slug}-en.svg`));
 }
});
