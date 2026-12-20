// InteractionManager: satu pintu untuk semua prompt "tekan E", di kota maupun di interior.
// Item: {id, pos:()=>({x,z}), r, pri, label:string|fn, act:fn, off:fn}
export class InteractionManager{
 constructor(btn,text){this.btn=btn;this.text=text;this.items=[];this.cur=null}
 set(items){this.items=items;this.cur=null}
 update(p,on=true,mul=1){let best=null,bs=1e9;
  if(on)for(const i of this.items){if(i.off&&i.off())continue;const q=i.pos(),d=Math.hypot(p.x-q.x,p.z-q.z);if(d>(i.r||2)*mul)continue;const s=d-(i.pri||0);if(s<bs){bs=s;best=i}}
  this.cur=best;const t=best?(typeof best.label=='function'?best.label():best.label):'';
  if(this.btn.hidden!==!best)this.btn.hidden=!best;if(best&&this.text.textContent!==t)this.text.textContent=t}
 use(){const c=this.cur;if(!c)return false;c.act();return true}}

// Bus peristiwa kecil: aktivitas memancarkan, quest dan NPC mendengarkan.
export class Bus{constructor(){this.h={}}on(k,f){(this.h[k]??=[]).push(f);return this}emit(k,v){for(const f of[...(this.h[k]||[]),...(this.h['*']||[])])f(v,k)}}
