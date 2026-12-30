
const lightMotion=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
document.addEventListener('pointermove',e=>{
 if(!lightMotion.matches||shot||e.pointerType!=='mouse')return
 const card=e.target.closest('.depth .card')
 if(!card)return
 const b=card.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 card.style.setProperty('--x',100*x+'%')
 card.style.setProperty('--y',100*y+'%')
 card.style.setProperty('--rx',(0.5-y)*8+'deg')
 card.style.setProperty('--ry',(x-0.5)*9+'deg')
})
document.addEventListener('pointerout',e=>{
 const card=e.target.closest('.depth .card')
 if(card&&!card.contains(e.relatedTarget))card.removeAttribute('style')
})
