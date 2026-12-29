// Original inline illustrations. No remote images or fonts.
const paths={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 user:'M20 21v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',
 folder:'M3 19V6a2 2 0 0 1 2-2h5l2 3h7q2 0 2 2v2M3 20h16l3-9H6z',
 lock:'M7 10V7a5 5 0 1 1 10 0v3M5 10h14q1 0 1 1v9q0 1-1 1H5q-1 0-1-1v-9q0-1 1-1ZM12 14v3',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',diag:'M5 19 19 5M6 5h13v13',
 work:'M3 7h18v13H3zM9 7V4h6v3M3 12q9 4 18 0M12 12v4',
 love:'M12 21 3.7 12.5C-2 6 6 0 12 6.4 18 0 26 6 20.3 12.5Z',
 spark:'M10 3C9 11 8 12 2 13c6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-10ZM19 1v7M15.5 4.5h7',
 msg:'M6 18 3 21V7Q3 4 6 4h12q3 0 3 3v8q0 3-3 3H6ZM8 10h8M8 14h5',
 compass:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M16 8l-2 6-6 2 2-6z',
 file:'M6 3h8l5 5v13H5V3zM14 3v6h5M8 13h7m-7 4h5',
 save:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
 plus:'M12 4v16M4 12h16',check:'M4 12l5 5L20 6',close:'M6 6l12 12M6 18 18 6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 guide:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M9 9a3 3 0 1 1 4.4 2.6q-1.4.8-1.4 2.4M12 17v.2',
 moon:'M20.5 15A9.2 9.2 0 0 1 9 3.3a9.1 9.1 0 1 0 11.5 11.7Z',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2',
 rotate:'M3 12a9 9 0 1 1 2 6M3 5v7h7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
}
function icon(k,n=18){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
function gem(x,y,r,col){return '<path transform="translate('+x+' '+y+') scale('+r/10+')" fill="'+col+'" d="M0-12Q1-1 9 0 1 1 0 12-1 1-9 0-1-1 0-12"/>'}
const logo='<svg viewBox="0 0 46 46" width="39" height="39" aria-hidden="true"><path d="M23 2C21 14 16 20 1 23c14 3 20 8 22 21 3-14 9-19 22-21C31 21 25 14 23 2Z" fill="#6551ba"/><path d="M6 8Q22 3 37 24T12 34Q-2 23 6 8Z" fill="none" stroke="#6551ba" stroke-width="1.4" transform="rotate(-10 22 22)"/>'+gem(34,8,5,'#db8a51')+'<circle cx="23" cy="23" r="3.7" fill="white"/></svg>'
function art(person,suffix){
 let a=(person?'a':'b')+suffix,ref=k=>'url(#'+a+k+')'
 let seed=person?391:929
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const grad=(k,cs,x=0)=>'<linearGradient id="'+a+k+'" x2="'+x+'" y2="1">'+cs.map((v,i)=>'<stop offset="'+i/(cs.length-1)+'" stop-color="'+v+'"/>').join('')+'</linearGradient>'
 const dots=(n,c)=>many(n,()=>'<circle cx="'+(rand()*330).toFixed(1)+'" cy="'+(rand()*265).toFixed(1)+'" r="'+(.3+rand()*.93).toFixed(2)+'" opacity="'+(.25+rand()*.67).toFixed(2)+'" fill="'+c+'"/>')
 const path=(d,c,opacity=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+opacity+'"/>'
 const arc=(d,c,w=1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
 const head='M36 288C46 249 119 235 121 200 124 167 79 158 84 99 88 45 135 18 186 31 224 40 237 67 237 92 237 102 232 103 238 114L251 135Q254 140 241 142L237 143Q235 146 238 151 240 155 233 158 239 162 232 166 230 169 231 177 232 191 214 190L190 187C176 216 194 240 253 265L269 287Z'
 const gate='M97 222V116a78 78 0 0 1 156 0v106Z'
 const trees=(x,y,h,col)=>'<g transform="translate('+x+' '+y+') scale('+h/60+')" fill="'+col+'"><path d="M-1 0v-8h-9l5-6-7 2 7-9-5 2 7-12-5 2 5-11-3 2 5-11-2 2 3-13 3 13-2-2 5 11-3-2 5 11-5-2 7 12-5-2 7 9-7-2 5 6H1V0Z"/></g>'
 let v='<svg class="art" preserveAspectRatio="xMidYMax meet" viewBox="0 0 330 270" aria-hidden="true"><defs>'+grad('sky',person?['#383078','#685ec2','#b2b2ef','#f8c4dd']:['#e36947','#ffab65','#ffe2a1','#fff9d8'])+grad('land',person?['#7162b1','#372868']:['#f7a877','#b94d36'])+grad('shade',person?['#bbb5f0','#978edc']:['#ffe1b2','#f8b58a'],.6)+'<clipPath id="'+a+'clip">'+path(person?head:gate,'white')+'</clipPath></defs>'
 const line=person?'#9184cf':'#d28145'
 v+='<g opacity=".64">'+dots(43,line)+many(2,i=>'<circle cx="173" cy="137" r="'+(116+11*i)+'" stroke="'+line+'" stroke-width=".65" fill="none" '+(i?'stroke-dasharray="1 5"':'')+'/>')+'</g>'
 if(person){
 v+='<g transform="translate(-26 3)">'+path(head,ref('shade'),.63)+'</g>'+path(head,ref('sky'))+'<g clip-path="'+ref('clip')+'">'+dots(160,'white')
 v+='<path fill="#fff1cf" d="M178 57A33 33 0 1 0 204 104 38 38 0 0 1 178 57"/>'
 v+=arc('M108 101 139 119 159 111 188 141 212 126','#fce0b7',.75)+[[108,101],[139,119],[159,111],[188,141],[212,126]].map(([x,y])=>gem(x,y,4,'#fff2d2')).join('')
 v+=path('M0 220 78 145 117 174 150 151 162 157 192 136 235 158 330 127V290H0Z','#a899dc')+path('M70 173 127 198 161 171 170 173 216 153 279 184V283H0Z','#8173bf')+path('M50 215Q90 170 163 207T280 179V285H0Z',ref('land'))
 v+=many(41,i=>trees(i*5+60,200+14*Math.sin(i/6),rand()*38+14,'#534788'))+path('M33 250Q62 150 174 201T273 196V290H30Z','#524589')
 v+=many(22,i=>arc('M28 '+(258+i*4)+'Q68 '+(164+i*4)+' 164 '+(200+i*4)+'T300 '+(194+i*3),i%4?'#9281c9':'#d1b3e8',.65))
 v+='</g><ellipse cx="169" cy="140" rx="154" ry="41" fill="none" stroke="#f6d79c" stroke-width="1.2" transform="rotate(-22 169 140)"/>'
 v+=gem(278,68,12,'#8068c4')+gem(90,72,6,'#fff3d5')+gem(68,144,8,'#7563b2')+gem(163,134,7,'white')+'<circle cx="280" cy="132" r="5" fill="#f0af6e"/>'
 }else{
 v+=many(3,i=>arc('M'+(77+i*7)+' 208V116a'+(98-i*7)+' '+(98-i*7)+' 0 0 1 '+(196-i*14)+' 0v92','#d89056',i===2?1.5:.65))
 v+=path(gate,ref('sky'))+'<g clip-path="'+ref('clip')+'">'+dots(100,'white')
 v+=many(42,i=>'<path transform="rotate('+i*360/42+' 175 137)" d="M175 100V31" stroke="#fff4ce" stroke-width=".62" opacity=".55"/>')+'<circle cx="175" cy="137" r="35" fill="#fff7d9"/>'
 v+=path('M70 146 124 116 168 149 202 131 208 134 238 115 300 147V250H0Z','#ee955f')+path('M80 136 132 152 161 146 242 170 302 200V246H65Z','#d87046')+path('M70 183 116 168 173 159 221 137 263 143V256H71Z','#bd5542')+path('M95 162Q170 184 255 165V240H88Z','#ffcc90')
 v+=many(20,i=>arc('M'+(129+rand()*41)+' '+(173+i*1.8)+'h'+(7+rand()*73),'#ffefd1',.8))+'</g>'
 v+=path('M0 275Q55 224 106 183T221 207L330 162V276H0Z','#eeac78')+path('M0 272Q64 175 161 205T330 165V280H0Z',ref('land'))
 v+=many(24,i=>trees(215+5*i,209-18*Math.sin(i/10),18+rand()*48,'#b6513c'))+path('M143 266Q229 194 334 178V280H105Z','#b6513c')
 v+=many(15,i=>arc('M116 '+(280+i*5)+'Q229 '+(191+i*4)+' 340 '+(181+i*4),'#dc7652',.8))
 v+=path('M170 183C231 199 97 191 173 217S214 257 201 273H94Q217 245 146 219T170 183Z','#ffdeb0')
 v+=path('M171 199l1-9-3 4 2-15q4-4 8 0l2 15-3-4 1 9h-2l-2-8-2 8Z','#713239')+'<circle cx="175" cy="175" r="3" fill="#713239"/>'
 v+=gem(177,75,14,'#fff1bd')+gem(283,78,10,'#da8244')+gem(57,125,8,'#d68247')+arc('M119 99q8-1 12 6 1-8 10-10M135 89q5 0 7 4 1-5 8-6','#9e4631',1.5)
 }
 return v+'</svg>'
}
module.exports={icon,logo,art}
