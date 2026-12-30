const fs=require('node:fs'), path=require('node:path'), load=require;
const R=load('react'), {renderToStaticMarkup}=load('react-dom/server'), L=load('lucide-react');
const src=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const logo='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'../../../kit/duizhaobu.png')).toString('base64');
const num=n=>String(n).padStart(2,"0"),rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),pi=Math.PI,cos=Math.cos,sin=Math.sin
const ico=(s,n=21,w=1.55)=>renderToStaticMarkup(R.createElement(L[s],{size:n,strokeWidth:w,'aria-hidden':true}))
const svg=(w,h,c,extra='')=>`<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" ${extra}>${c}</svg>`
const ring=(x,y,r,stroke,sw=1,fill='none',attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attr}/>`
const stroked=(p,c,w=1,attr='',fill="none")=>`<path d="${p}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${attr}/>`
const star=(x,y,w,c='#fff')=>`<path transform="translate(${x},${y}) scale(${w/10})" fill="${c}" d="M0-13Q1-1 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13Z"/>`
const at=(x,y,body,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">${body}</g>`
const rays=(n,r,R,c,sw=1)=>rep(n,i=>at(0,0,stroked(`M0 -${r}V-${typeof R=='function'?R(i):R}`,c,sw),i*360/n))
const tag=(x,y,t,size,c,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}" ${extra}>${t}</text>`
const ellipse=(rx,ry,a,stroke,w=1,extra='')=>`<ellipse rx="${rx}" ry="${ry}" transform="rotate(${a})" fill="none" stroke="${stroke}" stroke-width="${w}" ${extra}/>`
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const dots=(n,w,h,c,s=9)=>{let rand=seed(s);return rep(n,i=>star(rand()*w,rand()*h,rand()**3*3+.28,c))}
const rosette=(x,y,r,n,c,ang=0,form=.48)=>at(x,y,rep(n,i=>ellipse(r,r*form,180*i/n,c,.85))+star(0,0,8,c),ang)
function astrolabe(){
 let gold='#b68841',blue='#33466a'
 const z='白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼'.split(' ')
 const paint=`<defs><linearGradient id="dGold" x2="1" y2=".4"><stop stop-color="#c58b3c"/><stop offset=".54" stop-color="#ffe097"/><stop offset="1" stop-color="#c6852e"/></linearGradient><radialGradient id="dMoon" cx=".8" cy=".1" r="1.15"><stop stop-color="#9aabcc"/><stop offset="1" stop-color="#223f66"/></radialGradient></defs>`
 let orb=ring(0,0,283,gold,.8)+ring(0,0,273,blue,.6)+rays(240,268,i=>i%10===0?250:i%5===0?256:262,gold)+ring(0,0,245,gold,.8)+
 rep(12,i=>at(0,0,tag(0,-211,z[i],15,blue)+tag(0,-229,num(i+1),11,gold)+at(0,0,stroked('M0 -245V-184','#c2aa78'),15),i*30))+
 [193,189,150,142,99].map((rad,i)=>ring(0,0,rad,gold,.85,'none',i===2?'stroke-dasharray="2 5"':'')).join('')+
 rep(12,i=>at(0,0,ellipse(186,87,15,blue,.48,'opacity=".54"')+star(0,-174,6,gold)+ring(0,-283,i%3?3:6,gold,1,i%3?'#fffdf7':gold),i*30))+
 ring(0,0,128,gold,.7,'#fcf8ec')+rays(96,96,i=>i%8?i%2?108:118:126,gold,1.1)+
 ring(0,0,91,gold,1,'url(#dGold)')+
 stroked("M-10 -90A91 91 0 1 0 85 32A87 87 0 0 1 -10 -90",'none',0,'','url(#dMoon)')+
 star(-33,24,13)+star(-50,-16,4)+star(18,66,7)+star(31,-27,13,blue)+at(26,-31,ring(0,0,17,blue,.75))+dots(0,0,0,'')+
 rep(4,i=>at(0,0,star(0,-305,12,gold),90*i))
 return svg(670,660,paint+dots(80,668,635,'#b89558')+at(335,330,orb))
}
function botanical(i){
 const [field,dark,shadow,cream,gold]=[['#96b8a2','#205449','#3c7966','#fff5ce','#f9c77a'],['#9f99db','#463d79','#7462aa','#fff2d7','#efc397'],['#eda593','#9c3c46','#c75e5a','#fff7df','#ffd487']][i]
 const grad=`<defs><linearGradient id="bfield${i}" x2="0" y2="1"><stop stop-color="${dark}"/><stop offset="1" stop-color="${field}"/></linearGradient></defs>`
 const flower=(x,y,r,t)=>at(x,y,rep(7,k=>at(0,0,`<ellipse cy="-${r*.72}" rx="${r*.37}" ry="${r*.64}" fill="${t}" />`,k*360/7))+ring(0,0,r*.31,dark,.3,gold))
 const side=stroked("M89 322Q25 297 37 188Q35 153 65 135",cream,1.6)+rep(10,j=>at(37+Math.pow(j-4,2),166+j*14,stroked("M0 0Q-15-16 1-40Q14-16 0 0",cream,.45,"",j%2?cream:field),j%2?43+j:-24-j))+
 flower(56,150,9,gold)+flower(30,229,8,cream)+flower(68,284,12,cream)
 let subject=[
 ring(0,0,63,cream,.7)+rays(64,44,j=>j%4?j%2?57:64:76,gold,1.6)+ring(0,0,39,cream,1,gold)+ring(0,0,31,dark,.65)+star(0,0,19,cream),
 ring(0,0,64,gold,.7,'none','stroke-dasharray="1 3"')+stroked('M-2-53A56 56 0 1 0 54 14A50 50 0 0 1 -2-53',cream,1,'',cream)+star(25,-22,19,gold)+star(48,-40,5,cream)+star(-18,22,6,field),
 ring(-27,0,42,cream,1,cream)+ring(27,0,42,gold,1,gold)+rep(6,k=>ring(-27,0,41-k*3,shadow,.5))+rep(6,k=>ring(27,0,41-k*3,shadow,.5))+star(0,0,13,dark)+ellipse(84,18,-22,dark,.8)][i]
 return svg(280,345,grad+`<rect width="280" height="345" fill="url(#bfield${i})"/><rect x="10" y="10" width="260" height="325" rx="70" stroke="${cream}" fill="none"/><rect x="15" y="15" width="250" height="315" rx="68" stroke="${cream}" fill="none" stroke-width=".5"/>`+dots(96,260,279,'#fffcdfce',i+1)+
 at(140,146,ring(0,0,96,gold,.65)+ring(0,0,88,cream,.5,'none','stroke-dasharray="1 5"')+subject)+
 at(140,35,star(0,0,9,gold))+side+`<g transform="translate(280 0) scale(-1 1)">${side}</g>`+
 at(140,291,rep(4,k=>ellipse(54,9,k*16-25,cream,.7))+flower(0,0,12,gold))+tag(140,256,['I','II','III'][i],17,cream,'font-family="Baskerville"')+
 rep(4,j=>flower(j%2?251:29,j<2?25:317,8,cream)))
}

function jewel(i){
 const shade=['#236957','#595394','#b54d50','#bd8441','#327790'][i]
 const sun=rays(16,18,k=>k%2?21:25,"#fff4bd",2.2)+ring(0,0,14,"#fff3bb",1,"#f8ca70")+star(0,0,9,"#fff9df")
 const moon=stroked("M-2 -21 A22 22 0 1 0 21 6 A19 19 0 0 1 -2 -21Z","#fff7d9",.8,'',"#ffecb9")+star(11,-10,8,"#ffdc8a")+star(-9,11,3,shade)
 const planet=ring(0,0,17,"#fff6d9",1,"#ffcf86")+ellipse(28,7,-26,"#fff4d6",2.4)+star(17,-19,4,"#ffe6b1")
 const orb=[sun,moon,planet,star(0,0,18,"#fff2c2")+rep(4,k=>at(0,0,star(14,14,4,"#ffeabc"),k*90)),rep(6,k=>at(0,0,ellipse(21,9,0,'#fff6ca',1.4),k*30))+star(0,0,8)][i]
 return svg(88,88,`<defs><linearGradient id="metal${i}" x2=".5" y2="1"><stop stop-color="#a46c31"/><stop offset=".28" stop-color="#ffedac"/><stop offset=".46" stop-color="#cd9846"/><stop offset=".78" stop-color="#fff4be"/><stop offset="1" stop-color="#a16f29"/></linearGradient><radialGradient id="resin${i}" cx=".3" cy=".15" r="1"><stop stop-color="#ffffff"/><stop offset=".42" stop-color="${shade}"/><stop offset="1" stop-color="${shade}"/></radialGradient></defs>`+
 at(44,44,ring(0,0,42,'#a67739',.8,'url(#metal'+i+')')+ring(0,0,36,'#966e32',1,'url(#resin'+i+')')+ring(0,0,32,'#f7d287',1.5,'none','stroke-dasharray="1 3"')+orb+stroked('M-28 -14 Q-15 -39 12 -29 Q-11 -25 -28 -14','none',0,'opacity=".65"','#fff')))
}

// Small-scale relief on the original printed illustrations.
function linear(id,colors,x2='.48',y2='1'){
 return `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
}
function gloss(id,c){
 return `<radialGradient id="${id}" cx=".27" cy=".19" r=".88"><stop stop-color="#ffffff"/><stop offset=".19" stop-color="#ffffffb0"/><stop offset=".62" stop-color="#fffffe00"/><stop offset=".92" stop-color="${c}28"/><stop offset="1" stop-color="${c}6a"/></radialGradient>`
}
function dimensionalCard(i){
 const metal='leaf'+i,opal='opal'+i,surf='surf'+i,tint=['#18372f','#443966','#7e3533'][i]
 const defs=linear(metal,['#fff9b4','#ffdd90','#edab42','#ffdb84'])+linear(opal,['#fffef6','#fff8d9','#ffe5a8'])+gloss(surf,tint)
 const gold='url(#'+metal+')',ivory='url(#'+opal+')'
 const raised=(shape)=>`<g style="filter:drop-shadow(0 2.5px 0 ${tint}50) drop-shadow(0 5px 5px ${tint}42)">${shape}</g>`
 const element=[
   raised(ring(0,0,39,'#fff2b3',2,gold)+ring(0,0,31,'#af753c',1)+ring(0,-1,31,'#fff7be',1)+star(0,0,20,'#fffee4')+stroked('M-30 -14Q-19 -37 9 -32Q-13 -29 -30 -14Z','none',0,'','#ffffffb0')),
   raised(stroked('M-2-53A56 56 0 1 0 54 14A50 50 0 0 1 -2-53','#fffcdf',1.4,'',ivory)+star(25,-22,19,gold)+star(-18,22,6,'#8679b2')+stroked('M-49 12Q-50 -28 -15 -43','white',2.8)),
   raised(ring(-27,0,42,'#fff9de',1.6,ivory)+ring(27,0,42,'#fff0c8',1.6,gold)+rep(4,k=>ring(27,0,39-k*4,'#bb724595',.7))+star(0,0,15,tint)+ellipse(84,18,-22,tint,1.2)+stroked('M-60 -14Q-48 -38 -20 -34','white',2))
 ][i]
 return botanical(i).replace('</defs>',defs+'</defs>').replace('</svg>',
 at(140,146,element)+
 `<rect x="2" y="2" width="276" height="341" rx="12" fill="url(#${surf})" opacity=".24" stroke="#fffce9" stroke-width="2"/>`+
 stroked('M0 0 H280 V35 Q120 23 0 153Z','none',0,'','#ffffff0d')+
 rep(4,k=>star(k%2?251:29,k<2?25:317,4,'#fff'))+'</svg>')
}
function dimensionalDial(){
 const defs=linear('brass',['#c99347','#fff3bb','#cd8a31','#ffeab0','#bb7834'],'1','.66')+gloss('lens','#122749')+
 `<radialGradient id="bead" cx=".31" cy=".2" r=".9"><stop stop-color="white"/><stop offset=".26" stop-color="#fff5d9"/><stop offset=".61" stop-color="#edc37b"/><stop offset=".88" stop-color="#b77835"/><stop offset="1" stop-color="#ffdfa0"/></radialGradient>`
 const lens=ring(0,0,91.5,'url(#brass)',2.5,'url(#lens)','fill-opacity=".49"')+
 ring(0,0,94,'#fff8d8',1.3)+stroked('M-75 -33Q-44 -95 23 -80Q-38 -81 -75 -33Z','none',0,'','#ffffff7a')+stroked('M-60 -48Q-54 -57 -41 -65','white',1.8,'opacity=".57" stroke-linecap="round"')+
 star(-46,-59,4,'#fffee9')+star(-16,-23,1.8)+star(22,40,2)
 let edge=ring(0,0,286,'#ffffffbd',3)+ring(0,0,288,'#c49f6347',.8)+
 rep(12,j=>at(0,0,ring(0,-283,j%3?4:7,'#bd9047',.7,'url(#bead)','style="filter:drop-shadow(0 2px 1.2px #94703c4d)"'),30*j))
 return astrolabe().replace('</defs>',defs+'</defs>').replace('</svg>',at(335,330,lens+edge)+'</svg>')
}
function skyJewels(){
 let pearl=(x,y,r,i)=>at(x,y,ring(0,r*.25,r,'none',0,'#836e8733','style="filter:blur(3px)"')+ring(0,0,r,'#ffffffb0',.8,'url(#pearl'+i+')')+star(-r*.38,-r*.5,r*.23))
 const defs=['#deaf72','#aba0d9','#75b69e','#e79683'].map((c,j)=>`<radialGradient id="pearl${j}" cx=".32" cy=".2" r=".88"><stop stop-color="#fff"/><stop offset=".54" stop-color="${c}80"/><stop offset=".87" stop-color="${c}"/><stop offset="1" stop-color="#ffffff99"/></radialGradient>`).join('')
 const st=(x,y,r)=>at(x,y,star(0,0,r,'#d4a75d')+star(0,-1,r*.62,'#fffee2')+star(12,-10,r*.45,'#fff'))
 return svg(1360,840,'<defs>'+defs+'</defs>'+pearl(337,380,7,1)+pearl(1017,387,7,3)+pearl(826,138,6,2)+pearl(496,662,4,0)+st(320,400,7)+st(1037,367,6)+st(845,123,6)+st(801,681,7))
}


const tones=[['#257361','#a9dacf','#39978a'],['#5e5499','#c1b8e2','#7364ae'],['#b65651','#fac0a8','#cb796f'],['#365d91','#b9d6ed','#487eaf'],['#996034','#f7d99b','#ad713b'],['#3b7377','#b2ded8','#53857e']]
function landscape(i){
 let [c,b,g]=tones[i],cream='#fff3d1',x=251
 let sky=linear('sky'+i,[b,'#fff9eb'],'0','1')
 let hills=rep(5,k=>stroked('M-4 160 L-4 '+(75+k*13)+rep(40,j=>' L'+(j*11+7)+' '+(78+k*13+Math.sin(j*.23+i*.72+k)*14+Math.cos(j*.49+k*2)*6+Math.sin(j*6)*3))+' V162 Z',cream,.9,`opacity="${.29+k*.13}"`,k<2?g:c))
 let crown=at(x,60,ring(0,0,44,cream,.85)+ring(0,0,52,cream,.8,'none','stroke-dasharray="2 4"')+rays(48,34,n=>n%4?37:42,cream,.8)+ring(0,0,28,'#fff',1,cream)+(i%2?ring(11,-8,24,'none',0,b)+star(11,0,8,'white'):star(0,0,12,'#ebc17c')))
 return svg(420,156,'<defs>'+sky+'</defs>'+`<rect width="420" height="156" fill="url(#sky${i})"/>`+crown+dots(64,420,107,'#ffffff',i+23)+hills+rep(7,j=>stroked('M0 '+(142+j*6)+' Q130 '+(75+j*7)+' 256 '+(142+j*5)+' T440 '+(113+j*4),cream,.75,'opacity=".55"'))+dots(47,420,150,'#fff5ce',i+62))
}
function jacket(i){
 const [c,b,g]=tones[[3,0,1,2,4,5][i]],gold='#ffe0a3',ivory='#fff3d4'
 let sign=[
   ring(0,0,46,gold,1)+rays(72,46,n=>n%6?42:37,gold)+ring(0,0,32,ivory,1,ivory)+ring(12,-8,28,g,0,g)+star(15,-11,13,gold)+star(27,6,5),
   rep(8,k=>at(0,0,rep(3,j=>stroked( ((k>>j)&1)?'M-11 -'+(34+5*j)+'h22':'M-11 -'+(34+5*j)+'h9m4 0h9',ivory,2.4)),k*45))+rosette(0,0,26,4,gold),
   rep(6,j=>ellipse(49,28,j*30,gold,1))+rep(12,k=>at(0,0,star(0,-43,5,ivory),k*30))+star(0,0,21,ivory),
   rep(4,k=>at(0,0,ring(0,-20,24,gold,1.4)+star(0,-34,7,ivory),k*90))+star(0,0,12,ivory),
   rep(5,k=>at(0,0,stroked('M0 -49 L28 -9 L0 8 L-28 -9Z',ivory,1.3),k*72))+star(0,0,17,gold),
   ring(-18,0,30,ivory,1.6)+ring(18,0,30,ivory,1.6)+star(0,0,15,gold)+star(-27,0,6,ivory)+star(27,0,6,ivory)
 ][i]
 let edge=rep(4,j=>at(j%2?164:23,j<2?21:221,star(0,0,6,gold)))
 return svg(184,242,'<defs>'+linear('cover'+i,[g,c,c,b],'.25','1.5')+'</defs>'+`<rect width="184" height="242" fill="url(#cover${i})"/><rect x="10" y="9" rx="6" width="164" height="224" fill="none" stroke="${gold}"/><rect x="15" y="14" rx="4" width="154" height="214" fill="none" stroke="${gold}" stroke-width=".55"/>`+dots(75,184,242,'#fffac37d',i+211)+edge+at(92,99,ring(0,0,68,gold,1)+ring(0,0,62,gold,.7,'none','stroke-dasharray="1 4"')+sign+star(0,-68,6,ivory)+star(0,68,6,ivory))+tag(92,201,['西方星盘','八字命盘','紫微斗数','MBTI','盖洛普优势','关系解读'][i],19,ivory,'letter-spacing="2" font-family="Songti SC,serif" font-weight="bold"'))
}
const linkArt=svg(520,246,at(260,123,rep(2,i=>at(i?86:-86,0,ring(0,0,105,'#b48f53',.9)+ring(0,0,98,'#b7985e',.7,'none','stroke-dasharray="1 3"')+rays(88,84,j=>j%11?88:96,'#cfac71',.9)+ellipse(144,55,i?23:-23,'#9575b5',.65)))+rosette(0,0,36,6,'#ab7e3a')+star(0,0,14,'#d99c4b'))+dots(123,520,246,'#c48c43',2))
const mailArt=svg(340,260,at(170,127,ring(0,0,98,'#d8a078',1)+rays(84,101,n=>n%7?103:111,'#ce8d6a')+ellipse(166,62,-24,'#ce8d6a',.9)+ellipse(157,65,21,'#c79d66',.9)+at(0,7,'<g style="filter:drop-shadow(1px 8px 6px #9c525032)">'+stroked('M-84 -18L0 -83L84 -18V73H-84Z','#c4775d',1,'','#f5a98d')+stroked('M-66 -49H66V51H-66Z','#d79868',1,'','#fffaf0')+rosette(0,-9,32,7,'#d1a05c')+stroked('M-84 -18L0 22L84 -18V73H-84Z','#d99371',1,'','#ffddc6')+stroked('M-84 73L0 10L84 73Z','#e5a180',1,'','#fff0db')+ring(0,16,19,'#f6c884',2,'#bd5a4c')+star(0,16,12,'#fff3b5')+'</g>',-10)+star(-88,-66,9,'#b55c4a')+star(108,19,10,'#be8031'))+dots(70,335,249,'#d09743',7))


const glyphs=Object.fromEntries('LogOut Mail Clock3 Menu Clock MapPin CalendarDays CircleUserRound BriefcaseBusiness Leaf Layers Library Send BookmarkCheck ListFilter Lightbulb NotebookPen Scale PlusCircle MessageCircle Waypoints ShieldCheck CalendarHeart ArrowRight ArrowUpRight ArrowUp ChevronDown ChevronRight ChevronLeft Check Search X Plus BookOpen BookMarked Users UserRound UserRoundPlus RefreshCw Sparkles Settings2 PanelsTopLeft ArrowLeftRight Columns2 Smartphone Monitor PanelLeft Close Orbit Compass Shapes Gem Sun Moon MessagesSquare Heart PenLine House Sunset Star BookOpenText ArrowDownRight MoveRight RotateCcw CornerDownLeft ArrowLeft History Bookmark Copy'.split(' ').filter(k=>L[k]).map(k=>[k,ico(k,20,1.7)]))
const media={linkArt,mailArt,views:tones.map((_,i)=>landscape(i)),books:tones.map((_,i)=>jacket(i)),deepCards:[0,1,2].map(dimensionalCard),deepDial:dimensionalDial(),pearls:skyJewels(),ico:glyphs,logo,dial:astrolabe(),cards:[0,1,2].map(botanical),jewels:[0,1,2,3,4].map(jewel),
gilt:svg(1360,840,dots(130,1360,840,'#c88d45',29)+[[432,172],[266,389],[1038,347],[1187,659],[420,679],[759,99],[906,248],[112,317],[748,652]].map(([x,y],i)=>star(x,y,i%3+4,'#c3954f')).join('')),
light:svg(1360,840,rep(5,k=>stroked(`M-100 ${345+k*32} Q340 ${704+k*25} 731 ${436+k*22} T1510 ${412+k*45}`,'#ffffff',k===0?1.9:.8,'opacity=".55"'))+dots(120,1360,840,'#ffffff',4)),
gem:[0,1,2].map(i=>svg(130,130,at(65,65,ring(0,0,60,'#c8a363',1)+rays(80,56,n=>n%5?54:49,'#b98e47')+ring(0,0,42,'#bb914a',1)+star(0,-60,6,'#ac8041')+star(0,60,6,'#ac8041')+rep(6,k=>ellipse(42,21,k*30,['#4b9481','#9581be','#c48274'][i],1.3))+star(0,0,18,['#4b9481','#9581be','#c48274'][i]))))}
module.exports = {media}
if (require.main === module) {
const out=`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" media="(max-width:730px), (max-width:960px) and (max-height:520px) and (pointer:coarse)" content="#faf6ed"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline';base-uri 'none'"><title>兔不乖 · 知间 ｜ 浮光胶囊 · 工作台预览</title><style>${src('style.css')+'\n'+src('depth.css')+'\n'+src('pages.css')+src('access.css')}</style></head><body><div id="app"></div><dialog></dialog><div id="note" role="status"></div><script>const media=${JSON.stringify(media)};\n${src('home.js')+src('content.js')+'\n'+src('access.js')+'\n'+src('pages.js')+'\n'+src('motion.js')+'\n'}</script></body></html>`
fs.writeFileSync(path.join(__dirname,'../index.html'),out)
}
