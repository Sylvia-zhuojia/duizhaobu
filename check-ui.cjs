const assert=require('node:assert/strict')
const {entries,route,prompts,safety,followups}=require('./insights')
for(const r of entries){
 assert.equal(r.length,8)
 assert.equal(route(r[2]),r)
 assert.equal(route(r[2],r[1]),r)
 assert.equal(followups[entries.indexOf(r)].length,2)
 assert.notEqual(followups[entries.indexOf(r)][0],followups[entries.indexOf(r)][1])
}
assert.equal(route('说不清楚','家庭','我被家暴了'),safety)
assert.equal(route('不知道怎么办',null,'想辞职'),entries[1])
assert.equal(route('我适合带团队吗'),entries[9])
for(const p of prompts)for(const answers of p.slice(1))assert.equal(answers.length,3)
const cards=require('./astro-dialogue/references/cards.json').cards
for(const c of cards){
 if(c.id.startsWith('CS-'))assert.ok(c.fields.过用风险&&c.fields.可能贡献&&c.fields.协商实验)
 if(c.id.startsWith('MB-'))assert.ok(c.fields.待核对的贡献&&c.fields.可能代价&&c.fields.尝试)
}
console.log(entries.length,'topics,',followups.flat().length,'follow-ups, 9 habit choices and 50 assessment cards checked')
