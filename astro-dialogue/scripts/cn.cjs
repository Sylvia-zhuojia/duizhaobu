// All civil inputs here are fixed UTC+08:00. Use combined.py for IANA conversion.
const {astro,Solar,Lunar,LunarUtil}=require('./cn-vendor.cjs')
const tg='甲乙丙丁戊己庚辛壬癸',dz='子丑寅卯辰巳午未申酉戌亥'
const hua=['廉贞 破军 武曲 太阳','天机 天梁 紫微 太阴','天同 天机 文昌 廉贞','太阴 天同 天机 巨门','贪狼 太阴 右弼 天机','武曲 贪狼 天梁 文曲','太阳 武曲 太阴 天同','巨门 太阳 文曲 文昌','天梁 紫微 左辅 武曲','破军 巨门 太阴 贪狼']
function parts(s){
 if(!/^\d{4}-\d\d-\d\d$/.test(s)||s<'1901-01-01'||s>'2099-12-31')throw Error('日期范围 1901–2099')
 const a=s.split('-').map(Number)
 if(new Date(Date.UTC(a[0],a[1]-1,a[2])).toISOString().slice(0,10)!==s)throw Error('无效公历日期')
 return a
}
function solarDate(x){
 if(!x.lunar){parts(x.date);return x.date}
 if(x.date||!/^\d{4}-\d\d-\d\d$/.test(x.lunar)||typeof x.leap!=='boolean')throw Error('农历请单独传 lunar 和闰月标志 leap')
 const [y,m,d]=x.lunar.split('-').map(Number),mm=x.leap?-m:m
 if(y<1901||y>2099||!d||!m||m>12||d>30)throw Error('农历越界')
 const s=Lunar.fromYmd(y,mm,d).getSolar(),l=s.getLunar()
 if(l.getYear()!=y||l.getMonth()!=mm||l.getDay()!=d)throw Error('农历日期或闰月有误')
 parts(s.toYmd());return s.toYmd()
}
function point(date,time){
 if(!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time))throw Error('时间须为 HH:MM 或 HH:MM:SS')
 let [h,m,s=0]=time.split(':').map(Number)
 return Solar.fromYmdHms(...parts(date),h,m,s)
}
function one(x){
 if(x.zone&&x.zone!=='+08:00')throw Error('只接收东八区标准时，其他时区用 combined.py')
 if(x.gender!=null&&!['男','女'].includes(x.gender))throw Error('顺逆参数用男或女，也可省略')
 const date=solarDate(x)
 if(!x.time){
  const samples=[...Array(24)].map((_,i)=>String(i).padStart(2,'0')+':00:00').concat('23:59:59').map(t=>point(date,t).getLunar().getEightChar())
  return {东八区日期:date,模式:'整点与日末抽样，仅列候选，禁排时柱、紫微与行运',三柱候选:[...new Set(samples.flatMap(e=>[1,2].map(i=>{e.setSect(i);return [e.getYear(),e.getMonth(),e.getDay()].join(' ')})))]}
 }
 if(x.exact!==true)throw Error('有可靠时刻才传 time 与 exact=true')
 const s=point(date,x.time),l=s.getLunar(),e=l.getEightChar()
 const jie=j=>j.getName()+' '+j.getSolar().toYmdHms()
 const out={东八区:s.toYmdHms(),农历:l.toString(),前节:jie(l.getPrevJie()),后节:jie(l.getNextJie()),方案:[]}
 const z=s.getHour()===23
 if(x.gender){
  const y=e.getYun(x.gender==='男'?1:0,2)
  out.大运={顺行:y.isForward(),起运:y.getStartSolar().toYmdHms(),运序:y.getDaYun(10).slice(1).map(i=>i.getGanZhi())}
 }
 let target=x.target
 if(target){parts(target);if(target<date)throw Error('目标早于出生日期')
 const r=point(target,'12:00').getLunar().getEightChar();out.目标日中午节令=[r.getYear(),r.getMonth(),r.getDay()]}
 for(const forward of z?[false,true]:[false]){
  const civil=forward?s.next(1):s
  const day=civil.getLunar().getEightChar();day.setSect(2)
  const dm=day.getDay()[0],ix=Math.floor((s.getHour()+1)/2)%12
  const clock=tg[(tg.indexOf(dm)*2+ix)%10]+dz[ix]
  const gods=g=>LunarUtil.SHI_SHEN[dm+g]
  const pillars=[e.getYear(),e.getMonth(),day.getDay(),clock].map((v,i)=>({干支:v,天干十神:i===2?'日主':gods(v[0]),藏干:LunarUtil.ZHI_HIDE_GAN[v[1]].map(g=>g+'·'+gods(g))}))
  const plan={日界:forward?'23时':'零时',四柱:pillars,紫微:[]}
  for(const split of civil.getLunar().getMonth()<0&&civil.getLunar().getDay()>15?[true,false]:[true]){
   astro.config({dayDivide:'current',yearDivide:'normal',horoscopeDivide:'normal',algorithm:'default'})
   const a=astro.bySolar(civil.toYmd(),ix,x.gender||'男',split,'zh-CN')
   const ps=a.palaces,star=v=>v.name+(v.brightness?'·'+v.brightness:'')+(v.mutagen?'·化'+v.mutagen:'')
   const fly=g=>hua[tg.indexOf(g)].split(' ').map((n,i)=>'禄权科忌'[i]+'·'+n+'→'+ps.find(p=>[...p.majorStars,...p.minorStars].some(t=>t.name===n)).name)
   const year=a.rawDates.chineseDate.yearly.join('')
   const chart={闰法:split?'十五后归下月':'全月按原月',年:year,命:a.earthlyBranchOfSoulPalace,身:a.earthlyBranchOfBodyPalace,局:a.fiveElementsClass,生年四化:fly(year[0]),十二宫:ps.map((p,i)=>({
    宫:p.name,干支:p.heavenlyStem+p.earthlyBranch,主:p.majorStars.map(star),辅:p.minorStars.map(star),杂:p.adjectiveStars.map(star),
    会照及对宫:[4,8,6].map(j=>ps[(i+j)%12].name),宫干飞化:fly(p.heavenlyStem),大限虚岁:x.gender?p.decadal.range:undefined
   }))}
   if(target&&x.gender){
    const h=a.horoscope(target,6)
    chart.目标={日期:target,虚岁:h.age.nominalAge,层次:['decadal','yearly','monthly'].map((k,i)=>{let r=h[k];return {层:['大限或童限','流年','流月'][i],干支:r.heavenlyStem+r.earthlyBranch,叠本命:ps[r.index]?.name,四化:r.mutagen}})}
   }
   plan.紫微.push(chart)
  }
  out.方案.push(plan)
 }
 return out
}
function run(d){
 if(!Array.isArray(d.people)||![1,2].includes(d.people.length))throw Error('请提供一或两人')
 if(d.people.length===2&&d.joint_consent!==true)throw Error('双方同意后才能合看')
 return d.people.map(one)
}
module.exports={run,one,solarDate,hua}
if(typeof window==='undefined'&&require.main===module){
 try{console.log(JSON.stringify(run(JSON.parse(require('fs').readFileSync(0,'utf8')))))}
 catch(e){console.error(e.message);process.exitCode=2}
}
