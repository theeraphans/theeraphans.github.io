import { specialFigure } from './learning-special-figures.mjs';
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function lines(value, lang, limit) {
 const words = [...new Intl.Segmenter(lang,{granularity:'word'}).segment(value)].map(x=>x.segment);
 const rows=[];let row='';
 for(const word of words){if((row+word).length>limit && row.trim()){rows.push(row.trim());row='';}row+=word;}
 if(row.trim()) rows.push(row.trim());
 return rows;
}
function text(value,x,y,lang,limit=22,size=23,color='#26352e') {
 const rows=lines(value,lang,limit);
 return `<text x="${x}" y="${y-(rows.length-1)*15}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="550">${rows.map((r,i)=>`<tspan x="${x}" dy="${i?30:0}">${escape(r)}</tspan>`).join('')}</text>`;
}
export function renderFigure(article,lang) {
 const f=article.figure[lang];const title=article[lang].title;
 const box=(index,x,y,w=280,h=104)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${index===0?'#e4eee6':'#fff'}" stroke="${index===0?'#759b82':'#cdd8d0'}" stroke-width="1.5"/><text x="${x+15}" y="${y+24}" fill="#7d8c80" font-size="12" font-weight="700">0${index+1}</text>${text(f.nodes[index],x+w/2,y+h/2+9,lang,w<240?18:23,w<240?21:23)}</g>`;
 const arrow=d=>`<path d="${d}" fill="none" stroke="#537c64" stroke-width="2.5" marker-end="url(#arrow)"/>`;
 let diagram=specialFigure(article,lang);
 if(diagram !== null) {} else if(['process','loop'].includes(article.figure.kind)){
  diagram=arrow('M315 187 H435')+arrow('M575 239 V321')+arrow('M435 373 H315');
  if(article.figure.kind==='loop')diagram+=arrow('M175 321 V239');
  diagram+=box(0,35,135)+box(1,435,135)+box(2,435,321)+box(3,35,321);
 } else if(article.figure.kind==='compare') {
  diagram=arrow('M315 187 H435')+arrow('M315 373 H435')+box(0,35,135)+box(1,435,135)+box(2,35,321)+box(3,435,321);
  diagram+='<path d="M35 280 H715" stroke="#dce3dc" stroke-dasharray="5 6"/>';
 } else if(article.figure.kind==='hub') {
  diagram=arrow('M375 221 V262 H135 V317')+arrow('M375 221 V317')+arrow('M375 221 V262 H615 V317');
  diagram+=box(0,235,117)+box(1,25,317,220)+box(2,265,317,220)+box(3,505,317,220);
 } else throw new Error(`Unknown figure kind: ${article.figure.kind}`);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="500" viewBox="0 0 760 500" role="img" lang="${lang}"><title>${escape(f.caption)}</title><desc>${escape(f.nodes.join(' → '))}</desc><defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M1 1 L8 4.5 L1 8" fill="none" stroke="#537c64" stroke-width="1.5"/></marker></defs><rect width="760" height="500" rx="16" fill="#f3f6f1"/><g font-family="system-ui,-apple-system,Segoe UI,Tahoma,sans-serif">${text(title,380,53,lang,57,21)}<text x="380" y="99" text-anchor="middle" fill="#708073" font-size="12" letter-spacing="1">${lang==='en'?'CONCEPTUAL SCHEMATIC · NOT BENCHMARK DATA':'แผนภาพอธิบายแนวคิด · ไม่ใช่ข้อมูลผลทดลอง'}</text>${diagram}<text x="35" y="474" fill="#768579" font-size="11">Learning · ${lang==='en'?'Original illustration':'ภาพประกอบวาดใหม่'}</text></g></svg>\n`;
}
