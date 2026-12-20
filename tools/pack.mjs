import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {mergeDocuments,unpartition,quantize,dedup,prune,resample} from '@gltf-transform/functions';import fs from 'fs';
// Folder berisi clone repo KayKit dan Starter-Kit Kenney: node pack.mjs <folder>
const D=(process.argv[2]||'assets-src').replace(/\/?$/,'/'),io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const K=(p,s)=>D+`KayKit-${p}-Bits-1.0/addons/kaykit_${s}_bits/Assets/gltf/`;
const C=K('City-Builder','city_builder'),R=K('Restaurant','restaurant'),F=K('Furniture','furniture');
const ki=D+'Starter-Kit-';
const L=[];const add=(tag,dir,names,pre='')=>names.split(' ').forEach(n=>L.push([tag,dir+n,pre+n.replace(/\.gl\w+$/,'')]));
const g=s=>s.split(' ').map(x=>x+'.gltf').join(' '),b=s=>s.split(' ').map(x=>x+'.glb').join(' ');
add('city',C,g('building_A_withoutBase building_B_withoutBase building_C_withoutBase building_D_withoutBase building_E_withoutBase building_F_withoutBase building_G_withoutBase building_H_withoutBase bench box_A box_B bush car_hatchback car_police car_sedan car_stationwagon car_taxi dumpster firehydrant streetlight trafficlight_A trash_A watertower road_straight road_junction road_straight_crossing road_corner road_tsplit'));
add('rest',R,g('crate crate_buns crate_carrots crate_lettuce crate_tomatoes crate_potatoes crate_onions crate_steak crate_cheese food_burger food_dinner food_ingredient_bun_bottom food_ingredient_bun_top food_ingredient_burger_cooked food_ingredient_cheese_slice food_ingredient_lettuce_slice food_ingredient_tomato_slice food_ingredient_tomato food_ingredient_onion_rings plate oven fridge_A kitchencounter_straight_A kitchencounter_sink stove_multi table_round_A chair_A menu kitchencabinet dishrack_plates pot_A_stew pan_A jar_A_medium jar_B_medium extractorhood food_stew chair_stool table_round_A_small crate_ham'));
add('furn',F,g('bed_single_A bed_double_A couch armchair table_low lamp_standing rug_rectangle_A cabinet_medium_decorated shelf_B_large_decorated cactus_medium_A cactus_small_A couch_pillows table_medium_long table_medium lamp_table pictureframe_large_A pictureframe_large_B pictureframe_medium rug_oval_A rug_rectangle_stripes_A shelf_A_big shelf_B_small_decorated book_set cabinet_medium cabinet_small_decorated'));add('furn',F,g('chair_A_wood chair_B'),'f_');
add('kcity',ki+'City-Builder/models/',b('building-small-a building-small-b building-small-c building-small-d building-garage grass-trees grass-trees-tall pavement-fountain'));
add('krace',ki+'Racing/models/',b('vehicle-truck-red vehicle-truck-green vehicle-truck-yellow vehicle-truck-purple vehicle-motorcycle decoration-forest decoration-tents'));
add('kplat',ki+'3D-Platformer/models/',b('cloud coin flag grass grass-small brick'));
const doc=new Document();doc.createBuffer();const scene=doc.createScene('all');const tex={};
for(const[tag,f,name]of L){const d=await io.read(f);const m=d.getRoot();
 m.listAnimations().forEach(a=>a.dispose());
 for(const t of m.listTextures()){if(!tex[tag]){tex[tag]=1;fs.writeFileSync(`../${tag}.png`,t.getImage())}t.dispose()}
 m.listMaterials().forEach(x=>x.setName(tag));
 const before=new Set(doc.getRoot().listScenes());mergeDocuments(doc,d);
 const s=doc.getRoot().listScenes().find(x=>!before.has(x));
 const grp=doc.createNode(name);for(const c of s.listChildren()){s.removeChild(c);grp.addChild(c)}s.dispose();scene.addChild(grp)}
await doc.transform(dedup(),prune({keepLeaves:true,keepAttributes:true}),quantize(),unpartition());
await io.write('../props.glb',doc);
// characters
const keep=/^(Idle|Walking_A|Running_A|Interact|PickUp|Cheer|Use_Item|Sit_Chair_Idle|Hit_A|Lie_Idle|Death_A_Pose|Death_B_Pose|Sit_Floor_Idle)$/;
const CH=D+'KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/';
for(const n of['Rogue','Barbarian','Mage','Knight','Rogue_Hooded']){const d=await io.read(CH+n+'.glb');const r=d.getRoot();
 r.listAnimations().forEach(a=>{if(n!=='Rogue'||!keep.test(a.getName())){a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(c=>c.dispose());a.dispose()}});
 const t=r.listTextures()[0];if(t){fs.writeFileSync(`../${n.toLowerCase()}.png`,t.getImage());t.dispose()}
 r.listNodes().forEach(x=>{if(x.getMesh()&&!/_(Arm|Leg|Body|Head|Hat|Hel|Cape)/.test(x.getName())){x.setMesh(null)}});
 await d.transform(resample(),dedup(),prune({keepLeaves:true,keepAttributes:true}),unpartition());await io.write(`../${n.toLowerCase()}.glb`,d)}

// Simpan sebagai glTF JSON (buffer base64) supaya bisa dihosting sebagai file .json biasa
for(const n of['props','rogue','barbarian','mage','knight','rogue_hooded']){const f=`../${n}.glb`,b=fs.readFileSync(f),l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l)),m=b.readUInt32LE(20+l);
 j.buffers[0].uri='data:application/octet-stream;base64,'+b.subarray(28+l,28+l+m).toString('base64');fs.writeFileSync(`../${n}.gltf.json`,JSON.stringify(j));fs.unlinkSync(f)}
fs.rmSync('../rogue_hooded.png',{force:true});
