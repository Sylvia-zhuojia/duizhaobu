const assert=require('node:assert/strict'),{one,run,solarDate,hua}=require('./cn.cjs')
const {analyze}=require('./cross.cjs'),{themes}=require('./themes.cjs')
const demo=require('../references/cn/example.json')
const at=(date,time='00:00',gender)=>one({date,time,exact:true,gender})
const pillars=c=>c.方案.map(a=>a.四柱.map(i=>i.干支).join(' '))
const zw=c=>c.方案[0].紫微[0]
const a=at('2024-02-04','16:27:06'),b=at('2024-02-04','16:27:07')
assert.match(pillars(a)[0],/^癸卯 乙丑 戊戌/)
assert.match(pillars(b)[0],/^甲辰 丙寅 戊戌/)
assert.equal(zw(b).年,'癸卯')
const z=zw(at('2024-02-10'))
assert.deepEqual([z.命,z.身,z.局,z.年],['寅','寅','火六局','甲辰'])
assert.deepEqual(z.生年四化,['禄·廉贞→兄弟','权·破军→田宅','科·武曲→田宅','忌·太阳→官禄'])
assert.deepEqual(pillars(at('2024-02-10','23:00')),['甲辰 丙寅 甲辰 甲子','甲辰 丙寅 乙巳 丙子'])
assert.equal(one({date:'2024-02-04'}).三柱候选.length,3)
for(let [lunar,leap,date] of [['2025-06-01',true,'2025-07-25'],['2025-06-15',true,'2025-08-08'],['2025-06-16',true,'2025-08-09'],['2025-07-01',false,'2025-08-23']])assert.equal(solarDate({lunar,leap}),date)
assert.match(pillars(at('2025-07-25'))[0],/乙未/)
const stamp=at('2025-08-07','15:00').前节.split(' ').at(-1).split(':').map(Number);assert.equal(Math.round(stamp[0]*60+stamp[1]+stamp[2]/60),13*60+52)
assert.deepEqual(at('2025-08-09').方案[0].紫微.map(t=>t.命),['申','未'])
assert.throws(()=>solarDate({lunar:'2024-03-01',leap:true}))
assert.throws(()=>at('2023-02-29'))
assert.throws(()=>one({date:'2000-01-01',time:'12:00'}))
assert.throws(()=>run({people:[{},{}]}),/同意/)
assert.equal(at('2024-02-10','08:00','男').大运.顺行,true)
assert.equal(at('2024-02-10','08:00','女').大运.顺行,false)
assert.ok(!z.十二宫[0].大限虚岁)
const tg='甲乙丙丁戊己庚辛壬癸',dz='子丑寅卯辰巳午未申酉戌亥',mod=i=>(i+120)%12
const {Solar}=require('./cn-vendor.cjs')
let n=0
for(let y=1901;y<=2099;y++){
 for(let m of [1,5,10]){
 const dt=new Date(Date.UTC(y,m-1,y%26+1)),date=dt.toISOString().slice(0,10),h=(y+m)%12
 const c=at(date,String(h*2).padStart(2,'0')+':00'),z=zw(c)
 const j=Math.floor(dt/86400000)+2440588+49
 assert.equal(c.方案[0].四柱[2].干支,tg[j%10]+dz[j%12])
 const l=Solar.fromYmd(y,m,y%26+1).getLunar(),M=Math.abs(l.getMonth())+(l.getMonth()<0&&l.getDay()>15?1:0),d=l.getDay()
 assert.equal(z.命,dz[mod(M+1-h)]);assert.equal(z.身,dz[mod(M+1+h)])
 const k='〇一二三四五六'.indexOf(z.局[1]),r=(k-d%k)%k,f=mod(1+(d+r)/k+(r%2?-r:r))
 const pos={},trans={}
 for(let p of z.十二宫){
 for(let v of p.主)pos[v.split('·')[0]]=dz.indexOf(p.干支[1])
 for(let v of [...p.主,...p.辅])if(v.includes('·化'))trans[v.at(-1)]=v.split('·')[0]
 }
 assert.equal(Object.keys(pos).length,14)
 for(let [u,v] of Object.entries({紫微:0,天机:-1,太阳:-3,武曲:-4,天同:-5,廉贞:-8}))assert.equal(pos[u],mod(f+v),date+u)
 for(let [u,v] of Object.entries({天府:0,太阴:1,贪狼:2,巨门:3,天相:4,天梁:5,七杀:6,破军:10}))assert.equal(pos[u],mod(4-f+v),date+u)
 assert.equal([...'禄权科忌'].map(t=>trans[t]).join(' '),hua[tg.indexOf(z.年[0])]);n++
 }}
console.log(n,'calendar and star fixtures OK')
const ids=new Set([...require('../references/cards.json').cards,...require('../references/cn/cards.json').cards].map(c=>c.id))
for(let t of themes)for(let id of t[1].split(' '))assert.ok(ids.has(id),id)
let report=analyze(demo).reports[0];assert.match(report.compare,/分歧/);assert.match(report.finding,/反例/);assert.equal(report.matches.length,2)
let copy=structuredClone(demo);copy.people.push({rows:[]});assert.throws(()=>analyze(copy),/同意/)
copy.joint_consent=true;let rows=copy.people[0].rows;rows[1].why=rows[0].why;rows[2].basis=''
let both=analyze(copy);assert.equal(both.reports[0].dup.length,1);assert.equal(both.reports[1].groups.待核.length,5)
assert.match(both.markdown,/B → A/)
console.log('cross-validation tests OK')
let pair=structuredClone(demo)
pair.people.push(structuredClone(pair.people[0]));pair.joint_consent=true
pair.people[1].rows[1].status='反向'
assert.ok(analyze(pair).joint.some(x=>x.includes('方向标注不同')))
assert.ok(analyze(pair).joint.some(x=>x.includes('规则与交付')))
console.log('pair comparison OK')
const {explain,plain}=require('./cross.cjs')
assert.equal(ids.size,235)
for(const id of ids)assert.ok(plain[id]?.length>=12,id)
assert.equal(explain('正官〔SS08〕')[0],plain.SS08)
assert.deepEqual(explain('无对应卡片'),[])
const md=analyze(demo).markdown
assert.ok(md.indexOf('先说重点')<md.indexOf('下一次怎么试') && md.indexOf('下一次怎么试')<md.indexOf('〔ME10〕'))
assert.ok(md.includes(plain.ZX10))
console.log('235 plain explanations and report order OK')
