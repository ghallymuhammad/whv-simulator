import fs from 'fs';import{feature}from'topojson-client';const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const f=feature(w,w.objects.countries).features.find(x=>x.properties.name==='Australia');
const A=p=>Math.abs(p.reduce((s,q,i)=>{const n=p[(i+1)%p.length];return s+q[0]*n[1]-n[0]*q[1]},0)/2);
let ps=f.geometry.coordinates.map(c=>c[0]).filter(p=>A(p)>.25&&p[0][0]<155&&p[0][1]>-45);
ps=ps.map(p=>{const o=[p[0]];for(const q of p){const l=o[o.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>.35)o.push(q)}return o.map(q=>q.map(v=>+v.toFixed(2)))}).filter(p=>p.length>3);
console.error(ps.map(p=>p.length));console.log(JSON.stringify(ps))
