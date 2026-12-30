const btn=(a,b,cls='',label='')=>`<button type="button" data-a="${a}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${b}</button>`
const fig=(svg,id)=>svg.replaceAll('id="','id="'+id).replaceAll('url(#','url(#'+id)
const av=n=>`<i class="av n${n}">${safe(Array.from(names[n]).pop()||'')}</i>`
function board(t,guest=false){
 const deep=t==='light',e=false,tag=(v,n)=>fig(v,'a'+t+n+'-'),who=names[person]
 let mast=guest?gateHeader():btn('go:home',`<img src="${media.logo}" alt=""><b>兔不乖 · 知间<small>ZHIJIAN</small></b>`,'brand')+
 `<nav>${['工作台','人物档案','双人合盘','问知','知识卡'].map((v,i)=>btn('go:'+['home','people','pair','ask','library'][i],(e&&!i?I('House'):'')+v,((['people','pair','ask','library'].indexOf(scene)+1)===i)?'active':'')).join('')}</nav>`+
 `<div class="user">${btn('go:search',I('Search'),'round','搜索')+btn('pick:current',av(person)+'<span>'+safe(who)+'</span>'+I('ChevronDown'),'switch','切换人物')+exitControl()}</div>`
 const hero=guest?gateTitle():e?btn('pick:current',av(person)+`<b>${who}的星图</b>`+I('ChevronDown'),'name')+'<div>'+btn('go:people',I('ArrowLeftRight')+'切换人物','key')+btn('go:add',I('Plus')+'添加','key')+'</div>':btn('pick:current',av(person)+safe(who)+I('ChevronDown'),'pill')+'<b>今天想了解什么？</b>'+btn('go:people','人物档案'+I('ArrowUpRight'),'textlink')
 if(t==='head')return mast; let entries=verbs.map((v,i)=>{
 let desc=['看性格、优势和人生方向','看彼此的差异与相处方式','理清眼前的一件事'][i],a=(guest?'tour:':'go:')+['read','pair','ask'][i]
 return `<div class="entry tone${i}">${btn(a,tag((deep?media.deepCards:media.cards)[i],'c'+i),'card',v)}${btn(a,(e?'<i class="badge">'+tag(media.jewels[i],'j'+i)+'</i>':'')+`<b>${v}</b><small>${desc}</small><i class="arrow">${I('ArrowUpRight')}</i>`,'portal')}</div>`
 }).join('')
 const book=btn('chap:1',`<i class="progress">${I('BookOpen')}</i><span><small>继续阅读</small>情绪需求与安全感</span>${I('ChevronRight')}`,'resume')
 const rail=subjects.slice(0,5).map((v,i)=>btn('subject:'+i,'<i>'+I(marks[i])+'</i>'+v,'sub s'+i)).join('')
 return `<section class="space" data-version="${deep?'微立体':'原版'}"><div class="board gl ${deep?'depth':''} ${phone?'mobile':''}" data-theme="${t}"><div class="sky">${tag(media.gilt,'g')+(deep?tag(media.pearls,'p'):'')+(e?'':tag(media.light,'l'))}</div><header>${mast}</header><div class="hero">${hero}</div><div class="dial">${tag(deep?media.deepDial:media.dial,'d')}</div>${entries}${guest?loginDock():`<div class="dock"><div class="rail">${rail}</div>${book}</div>`}<div class="layer"></div></div></section>`
}
