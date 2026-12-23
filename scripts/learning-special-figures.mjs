const label=(en,th,lang)=>lang==='en'?en:th;
export function specialFigure(article,lang){
 const text=(s,x,y,size=20,anchor='middle',fill='#374c40')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${s}</text>`;
 const line=(x1,y1,x2,y2,arrow=false)=>`<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="#698d76" stroke-width="2" ${arrow?'marker-end="url(#arrow)"':''}/>`;
 const dot=(x,y,r=5,color='#537d65')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const kind=article.figure.kind;
 if(kind==='scaling'){
  return line(105,410,685,410,true)+line(105,410,105,130,true)+`<path d="M135 160 C185 285 285 345 430 365 S590 382 665 385" fill="none" stroke="#537d65" stroke-width="4"/>`+dot(180,245)+dot(375,357)+dot(610,382)+text(label('Loss','Loss',lang),70,148,18)+text(label('More training compute →','Compute สำหรับฝึกเพิ่มขึ้น →',lang),410,452,20)+text(label('Illustrative decreasing trend','แนวโน้มลดลงสำหรับอธิบายแนวคิด',lang),465,172,18)+text(label('No fitted coefficients or measured axes','ไม่ได้ใช้ค่าสัมประสิทธิ์หรือแกนจากผลทดลอง',lang),435,204,14);
 }
 if(kind==='diffusion'){
  let s='';const noise=[0,.35,.7,1];
  for(let n=0;n<4;n++){
   const x0=40+n*180,y0=167;
   for(let r=0;r<16;r++)for(let c=0;c<16;c++){
    const inside=(r-7.5)**2+(c-7.5)**2<33;
    const original=inside?55:235;
    const random=(Math.sin((r*19+c*31+7)*12.9898)*43758.5453)%1;
    const grey=Math.round(original*(1-noise[n])+(55+Math.abs(random)*190)*noise[n]);
    s+=`<rect x="${x0+c*8.75}" y="${y0+r*8.75}" width="8.9" height="8.9" fill="rgb(${grey},${Math.min(255,grey+9)},${grey})"/>`;
   }
   s+=text([label('Clean','สะอาด',lang),label('Some noise','Noise น้อย',lang),label('More noise','Noise มาก',lang),label('Noise','Noise',lang)][n],x0+70,340,18);
  }
  return s+line(110,380,650,380,true)+text(label('Forward: add noise','เดินหน้า เติม Noise',lang),380,374,17)+line(650,429,110,429,true)+text(label('Generation: learned denoising','สร้างข้อมูลด้วยการลด Noise ที่เรียนรู้',lang),380,420,17);
 }
 if(kind==='attention'){
  let s=text('Q · K',140,215,27)+line(200,205,270,205,true);
  const weights=[[.1,.1,.5,.15,.15],[.2,.1,.1,.5,.1],[.5,.15,.1,.1,.15],[.1,.55,.15,.1,.1],[.1,.1,.1,.2,.5]];
  for(let r=0;r<5;r++)for(let c=0;c<5;c++){
   s+=`<rect x="${285+c*42}" y="${135+r*42}" width="38" height="38" rx="3" fill="#46765a" fill-opacity="${.1+weights[r][c]*1.5}"/>`;
  }
  s+=line(505,240,565,240,true)+text('V',610,250,35);
  return s+text(label('Compare','เปรียบเทียบ',lang),140,290,17)+text(label('Attention weights','น้ำหนัก Attention',lang),390,385,19)+text(label('Weighted mixture','ผสมตามน้ำหนัก',lang),610,310,17)+text(label('Schematic weights, not a model trace','น้ำหนักสมมติสำหรับอธิบาย ไม่ใช่ค่าจากโมเดล',lang),380,440,14);
 }
 if(kind==='embedding'){
  let s=line(95,415,680,415,true)+line(95,415,95,125,true);
  const groups=[{cx:255,cy:235,color:'#537d65'},{cx:545,cy:330,color:'#b67b56'}];
  for(const g of groups)for(let j=0;j<17;j++)s+=dot(g.cx+Math.sin(j*7)*48,g.cy+Math.cos(j*4)*38,4,g.color);
  s+=`<ellipse cx="255" cy="235" rx="80" ry="68" fill="none" stroke="#759b82" stroke-dasharray="5 5"/><ellipse cx="545" cy="330" rx="80" ry="68" fill="none" stroke="#bf8d70" stroke-dasharray="5 5"/>`;
  return s+text(label('Related contexts','บริบทสัมพันธ์กัน',lang),255,148,18)+text(label('Other contexts','บริบทอีกกลุ่ม',lang),545,237,18)+text(label('Illustrative representation space','พื้นที่ Representation สมมติ',lang),400,458,17);
 }
 if(kind==='flow'){
  let s='';
  for(let j=0;j<90;j++){
   const radius=Math.sqrt((j+.5)/90);const a=j*2.399963;
   const u=radius*Math.cos(a),v=radius*Math.sin(a);
   s+=dot(185+u*75,270+v*75,3,'#668d75');
   s+=dot(575+u*75,270+(v+.65*Math.sin(2*u))*75,3,'#ac7755');
  }
  s+=line(300,220,460,220,true)+line(460,325,300,325,true);
  return s+text('f',380,202,25)+text('f⁻¹',380,362,25)+text(label('Simple latent','ตัวแปรแฝงเรียบง่าย',lang),185,405,19)+text(label('Transformed data','ข้อมูลหลังการแปลง',lang),575,405,19)+text(label('Illustrative reversible shear','ตัวอย่างการแปลงแบบเฉือนที่ย้อนกลับได้',lang),380,450,16);
 }
 if(kind==='detector'){
  let s=`<rect x="100" y="145" width="560" height="260" rx="12" fill="#e3e7df"/><path d="M110 275 H650 M110 395 H650" stroke="#97a38f" stroke-width="8"/>`;
  const objects=[{x:150,y:186,w:80,h:81},{x:290,y:160,w:110,h:107},{x:460,y:204,w:60,h:63},{x:220,y:315,w:125,h:73},{x:450,y:300,w:85,h:88}];
  for(const [i,o] of objects.entries()){
   s+=`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="4" fill="${i%2?'#b4bfa7':'#cfbba3'}"/><rect x="${o.x-7}" y="${o.y-7}" width="${o.w+14}" height="${o.h+14}" fill="none" stroke="#46765a" stroke-width="2" stroke-dasharray="5 3"/>`;
  }
  return s+text(label('Boxes localize objects at different scales','กรอบระบุตำแหน่งวัตถุที่มีขนาดต่างกัน',lang),380,452,18);
 }
 if(kind==='bandit'){
  let s=line(200,410,680,410,true);
  const ranges=[[270,365,320],[350,610,480],[230,460,340]];
  for(const [i,[low,high,mean]] of ranges.entries()){
   const y=175+i*90;
   s+=text(['A','B','C'][i],135,y+7,25)+line(low,y,high,y)+line(low,y-12,low,y+12)+line(high,y-12,high,y+12)+dot(mean,y,7);
  }
  return s+text(label('Estimated payoff →','ผลตอบแทนที่ประมาณ →',lang),430,452,18)+text(label('Illustrative uncertainty, not observed measurements','ความไม่แน่นอนสมมติ ไม่ใช่ค่าที่ได้จากการทดลอง',lang),450,123,14);
 }
 return null;
}
