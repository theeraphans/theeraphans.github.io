(() => {
 const root = document.documentElement;
 const search = document.querySelector('#search');
 const category = document.querySelector('#category');
 const entries = [...document.querySelectorAll('.entry')];
 const status = document.querySelector('#result-status');
 const empty = document.querySelector('#empty');
 function filter() {
  if (!search) return;
  const query = search.value.trim().toLocaleLowerCase();
  let count = 0;
  for (const entry of entries) {
   entry.hidden = !(entry.dataset.search.includes(query) && (category.value === 'all' || category.value === entry.dataset.category));
   if (!entry.hidden) count++;
  }
  status.textContent = `${count} / ${entries.length} ${root.lang === 'th' ? 'บทความ' : 'articles'}`;
  empty.hidden = count !== 0;
 }
 function setLanguage(lang, updateUrl = true) {
  root.lang = lang;
  for (const button of document.querySelectorAll('[data-set-lang]')) button.setAttribute('aria-pressed',String(button.dataset.setLang === lang));
  for (const option of document.querySelectorAll('option[data-en]')) option.textContent = option.dataset[lang];
  if(search) search.placeholder = lang === 'th' ? 'ค้นหาหัวข้อ แนวคิด หรือคำศัพท์…' : 'Search topics, ideas, or terms…';
  try { localStorage.setItem('learning-language',lang); } catch {}
  if(updateUrl) {
   const url = new URL(location.href);
   url.searchParams.set('lang',lang);
   history.replaceState(null,'',url);
  }
  for(const anchor of document.querySelectorAll('a[href]')) {
   const url = new URL(anchor.href);
   if(url.origin === location.origin && url.pathname.startsWith(new URL('./',location.href).pathname) && !url.hash) {
    url.searchParams.set('lang',lang);
    anchor.href = url.href;
   }
  }
  const h1 = document.querySelector(`h1 [data-lang="${lang}"]`);
  if(h1) document.title = `${h1.textContent.replace(/\n/g,' ')} · Learning`;
  filter();
 }
 let saved;
 try { saved = localStorage.getItem('learning-language'); } catch {}
 const requested = new URL(location.href).searchParams.get('lang');
 setLanguage(['en','th'].includes(requested) ? requested : ['en','th'].includes(saved) ? saved : 'th',false);
 for(const button of document.querySelectorAll('[data-set-lang]')) button.addEventListener('click',()=>setLanguage(button.dataset.setLang));
 for(const anchor of document.querySelectorAll('.mobile-contents a')) anchor.addEventListener('click',()=>anchor.closest('details').removeAttribute('open'));
 search?.addEventListener('input',filter);
 category?.addEventListener('change',filter);
 document.querySelector('#clear')?.addEventListener('click',()=>{search.value='';category.value='all';filter();search.focus();});
})();
