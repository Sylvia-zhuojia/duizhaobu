// A hand-coded index into discussion cards. Groups prompts, never scores traits.
const themes=[
 ['规则与交付','ME06 ME10 MO06 MO10 SS03 SS06 SS08 ZX04 ZX06 ZX07 ZX11 ZF03 ZF13 ZG09 MB-ISTJ MB-ESTJ MB-INTJ MB-ENTJ CS-19 CS-26 CS-29 CS-31 CS-32 CS-33','写下负责人和完成标准后，遗漏或摩擦有减少吗？'],
 ['变化与试验','ME01 ME03 ME09 ME11 MO09 SS04 SS05 SS09 ZX02 ZX09 ZX14 ZF14 ZG07 MB-ENTP MB-ENFP MB-ESTP MB-ISTP MB-INFP CS-04 CS-07 CS-08 CS-09 CS-18 CS-27','做一个可撤回的小尝试，是否比一次定案更省时间？'],
 ['照顾与回应','ME04 MO04 MO05 MO07 MO10 MO12 SS10 ZX05 ZX08 ZX11 ZX12 ZF01 ZF02 ZG03 ZG04 ZG08 MB-ISFJ MB-ESFJ MB-ENFJ MB-INFJ CS-11 CS-12 CS-13 CS-14 CS-15 CS-16 CS-17','先问要倾听、建议还是帮忙，对方的反馈有什么变化？'],
 ['自主与边界','ME08 MO01 MO08 MO11 SS01 SS02 SS07 ZX01 ZX06 ZX13 ZH02 ZG01 ZG10 MB-ISFP MB-ISTP CS-19 CS-23 CS-28','把能自己决定和要一起决定的事分开，争执会减少吗？'],
 ['推理与复核','ME02 ME06 ME07 ME08 ME11 SS04 SS09 SS10 ZX02 ZX10 ZF03 ZG09 MB-INTJ MB-INTP MB-ENTP MB-ISTJ CS-01 CS-02 CS-05 CS-06 CS-30 CS-34','先给样例与反例，再请对方复述，能否更早发现误会？'],
 ['表达与可见度','ME03 ME05 ME12 MO03 MO05 SS03 SS04 ZX03 ZX10 ZF04 ZH03 MB-ESFP MB-ENFJ CS-20 CS-24 CS-25','当面说明和书面复述，哪种更能让关键点被准确记住？'],
 ['节奏与恢复','ME02 MO02 MO06 MO11 MO12 SS03 SS06 ZX05 ZX07 ZX08 ZG06 ZG11 MB-ISFJ CS-02 CS-31','保留一段不被打断的时间，质量或恢复感是否改善？']
]
const interpretation={
'规则与交付':'提前说清完成标准和决定权，能把对结果的责任与对过程的控制分开。要求明确时更容易独立推进，标准反复变化时则容易返工。',
'变化与试验':'在旧方法失效时，小范围试验能保留调整余地。试出效果后再扩大范围，也能照顾到依赖原有安排的人。',
'照顾与回应':'主动帮忙和让对方感到被理解是两件事。抢先安排好一切，有时会挤掉对方说出需要的机会。',
'自主与边界':'个人选择与共同决定的界限会影响合作。参与讨论的人越多，越需要区分提供建议和拥有决定权。',
'推理与复核':'发现细节里的矛盾有助于提前避开错误。缺少直接证据时，第一印象也容易被误当成结论。',
'表达与可见度':'说出想法和让人听懂是两个环节。交谈能帮助梳理思路，最后把已经确定的部分单独说清，更能避免把灵感当成承诺。',
'节奏与恢复':'连续被打断会增加重新进入状态的成本。能留出完整时间的安排，往往比单纯减少任务数更有助于恢复。'
}
function match(lines){
 const codes=lines.map((l,i)=>[...new Set([...l.basis.matchAll(/〔([A-Z0-9-]+)〕/g)].map(m=>m[1]).filter(id=>[/^(ME|MO)/,/^SS/,/^Z[XFGH]/,/^MB-/,/^CS-/][i].test(id)))])
 const result=[]
 for(const [title,ids,q] of themes){
  const tags=ids.split(' ')
  const found=codes.map((cs,i)=>({i,c:cs.filter(v=>tags.includes(v))})).filter(f=>f.c.length)
  if(found.length<2)continue
  const src=found.map(f=>lines[f.i].name+' '+f.c.join('、')).join(' × ')
  const shared=found.every(f=>f.i<3)?'仅出生资料':found.every(f=>f.i>=3)?'仅测评':'跨资料类型'
  result.push({title,q,src,shared,meaning:interpretation[title]})
 }
 return result
}
module.exports={match,themes}
