
let check=0,person=0,other=1,scene='home',phone=false,shot=false,chapter=0,role=0,topic=0,subject=0,filter=0,view=0,panel=0,linked=false,draft='',pickMode='',editing=-1,qs='',onlySaved=false,historyQ=[],starred=new Set(),timer
const dialog=$('dialog'),path=()=>location.hash.slice(1),M=i=>safe(names[i]),B=btn
const chip=(action,icon,label,cls='')=>B(action,I(icon)+label,'chip '+cls)
const primary=(action,label,icon='ArrowRight')=>B(action,label+I(icon),'prim')
const symbol=(n,k)=>`<i class="sym">${I(k)}</i>`
const card=(n,id)=>`<div class="miniCard">${fig(media.deepCards[n],id)}</div>`
const tabs=(items,active,key,cls='')=>`<div class="tabs ${cls}">${items.map((v,i)=>B(key+':'+i,v,i===active?'on':'')).join('')}</div>`
const tag=(v,k='Sparkles')=>`<div class="eyebrow">${I(k)}${v}</div>`
const lookup=(hint,value='')=>`<label class="lookup">${I('Search')}<input type="search" placeholder="${hint}" value="${safe(value)}" aria-label="${hint}"></label>`
const choose=(n,k)=>B('pick:'+k,av(n)+M(n)+I('ChevronDown'),'choose')
const profileGroups=['全部','自己','伴侣','朋友','同事','家人','其他']
const topLine=(name,more='')=>`<div class="line"><h1>${name}</h1>${more}</div>`
function people(){
 return topLine('人物档案 <sup>'+profiles.length+'</sup>',primary('edit:new','添加人物','Plus'))+
 `<div class="filters">${tabs(profileGroups,filter,'filter')}${lookup('搜索昵称或出生地',qs)}</div><div class="profilegrid">${profiles.map(([n,s,d,t,loc,group,mbti],i)=>`<section class="profile glass" data-match="${safe(n+loc)}" data-group="${group}">
 <div class="mountain">${fig(media.views[i%6],'v'+i)}</div>
 <div class="profileTop">${av(i)}${i===person?'<span>'+I('Check')+'当前人物</span>':B('use:'+i,'切换为当前','switchto')}</div>
 <div class="profileBody"><div class="flex"><h2>${M(i)}</h2><em>${group}</em>${B('edit:'+i,I('PenLine'),'edit','编辑'+M(i))}</div>
 <div class="bio">${I('CalendarDays')}${d.replaceAll('-',' / ')}　${t||'时间未知'}</div>
 <div class="bio">${I('MapPin')}${safe(loc)}　·　${s}${mbti?'　·　'+mbti:''}</div></div><div class="profileBottom">${B('read:'+i,I('BookOpenText')+'个人解析')+B('pair:'+i,I('Users')+'双人合盘')}</div></section>`).join('')}</div><p class="nohits" hidden>没有匹配的人物，试试其他分组或昵称。</p>`
}
function personal(){
 const [name,headline,short,why,desc,act,advice]=topics[chapter]
 const a=profiles[person]
 return `<div class="reporttop"><div>${tag('个人解析　/　'+name,'Sun')}<h1>${M(person)}的个人报告</h1>
 <div class="meta">${a[2].replaceAll('-',' / ')}　${a[3]||'时间未知'}　·　${safe(a[4])}　·　${a[6]||'MBTI 未填'}</div></div>
 <div class="chart">${media.deepDial}${card(0,'sun')}</div></div>
 <div class="flex between">${tabs(topics.map((v,i)=>i?v[0]:'总览'),chapter,'chap','chapters')}${B('go:cross',I('Waypoints')+'交叉验证'+I('ChevronRight'),'crosslink')}</div>
 <div class="reading"><article class="glass prose">${tag('核心解读 · 固定示例','Sparkles')}<h2>${headline}</h2><p class="lead">${short}</p><hr>
 <h3>${why}</h3><p>${desc}</p><div class="idea"><h4>${I('Lightbulb')}${act}</h4><p>${advice}</p></div>
 <div class="flex between">${B('feedback',I('MessageCircle')+'反馈解读','txt')+B(chapter===6?'go:cross':'chap:'+(chapter+1),(chapter===6?'交叉验证':topics[chapter+1][0])+I('ArrowRight'),'txt')}</div></article>
 <div class="glass sources"><h3>分项解读</h3>${subjects.slice(0,5).map((v,i)=>B('source:'+i,symbol(i,marks[i])+'<span>'+v+'<small>'+['太阳、月亮与上升','四柱与日主',a[3]?'命宫与迁移宫':'待补出生时间',a[6]||'待补充','待导入测评'][i]+'</small></span>'+I('ChevronRight'),'source s'+i)).join('')}${chip('pick:current','ArrowLeftRight','切换人物')}</div></div>`
}
function cross(){
 const [,hypothesis,test,rows]=checks[check]
 return B('go:read',I('ArrowLeft')+'返回个人报告','txt')+`<div class="checkhero">${tag(M(person)+' · 交叉验证示例','Waypoints')}<h1>${hypothesis}</h1><p>这是一个可以观察的假设。不同体系出现相似说法，也不能确认它真的适合你。</p></div>${tabs(checks.map(row=>row[0]),check,'check')}
 <div class="reading"><div class="glass evidence">${rows.map(([s,h,t,status],i)=>`<div class="evidenceRow s${i}">${symbol(i,['Orbit','Shapes','Gem','Compass'][i])}<div><div class="flex between"><h3>${h}</h3><em>${status}</em></div><p>${t}</p></div></div>`).join('')}</div>
 <div class="glass sidecheck">${fig(media.gem[0],'ev')}<h3>拿真实经历来核对</h3><p>${test}</p>${primary('feedback','记录我的反馈')}</div></div>`
}
function pair(){
 const [kind,ico,h,focus,left,right,idea,action]=relations[role]
 let title=['相处解析','星盘合盘','八字对照','紫微对照','行动建议']
 const missing=!profiles[person][3]||!profiles[other][3]
 let extra=[
 '', ['金星与月亮，表达喜欢和感到安心','在占星的象征语言中，金星常用来讨论喜好，月亮常用来讨论安全感。可以分别写下“我会怎么表达关心”和“我希望别人怎么回应”，再对照两个答案。',missing?'有人出生时间未知，月亮位置可能变化。这里不判断上升、宫位或精确相位。':'正式解读需要两人的实际星体位置与相位。这张示例只展示阅读方法。'],
 ['看日柱，也要保留时辰的空白','八字传统常以日干讨论自身，以日支讨论亲密关系。即使出现所谓的合或冲，也不能单凭一个字判断两个人能否长久。',missing?'当前资料缺少时辰，时柱留空。':'这页未运行实际排盘。传统术语仅作文化参考。'],
 ['先确认时辰，再看宫位',missing?'缺少准确的出生时间时，不能确定命宫和相关宫位，本页暂不生成双人宫位结论。':'紫微斗数的宫位需要按出生时辰排定。可以用作讨论角色期待的线索，无法代替对方亲口描述。','想了解彼此的分工，先各写一份期待清单，再交换核对。'],
 [idea,action,'下次遇到同类情况时，留意这次做法有没有减少反复解释，事后再问对方感觉如何。']
 ][view]
 return `<div class="pairhead"><div class="line"><h1>双人合盘</h1>${chip('flip','ArrowLeftRight','交换视角')}</div>
 <div class="twins"><div>${choose(person,'current')}<small>我的视角</small></div><div class="orbitlink">${media.linkArt}${card(0,'green')+card(1,'lilac')}</div><div>${choose(other,'other')}<small>${role===3||role===4||role>4?'我的'+kind:'合盘对象'}</small></div></div>
 ${tabs(relations.map(v=>I(v[1])+v[0]),role,'role','roles')}</div>
 <div class="pairreport glass"><div class="pairtabs">${tabs(title,view,'view')}</div>
 ${view?`<article class="paircopy">${tag(kind+' · '+title[view],ico)}<h2>${extra[0]}</h2><p>${extra[1]}</p><div class="idea">${extra[2]}</div></article>`:`<article class="paircopy">${tag(kind+' · '+focus+' · 示例',ico)}<h2>${h}</h2><div class="voices">${[person,other].map((n,i)=>`<div class="voice">${av(n)}<div><strong>${M(n)}可能在想</strong><p>${i?right:left}</p></div></div>`).join('')}</div><div class="idea"><h4>${I('Lightbulb')}${idea}</h4><p>${action}</p></div><small>以上是供双方核对的情境示例。对方的真实想法需要向本人确认。</small></article>`}</div>`
}
function ask(){
 return `<div class="askpage"><div class="askintro">${media.mailArt}<h1>有件事，想听听另一种看法</h1><p>写下发生了什么，或你最拿不准的那一步。</p></div>
 <div class="glass compose">${tabs(prompts.map(v=>v[0]),topic,'topic')}<textarea aria-label="你的问题" maxlength="500" placeholder="最近让我挂心的是…" id="question">${safe(draft)}</textarea>
 <div class="flex between"><div class="flex askfor">${choose(person,'current')+B(linked?'unlink':'pick:link',linked?M(other)+I('X'):I('Plus')+'关联人物','attach')}</div><span id="count">${draft.length} / 500</span></div><div class="sendrow">${chip('history','History','提问记录')+primary('answer','查看拆解示例','ArrowUp')}</div></div>
 <div class="suggest"><h3>从一个具体问题开始</h3>${[0,1,2].map(k=>{let j=(k+topic)%4;return B('fill:'+j,I('Sparkles')+'<span>'+prompts[j][1]+'</span>'+I('ArrowUpRight'))}).join('')}</div></div>`
}
function reply(){
 let item=prompts[topic],isExample=draft===item[1]
 return `<div class="askpage answer">${B('go:ask',I('ArrowLeft')+'修改提问','txt')}<article class="glass prose">${tag(item[0]+' · 问知示例','MessageCircle')}<h2>${safe(draft)}</h2>
 <div class="flex">${av(person)+M(person)+(linked?' × '+av(other)+M(other):'')}</div><hr>
 <h3>${isExample?item[2]:'先还原一个场景'}</h3><p>${isExample?item[3]:'先把你确定发生的事情写下来，再把担心的结果单独列出来。哪些可以通过直接询问确认，哪些需要自己做选择？'}</p>
 <div class="idea"><h4>${I('Lightbulb')}${isExample?'下一步':'同话题的示范说法'}</h4><p>${isExample?'挑一个压力较小的时刻试一试。留意对方实际说了什么，再决定下一步。':item[3]}</p></div>
 <small>离线原型只展示示例内容，没有调用 AI。</small></article></div>`
}
function library(){
 return topLine('知识卡',chip('saved',onlySaved?'BookmarkCheck':'Bookmark',onlySaved?'查看全部':'我的收藏 '+starred.size))+
 `<div class="shelfTools">${lookup('搜索体系或关键词',qs)}</div><div class="books">${subjects.map((n,i)=>`<section data-match="${n+bases[i].join('')}" class="bookunit" data-id="${i}">${B('subject:'+i,`<div class="jacket">${media.books[i]}</div><span>${bases[i][0]}</span>`,'openbook')+B('save:'+i,I(starred.has(i)?'BookmarkCheck':'Bookmark'),'save '+(starred.has(i)?'marked':''),'收藏'+n)}</section>`).join('')}</div><p hidden class="nohits">没有找到知识卡，试试其他关键词或切换到全部。</p>`
}
function entry(){
 const [h,d,p]=bases[subject]
 return `<div class="entrypage">${B(panel?'go:read':'go:library',I('ArrowLeft')+(panel?'个人报告':'知识卡'),'txt')}<div class="entrygrid"><div class="jacket">${media.books[subject]}</div><article class="glass prose">${tag(subjects[subject]+' · 阅读示例',marks[subject])}<h2>${h}</h2><p>${d}</p><div class="idea"><h4>${I('Lightbulb')}放到生活里</h4><p>${p}</p></div><div class="flex between">${chip('save:'+subject,'Bookmark',starred.has(subject)?'已收藏':'收藏')+B('subject:'+((subject+1)%6),'下一篇'+I('ArrowRight'),'txt')}</div></article></div></div>`
}


