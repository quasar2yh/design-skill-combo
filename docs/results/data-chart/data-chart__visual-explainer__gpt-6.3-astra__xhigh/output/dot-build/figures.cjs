const fs=require('fs')
const a={total:520,food:420,tip:100,shop:357,broker:63,ops:15,rider:85,platform:78,pg:16,promo:29,server:18,profit:15}
const kr={total:'고객 결제 총액',food:'음식값',tip:'배달팁',shop:'가게 정산',broker:'중개 수수료',ops:'배달 운영비',rider:'라이더 지급',platform:'플랫폼 몫',pg:'결제 대행 수수료',promo:'쿠폰·프로모션 비용',server:'서버·운영',profit:'영업이익'}
const icon={total:'receipt',food:'meal',tip:'bike',shop:'store',platform:'building',rider:'bike',pg:'card',promo:'ticket',server:'server',profit:'profit'}
const hue={total:'ink',food:'mint',tip:'blue',shop:'mint',broker:'amber',ops:'amber',rider:'blue',platform:'amber',pg:'amber',promo:'amber',server:'amber',profit:'orange'}
const n=v=>+v.toFixed(4)
const val=k=>(a[k]/10).toFixed(1)
const t=(x,y,cls,txt,al='middle')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${al}" fill="currentColor">${txt}</text>`
const num=(k,x,y,cls='',al='middle')=>t(x,y,'amount '+cls,`<tspan data-money="${k}">${val(k)}</tspan><tspan class="won" dx="2.5">억 원</tspan>`,al)
const glyph=(k,x,y,size=24)=>`<use href="#i-${icon[k]}" x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}" class="glyph"/>`
const badge=(k,x,y,r=22,size=24)=>`<circle cx="${x}" cy="${y}" r="${r}" class="badge"/>`+glyph(k,x,y,size)
const group=(k,body,focus=false)=>`<g class="part ${hue[k]}" data-part="${k}"${focus?' tabindex="0" role="img" aria-label="'+kr[k]+' '+val(k)+'억 원"':''}>${body}</g>`
const label=(k,body)=>group(k,body,true)
const sum=Object.values
const ribbon=(k,x,y,u,v,scale,orient='H',c=.47)=>{
 const w=n(scale*a[k]),x1=n(x+(u-x)*c),x2=n(u-(u-x)*c)
 const point=(a,b)=>orient==='H'?n(a)+' '+n(b):n(b)+' '+n(a)
 return group(k,`<path class="stream" data-value="${val(k)}" d="M${point(x,y)}C${point(x1,y)} ${point(x2,v)} ${point(u,v)}L${point(u,v+w)}C${point(x2,v+w)} ${point(x1,y+w)} ${point(x,y+w)}Z"/>`)
}
const node=(k,x,y,scale,width=12,vertical=false)=>{
 const h=n(scale*a[k]),r=Math.min(2.5,h/5)
 return group(k,`<rect class="gate" x="${x}" y="${y}" width="${vertical?h:width}" height="${vertical?width:h}" rx="${n(r)}"/>`)
}
const desk=[]
const link=(k,x,y,u,v,c)=>desk.push(ribbon(k,x,y,u,v,.45,'H',c))
link('food',136,90,341,38)
link('tip',136,279,341,345)
link('shop',341,38,856,4)
link('rider',341,351.75,856,378)
link('broker',341,198.65,646,258)
link('ops',341,345,646,286.35)
const outs={pg:198,promo:246,server:294,profit:342}
let level=258
for(const [k,mid] of Object.entries(outs)){
 link(k,646,level,856,n(mid-.225*a[k]),.5)
 level=n(level+.45*a[k])
}
for(const [k,x,y] of [['total',130,90],['food',335,38],['tip',335,345],['platform',640,258],['shop',850,4],['rider',850,378],...Object.entries(outs).map(([k,mid])=>[k,850,n(mid-.225*a[k])])]){
 desk.push(node(k,x,y,.45))
}
desk.push(label('total',badge('total',57,159,26,29)+t(57,215,'origin','고객 결제 총액')+num('total',57,256,'sum')))
desk.push(label('food',t(260,127,'key','음식값')+num('food',260,161,'big')))
desk.push(label('tip',t(280,280,'key','배달팁')+num('tip',280,312,'big')))
desk.push(label('platform',t(646,204,'key','플랫폼 몫')+num('platform',646,237,'big')))
for(const [k,y] of [['broker',240],['ops',322]]){
 desk.push(label(k,`<rect x="405" y="${y-17}" width="168" height="34" rx="17" class="fee-note"/>`+t(489,y+5.8,'fee',kr[k]+`<tspan dx="9" class="fee-value" data-money="${k}">${val(k)}</tspan><tspan dx="2" class="won">억 원</tspan>`)))
}
for(const [k,y] of Object.entries({shop:84.325,...outs,rider:397.125})){
 const big=k==='shop'||k==='rider'
 desk.push(label(k,`<rect class="hit" x="871" y="${y-21}" width="289" height="42"/>`+badge(k,899,y,big?21:17.5,big?24:20)+t(931,y+6.35,big?'final big-name':'final',kr[k],'start')+num(k,1157,y+7,big?'end major':'end','end')))
}
const mob=[]
const flow=(k,y,x,b,z)=>mob.push(ribbon(k,y,x,b,z,.5,'V',.52))
flow('food',66,42,161,5)
flow('tip',66,252,161,289)
flow('shop',161,5,314,1)
flow('rider',161,296.5,314,300.5)
flow('broker',161,183.5,424,152.5)
flow('ops',161,289,424,184)
const mm={pg:41,promo:128,server:216,profit:303}
let base=152.5
for(const [k,c] of Object.entries(mm)){
 flow(k,424,base,510,c-.25*a[k])
 base+=.5*a[k]
}
for(const [k,x,y] of [['total',42,61],['food',5,156],['tip',289,156],['shop',1,309],['rider',300.5,309],['platform',152.5,419],...Object.entries(mm).map(([k,x])=>[k,x-.25*a[k],505])]){
 mob.push(node(k,x,y,.5,10,true))
}
mob.push(label('total',glyph('total',59,30,24)+t(80,36,'origin',kr.total,'start')+num('total',298,38,'sum','end')))
mob.push(label('food',t(120,107,'key',kr.food)+num('food',120,135,'big')))
mob.push(label('tip','<rect class="call" x="246" y="86" width="85" height="56" rx="9"/>'+t(288,107,'key',kr.tip)+num('tip',288,132,'big')))
for(const [k,x,y] of [['broker',180,211],['ops',253,269],['platform',172,384]]){
 const w=k==='platform'?152:144
 mob.push(label(k,`<rect x="${x-w/2}" y="${y-16}" width="${w}" height="32" rx="16" class="fee-note"/>`+t(x,y+5.3,'fee',kr[k]+`<tspan dx="6" class="fee-value" data-money="${k}">${val(k)}</tspan><tspan dx="2" class="won">억 원</tspan>`)))
}
for(const [k,x] of [['shop',66],['rider',291]]){
 mob.push(label(k,t(x,347,'key',kr[k])+num(k,x,375,'big')))
}
for(const [k,x] of Object.entries(mm)){
 const lines={pg:['결제 대행','수수료'],promo:['쿠폰·프로모션','비용'],server:['서버·운영'],profit:['영업이익']}[k]
 mob.push(label(k,lines.map((s,i)=>t(x,(lines.length===2?541:551)+i*18,'final',s)).join('')+num(k,x,587,'end')))
}
const rows=[['마포',142],['강남',128],['송파',96],['성동',81],['관악',73]].map(([district,amount])=>`<div class="district"><span class="place">${district}</span><span class="measure"><span class="bar" style="width:${n(100*amount/150)}%"></span></span><strong>${(amount/10).toFixed(1)}<span>억 원</span></strong><span class="pct">${(100*amount/520).toFixed(1)}%</span></div>`).join('\n')
const template=fs.readFileSync('.build/layout.txt','utf8')
const out=template.replace('%%D%%',desk.join('\n')).replace('%%M%%',mob.join('\n')).replace('%%ROWS%%',rows)
fs.writeFileSync('source/hankki-settlement-2026-11.src.html',out,'utf8')
