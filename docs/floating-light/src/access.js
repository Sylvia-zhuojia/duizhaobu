
const examplesAtStart=profiles.map(p=>p.slice())
const demoAddress='hello@example.com'
let signed=false,first=false,email=demoAddress,challenge='',expires=0,retry=0,clockId,formState=null
const routes=['login','code','profile','more']
function exitControl(){return B('logout',I('LogOut')+'<span>退出</span>','signout','退出登录')}
function clearPreview(){
 clearInterval(clockId);clearTimeout(timer);$('#note').textContent=''
 dialog.close();dialog.innerHTML=''
 profiles.splice(0,profiles.length,...examplesAtStart.map(p=>p.slice()))
 names.splice(0,names.length,...profiles.map(p=>p[0]))
 person=chapter=role=topic=subject=filter=view=panel=check=0;other=1
 linked=onlySaved=signed=first=false
 draft=qs=pickMode=challenge='';email=demoAddress;editing=-1;formState=null
 historyQ=[];starred.clear();expires=retry=0
 replaceScene('login')
}
function replaceScene(dest){
 if(path()!==dest)location.replace('#'+dest)
 else render(true)
}
function beginForm(index,initial=false){
 editing=index; first=initial
 const [name,sex,date,time,city,group,mbti,feedback,now,talents]=!first&&profiles[index]||['','','','','',initial?'自己':'其他','','','','']
 formState={name,sex,date,time,city,group,mbti,now:now||'',talents:talents||'',unknown:!!date&&!time}
 go('profile')
}
function launchDemo(){signed=true;first=false;challenge='';email=demoAddress;clearInterval(clockId);replaceScene('home')}
function getCode(){
 challenge=String(Math.floor(100000+Math.random()*900000))
 expires=Date.now()+600000;retry=Date.now()+30000;go('code')
}
function tick(){
 const b=$('[data-a="resend"]');if(!b)return
 const left=Math.max(0,Math.ceil((retry-Date.now())/1000))
 b.disabled=left>0;b.textContent=left?left+' 秒后重新获取':'重新获取验证码'
}
function authArt(){
 return `<div class="starpiece" aria-hidden="true"><div class="authdial">${fig(media.deepDial,"large")}</div>${[0,1,2].map((n)=>card(n,'login'+n)).join('')}</div>`
}
function wordmark(){
 return `<div class="brand"><img src="${media.logo}" alt="兔不乖弯月兔标志"><b>兔不乖 · 知间<small>ZHIJIAN</small></b></div>`
}
function gateHeader(){
 const active=scene==='code'?1:scene==='profile'?2:scene==='more'?3:0
 const steps=first||!signed?['邮箱登录','验证码','基本资料','补充资料']:['基本资料','补充资料']
 const n=steps.length===4?active:active-2
 return wordmark()+`<nav class="progressNav" aria-label="当前步骤">${steps.map((label,i)=>`<span class="${i===n?'active':i<n?'paststep':''}" ${i===n?'aria-current="step"':''}>${I(i<n?'Check':(['Mail','ShieldCheck','UserRound','Sparkles'][i+active-n]))}${label}</span>`).join('')}</nav>`+
 (signed?exitControl():B('demo','浏览示例'+I('ArrowUpRight'),'sampleLink'))
}
function gateTitle(){
 return `<h1>${scene==='code'?'验证你的邮箱':'欢迎来到知间'}</h1><p>${scene==='code'?safe(email):'用邮箱登录，建立你的个人档案。'}</p>`
}
function loginDock(){
 const verify=scene==='code'
 return `<form id="auth" class="dock loginDock ${verify?'keyin':''}" autocomplete="off">
 ${verify?`<div class="demoOTP"><i class="sym">${I('Mail')}</i><span>演示码 <strong>${challenge}</strong></span>${B('autoCode','一键填入','inline')}</div>
 <label class="pin"><input name="pin" type="text" aria-label="六位数字验证码" inputmode="numeric" maxlength="6" autocomplete="off" pattern="[0-9]{6}" required><span aria-hidden="true">${'<i></i>'.repeat(6)}</span></label>`:`<label class="emailBox"><i class="sym">${I('Mail')}</i><b>邮箱登录</b><input name="email" aria-label="邮箱地址" value="${safe(email)}" type="email" placeholder="hello@example.com" maxlength="100" required autocomplete="off"></label>`}
 ${gateButton(verify?'验证并登录':'获取验证码')}
 <div class="gateHint">${verify?B('backEmail','更换邮箱','inline')+'<span>离线演示 · 未发送邮件</span>'+B('resend','重新获取验证码','inline'):I('ShieldCheck')+'离线演示，请使用示例邮箱，不会发送邮件。'}</div><div role="alert" class="issue"></div>
 </form>`
}
function gateButton(text){
 return `<button class="portal gateButton" type="submit"><b>${text}</b><i class="arrow">${I('ArrowUpRight')}</i></button>`
}
function previewCard(s){
 return `<div class="identity">
 <div class="glass passport">
 <div class="identityArt">${authArt()}</div>
 <div class="stamp">${fig(media.gem[0],'passportstar')}</div>
 <div class="av profileAv"></div><h2 id="liveName"></h2><small id="liveMeta"></small>
 <div id="summary"><div>${I('CalendarDays')}<span id="liveDate"></span></div><div>${I('Clock3')}<span id="liveTime"></span></div><div>${I('MapPin')}<span id="liveCity"></span></div></div>
 </div>
 <small class="previewNote">${I('ShieldCheck')}仅作演示，刷新或退出后清除资料。</small>
 </div>`
}
function liveSummary(){
 const s=formState
 if(!s||!$('#liveName'))return
 $('.profileAv').textContent=Array.from(s.name.trim()).pop()||'✧'
 $('#liveName').textContent=s.name.trim()||'人物预览'
 $('#liveMeta').textContent=[s.group,s.sex,s.mbti].filter(Boolean).join('　·　')
 $('#liveDate').textContent=s.date?s.date.replaceAll('-',' / '):'待填写生日'
 $('#liveTime').textContent=s.unknown?'出生时间未知':s.time||'待填写出生时间'
 $('#liveCity').textContent=s.city.trim()||'待填写出生地'
}
const selections=(values,v,empty='')=>(empty?['',...values]:values).map(x=>`<option value="${x}" ${x===v?'selected':''}>${x||empty}</option>`).join('')
const MBTI=['INTJ','INTP','ENTJ','ENTP','INFJ','INFP','ENFJ','ENFP','ISTJ','ISFJ','ESTJ','ESFJ','ISTP','ISFP','ESTP','ESFP']
function basicFields(s){
 const now=new Date(),today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 return `<div class="fieldgrid">
 <label class="inputLabel">昵称<input name="name" maxlength="6" placeholder="怎么称呼你" value="${safe(s.name)}" required></label>
 <label class="inputLabel">分组<select name="group" ${first?'disabled':''}>${selections(profileGroups.slice(1),s.group)}</select></label>
 <fieldset class="sexline wide"><legend>性别 <small>必选</small></legend><div>${['女','男','其他'].map(k=>`<label><input type="radio" name="sex" value="${k}" ${s.sex===k?'checked':''} required><span>${k}${I('Check')}</span></label>`).join('')}</div></fieldset>
 <label class="inputLabel">出生日期 <small>公历</small><input name="date" type="date" min="0001-01-01" max="${today}" value="${s.date}" required></label>
 <div class="inputLabel"><div class="clocklabel"><label for="birthtime">出生时间</label><label class="unknown"><input name="unknown" type="checkbox" ${s.unknown?'checked':''}>时间未知</label></div><input id="birthtime" name="time" type="time" value="${s.unknown?'':s.time}" ${s.unknown?'disabled':'required'}></div>
 <label class="inputLabel wide">出生地<span class="boxinput">${I('MapPin')}<input name="city" maxlength="30" placeholder="省份与城市，如江苏苏州" value="${safe(s.city)}" required></span></label></div>`
}
function moreFields(s){
 return `<div class="morefields">
 <label class="inputLabel">当前常住地<span class="boxinput">${I('MapPin')}<input name="now" maxlength="40" value="${safe(s.now)}" placeholder="可填多个城市"></span></label>
 <label class="inputLabel">MBTI<select name="mbti">${selections(MBTI,s.mbti,'暂时不填')}</select></label>
 <label class="inputLabel">盖洛普优势 <small>前五项</small><textarea rows="2" name="talents" maxlength="100" placeholder="按报告顺序填写，用顿号分隔">${safe(s.talents)}</textarea></label>
 <small>只填写已有的测评结果。暂时没有也可以直接完成建档。</small>
 </div>`
}
function intake(more){
 const title=first?'建立我的档案':editing<0?'添加人物':'编辑人物档案'
 return `<div class="intake">
 <div class="intakeIntro">
 <div class="formheading"><h1>${title}</h1>${!first?B('cancelEdit','取消','inline cancelForm'):''}</div>
 <div class="littleStars">${fig(media.deepDial,"small")}${card(more?1:0,"ink")}</div>
 </div>
 ${previewCard(formState)}
 <form class="glass intakeform" id="intake" autocomplete="off">
 <div class="formheading"><h2><i class="sym">${I(more?"Sparkles":"UserRound")}</i>${more?'生活与测评':'个人信息'}</h2>${more?'<small>以下内容均可选填</small>':B('exampleInfo',I('Sparkles')+'填入示例','inline')}</div>
 ${more?moreFields(formState):basicFields(formState)}
 <div role="alert" class="issue"></div>
 <div class="formbuttons">${more?B('stepBack',I('ChevronLeft')+'上一步','inline'):''}${gateButton(more?(first?'进入工作台':'保存档案'):'下一步')}</div>
 </form>
 <small class="mobileNotice">仅作演示，刷新或退出后清除资料。</small>
 </div>`
}
function showAccess(){
 const verify=scene==='code',form=scene==='profile'||scene==='more'
 document.title='知间 · '+labels[scene]
 $('#app').innerHTML=form?`<div class="site board gl depth access adding"><div class="skies">${media.gilt+media.light}</div><header>${gateHeader()}</header><main>${intake(scene==='more')}</main></div>`:
 `<div class="site board gl depth page-home access signin"><div class="skies">${media.gilt}</div>${phone?'<header>'+gateHeader()+'</header>':''}<main class="homewrap">${board('light',true)}</main></div>`
 if(!form){if(phone)document.querySelector('.homewrap header').remove();fit()}
 if(verify){tick();clockId=setInterval(tick,1000);updatePin()}
 if(form)liveSummary()
 scrollTo(0,0)
}
function updatePin(){
 const input=$('[name=pin]')
 if(!input)return
 input.value=input.value.replace(/\D/g,'').slice(0,6)
 document.querySelectorAll('.pin i').forEach((el,j)=>{el.textContent=input.value[j]||'';el.classList.toggle('cursor',j===Math.min(input.value.length,5))})
}
function accessAction(a,k){
 switch(a){
 case 'logout': clearPreview();break
 case 'demo': launchDemo();break
 case 'tour': signed=true;challenge='';clearInterval(clockId);go(k);break
 case 'backEmail':challenge='';go('login');break
 case 'autoCode':$('[name=pin]').value=challenge;updatePin();$('.issue').textContent='';$('[name=pin]').focus();break
 case 'resend':if(Date.now()>=retry)getCode();break
 case 'cancelEdit':formState=null;go('people');break
 case 'stepBack':go('profile');break
 case 'exampleInfo':Object.assign(formState,{valid:false,name:'云朵',sex:'女',city:'江苏苏州',date:'1999-09-09',time:'08:20',unknown:false});render();break
 default:return false
 }
 return true
}
function submitAccess(form){
 const data=new FormData(form),issue=$('.issue')
 if(form.id==='auth'){
 if(scene==='login'){email=data.get('email').trim();return getCode()}
 if(Date.now()>=expires){issue.textContent='演示码已过期，请重新获取。';return}
 if(data.get('pin')!==challenge){issue.textContent='验证码不匹配，请核对上方演示码。';$('[name=pin]').select();return}
 challenge='';signed=true;beginForm(0,true);return
 }
 const s=formState
 if(scene==='profile'){
 if(!s.name.trim()||!s.city.trim()){issue.textContent='请填写昵称和出生地。';return}
 if(!s.sex){issue.textContent='请选择性别。';return}
 if(!s.unknown&&!s.time){issue.textContent='请填写出生时间或勾选时间未知。';return}
 s.valid=true;return go('more')
 }
 const id=editing<0?profiles.length:editing
 const values=s.talents.split(/[、,，;；\n]+/).map(v=>v.trim()).filter(Boolean)
 if(values.length>5){issue.textContent='请保留前五项优势。';return}
 profiles[id]=[s.name.trim(),s.sex,s.date,s.unknown?'':s.time,s.city.trim(),s.group,s.mbti,profiles[id]?.[7]||'',s.now.trim(),values.join('、')]
 names[id]=profiles[id][0]
 const initial=first
 if(first||editing<0)setPerson(id)
 filter=0;first=false;formState=null;editing=-1
 go(initial?'home':'people')
 flash(initial?'个人档案已建立':'演示档案已保存')
}
document.addEventListener('input',e=>{
 const el=e.target
 if(el.name==="email")email=el.value
 if(!el.closest('.access'))return
 const msg=$('.issue');if(msg)msg.textContent=''
 if(el.name==='pin')updatePin()
 if(!formState||!el.closest('#intake')||!el.name)return
 if(scene==='profile')formState.valid=false
 if(el.name==='unknown'){
  formState.unknown=el.checked
  const time=$('#birthtime')
  time.disabled=el.checked;time.required=!el.checked;time.value=el.checked?'':formState.time
 }else formState[el.name]=el.value
 liveSummary()
})