const pages={people,read:personal,cross,pair,ask,reply,library,entry}
const labels={login:'邮箱登录',code:'邮箱验证码',profile:'个人信息',more:'补充资料',home:'工作台',people:'人物档案',read:'个人解析',cross:'交叉验证',pair:'双人合盘',ask:'问知',reply:'问题拆解',library:'知识卡',entry:'知识卡'}
function fit(){
 const space=$('.space')
 if(!space)return
 const w=phone?390:1360,h=phone?844:840,s=phone?document.documentElement.clientWidth/w:Math.min(document.documentElement.clientWidth/w,Math.max(.79,innerHeight/h))
 space.style.width=w*s+'px';space.style.height=h*s+'px';space.firstChild.style.transform='scale('+s+')'
}
function render(reset=false){
 phone=innerWidth<=730;scene=path() in labels&&Object.hasOwn(labels,path())?path():'home'
 clearInterval(clockId)
 if(!signed)scene=scene==='code'&&challenge?'code':'login'
 else if(first)scene=scene==='more'?'more':'profile'
 else if(scene==='login'||scene==='code'||((scene==='profile'||scene==='more')&&!formState))scene='home'
 if(scene==='more'&&!formState?.valid)scene='profile'
 if(routes.includes(scene))return showAccess()
 if(scene==='reply'&&!draft)scene='ask'
 const id=['pair'].includes(scene)?1:['reply','ask'].includes(scene)?2:0
 const head=board('head')
 const content=scene==='home'?`<main class="homewrap">${board('light')}</main>`:`<main class="inner inner-${scene}">${pages[scene]()}</main>`
 $('#app').innerHTML=`<div class="board gl depth site tone${id} page-${scene}"><div class="skies">${media.gilt+media.light}</div><header>${head}</header>${content}<footer class="foot">兔不乖 · 知间　 /　 交互预览　 ·　 虚构资料，未接入真实排盘与同步</footer></div>`
 document.title='知间 · '+labels[scene]+' ｜ 浮光胶囊'
 if(scene==='home'){
 const header=$(phone?'.homewrap header':'.site>header');header.remove()
}
const index={home:0,read:1,cross:1,people:1,pair:2,ask:3,reply:3,library:4,entry:4}[scene]
 document.querySelectorAll('.site>header nav button').forEach((el,i)=>el.classList.toggle('active',i===index))
 if(reset)scrollTo(0,0)
 if(scene==='home')fit()
 if(scene==='people'||scene==='library')filterPage()
 for(const active of document.querySelectorAll('.tabs .on'))active.parentElement.scrollLeft=active.offsetLeft-32
}
function go(dest){
 if(dialog.open)dialog.close()
 if(dest==='cross')check=chapter===1?1:chapter===2?2:0
 qs=''
 if(path()===dest)render(true);else location.hash=dest
}
function filterPage(){
 let total=0
 document.querySelectorAll('.inner [data-match]').forEach(el=>{
 el.hidden=!(el.dataset.match.toLowerCase().includes(qs.toLowerCase())&&(scene==='people'?!filter||el.dataset.group===profileGroups[filter]:!onlySaved||starred.has(+el.dataset.id)))
 if(!el.hidden)total++
 })
 if($('.nohits'))$('.nohits').hidden=total>0
}
function flash(s){clearTimeout(timer);$('#note').textContent=s;timer=setTimeout(()=>$('#note').textContent='',2400)}
function modal(title,body){
 dialog.innerHTML=`<div class="line"><h2>${title}</h2>${B('close',I('X'),'round','关闭')}</div>${body}`
 if(!dialog.open)dialog.showModal()
}
function pick(k){
 pickMode=k;let all=k==='search'
 modal(all?'搜索人物与知识卡':k==='current'?'切换人物':k==='other'?'更换合盘对象':'关联人物',lookup(all?'搜索人物或知识卡':'搜索昵称')+
 '<div class="picker">'+names.map((n,i)=>k!=='current'&&!all&&i===person?'':B('select:'+i,av(i)+M(i)+'<small>'+profiles[i][5]+'</small>'+I((k==='current'?person:other)===i?'Check':'ChevronRight'),'pickrow')).join('')+(all?subjects.map((n,i)=>B('subject:'+i,I(marks[i])+n+'<small>'+bases[i][0]+'</small>'+I('ChevronRight'),'pickrow')).join(''):'')+'<p hidden class="none">没有匹配结果</p></div>'+chip('edit:new','Plus','添加人物'))
}
function edit(k){
 if(dialog.open)dialog.close()
 beginForm(k==='new'?-1:+k)
}
function setPerson(n){
 if(n===other)other=person
 person=n
}
function action(x){
 let [a,k]=x.split(':'),i=+k
 if(accessAction(a,k))return
 if(a==='close')return dialog.close()
 if(a==='go'){
 if(k==='search')return pick('search')
 if(k==='read')chapter=0
 if(k==='pair')view=0
 if(k==='people')filter=0
 if(k==='library')onlySaved=false
 return go(k)
 }
 if(a==='pick')return pick(k)
 if(a==='edit')return edit(k)
 if(a==='select'){
 dialog.close()
 if(pickMode==='search'){setPerson(i);chapter=0;return go('read')}
 if(pickMode==='current')setPerson(i);else other=i
 if(pickMode==='link')linked=true
 }else if(a==='use')setPerson(i)
 else if(a==='filter')filter=i
 else if(a==='check')check=i
 else if(a==='read'){chapter=0;setPerson(i);return go('read')}
 else if(a==='pair'){if(i!==person)other=i;view=0;role=({伴侣:0,同事:2,朋友:1,家人:4}[profiles[other][5]]??0);return go('pair')}
 else if(a==='role'){role=i;view=0}
 else if(a==='flip'){setPerson(other);role=({3:5,4:6,5:3,6:4}[role]??role)}
 else if(a==='view')view=i
 else if(a==='source'||a==='subject'){subject=i;panel=a==='source';return go('entry')}
 else if(a==='chap'){chapter=i;return go('read')}
 else if(a==='topic'){topic=i;if(prompts.some(p=>p[1]===draft))draft=prompts[i][1]}
 else if(a==='fill'){draft=prompts[i][1];topic=i;render();return $('#question').focus()}
 else if(a==='unlink')linked=false
 else if(a==='answer'){
 if(!draft.trim()){flash('先写下一个问题，或选下方的示例');return $('#question').focus()}
 historyQ.unshift({draft,topic,person,other,linked});return go('reply')
 }else if(a==='history')return modal('本次提问记录',historyQ.length?historyQ.map(({draft},j)=>B('past:'+j,safe(draft),'past')).join(''):'<p>这次还没有提问。</p>')
 else if(a==='past'){({draft,topic,person,other,linked}=historyQ[i]);return go('reply')}
 else if(a==='save'){if(starred.has(i))starred.delete(i);else starred.add(i)}
 else if(a==='saved')onlySaved=!onlySaved
 else if(a==='feedback')return modal('记录反馈',`<label>这段解读和你的经历有哪些不同？<textarea id="feedback" maxlength="500" placeholder="写下你的观察">${safe(profiles[person][7]||'')}</textarea></label>`+primary('record','暂存反馈'))
 else if(a==='record'){profiles[person][7]=$('#feedback').value;dialog.close();return}
 render()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(el)return action(el.dataset.a)
 if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dialog.close()}
})
document.addEventListener('input',e=>{
 const x=e.target
 if(x.id==='question'){draft=x.value;$('#count').textContent=draft.length+' / 500'}
 if(x.type==='search'){
 if(x.closest('dialog')){let hits=0;document.querySelectorAll('.pickrow').forEach(el=>{el.hidden=!el.textContent.toLowerCase().includes(x.value.toLowerCase());if(!el.hidden)hits++});$('.none').hidden=hits>0}
 else {qs=x.value.trim();filterPage()}
 }
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 if(['intake','auth'].includes(e.target.id))submitAccess(e.target)
})
onhashchange=()=>{if(dialog.open)dialog.close();render(true)}
onresize=()=>{if(['home','login','code'].includes(scene)){if(phone!==(innerWidth<=730))render();else fit()}}
render()
