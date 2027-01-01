
/*The MIT License

Copyright © 2010-2022 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
const packed={};
const PACK_FILES={"models/plant.clematis_purple_bush.glb":"studio/packed/models/plant_clematis_purple_bush_52011b1a90e9.js","models/plant.clematis_sweet_autumn_white.glb":"studio/packed/models/plant_clematis_sweet_autumn_white_20aa9fac90f8.js","models/plant.rose_bush_dark_red.glb":"studio/packed/models/plant_rose_bush_dark_red_317dec6c00fa.js","models/plant.rose_climbing_trellis.glb":"studio/packed/models/plant_rose_climbing_trellis_6fa83308831f.js","models/kitchen.fridge_retro_cream.glb":"studio/packed/models/kitchen_fridge_retro_cream_3e36bd6e75c5.js","models/kitchen.fridge_top_freezer_white.glb":"studio/packed/models/kitchen_fridge_top_freezer_white_128a23ef6ee5.js","models/kitchen.fridge_french_door_steel.glb":"studio/packed/models/kitchen_fridge_french_door_steel_8929ea3af2c1.js","models/planter_pot_clay.glb":"studio/packed/models/planter_pot_clay_2b2d2d3a12bb.js","models/hanging_picture_frame_01.glb":"studio/packed/models/hanging_picture_frame_01_471a490356fe.js","models/modern_wooden_cabinet.glb":"studio/packed/models/modern_wooden_cabinet_a164ca84fabb.js","models/wooden_bookshelf_worn.glb":"studio/packed/models/wooden_bookshelf_worn_2e5b14bad1bf.js","models/side_table_01.glb":"studio/packed/models/side_table_01_ceeee8a97068.js","models/ceramic_vase_01.glb":"studio/packed/models/ceramic_vase_01_5e8d42f72b5d.js","models/ceramic_vase_03.glb":"studio/packed/models/ceramic_vase_03_c84597e76945.js","models/fern_02.glb":"studio/packed/models/fern_02_f24d2deaae58.js","models/dining_table.glb":"studio/packed/models/dining_table_c2bc9ea987d6.js","models/calathea_orbifolia_01.glb":"studio/packed/models/calathea_orbifolia_01_0c06fd423af4.js","models/modern_ceiling_lamp_01.glb":"studio/packed/models/modern_ceiling_lamp_01_621227ef33e2.js","models/wall_clock.glb":"studio/packed/models/wall_clock_1085ec596473.js","models/dining_chair_02.glb":"studio/packed/models/dining_chair_02_ff00c9aa2673.js","models/painted_wooden_nightstand.glb":"studio/packed/models/painted_wooden_nightstand_8da89605edfc.js","models/sofa_02.glb":"studio/packed/models/sofa_02_e0dd007dfaea.js","models/ceramic_pot.glb":"studio/packed/models/ceramic_pot_33acc4761daa.js","models/wooden_lantern_01.glb":"studio/packed/models/wooden_lantern_01_f463979b8759.js","models/potted_plant_04.glb":"studio/packed/models/potted_plant_04_2b4f395d14b7.js","models/ArmChair_01.glb":"studio/packed/models/ArmChair_01_0b0d8bfe0b5e.js","models/modern_coffee_table_01.glb":"studio/packed/models/modern_coffee_table_01_f0cbb2acbeda.js","models/planter_box_01.glb":"studio/packed/models/planter_box_01_8f6d48ab42ef.js","models/mid_century_lounge_chair.glb":"studio/packed/models/mid_century_lounge_chair_bd938b8e90ba.js","models/coffee_table_round_01.glb":"studio/packed/models/coffee_table_round_01_3453d33cd2e6.js","models/anthurium_botany_01.glb":"studio/packed/models/anthurium_botany_01_30c38ab484fc.js","models/Shelf_01.glb":"studio/packed/models/Shelf_01_07252e11686e.js","models/Sofa_01.glb":"studio/packed/models/Sofa_01_a61adc2ad647.js","models/WoodenTable_01.glb":"studio/packed/models/WoodenTable_01_bc9e978e0a9c.js","models/WoodenTable_02.glb":"studio/packed/models/WoodenTable_02_0bafc74b6909.js","models/brass_vase_01.glb":"studio/packed/models/brass_vase_01_3a2f0026fa26.js","models/ceramic_vase_02.glb":"studio/packed/models/ceramic_vase_02_746674896c45.js","models/ceramic_vase_04.glb":"studio/packed/models/ceramic_vase_04_07b75251ba1d.js","models/drawer_cabinet.glb":"studio/packed/models/drawer_cabinet_a251ad66d142.js","models/folding_wooden_stool.glb":"studio/packed/models/folding_wooden_stool_1644cf8aad08.js","models/hanging_picture_frame_02.glb":"studio/packed/models/hanging_picture_frame_02_41b64c6c5114.js","models/mint_bathroom-sink.glb":"studio/packed/models/mint_bathroom-sink_9bc349ae2e2d.js","models/mint_blue-hydrangea-flower.glb":"studio/packed/models/mint_blue-hydrangea-flower_d2c59eb4be5f.js","models/mint_boxwood-hedge-section.glb":"studio/packed/models/mint_boxwood-hedge-section_5fb37aa8aeef.js","models/mint_chrome-bathroom-faucet.glb":"studio/packed/models/mint_chrome-bathroom-faucet_3ffe2cf5439c.js","models/mint_climbing-ivy-vine.glb":"studio/packed/models/mint_climbing-ivy-vine_32bc5ccd2c6c.js","models/mint_flowering-hydrangea-shrub.glb":"studio/packed/models/mint_flowering-hydrangea-shrub_50175c203fa2.js","models/mint_full-length-floor-mirror.glb":"studio/packed/models/mint_full-length-floor-mirror_072da1ca983a.js","models/mint_glass-shower-cabin.glb":"studio/packed/models/mint_glass-shower-cabin_109b6cfc8dd2.js","models/mint_hanging-basket-plant.glb":"studio/packed/models/mint_hanging-basket-plant_63e6c75687dd.js","models/mint_heated-towel-radiator.glb":"studio/packed/models/mint_heated-towel-radiator_8359a60c61bc.js","models/mint_italian-cypress-tree.glb":"studio/packed/models/mint_italian-cypress-tree_14b1e299dc88.js","models/mint_king-size-bed.glb":"studio/packed/models/mint_king-size-bed_1c00287fd332.js","models/mint_lemongrass-plant.glb":"studio/packed/models/mint_lemongrass-plant_f434f845d4bc.js","models/mint_magenta-bougainvillea-plant.glb":"studio/packed/models/mint_magenta-bougainvillea-plant_a13f275f4c2e.js","models/mint_mattress.glb":"studio/packed/models/mint_mattress_9df6c8ab57c1.js","models/mint_modern-freestanding-bathtub.glb":"studio/packed/models/mint_modern-freestanding-bathtub_28b9c540c0ca.js","models/mint_olive-tree.glb":"studio/packed/models/mint_olive-tree_1efa375f5de0.js","models/mint_pampas-grass-plant.glb":"studio/packed/models/mint_pampas-grass-plant_acb59b568d9e.js","models/mint_pedestal-bathroom-sink.glb":"studio/packed/models/mint_pedestal-bathroom-sink_740ae9e544b2.js","models/mint_potted-mint-plant.glb":"studio/packed/models/mint_potted-mint-plant_b06e5d7769b7.js","models/mint_potted-pink-hydrangea.glb":"studio/packed/models/mint_potted-pink-hydrangea_ef8018648953.js","models/mint_rain-shower-head.glb":"studio/packed/models/mint_rain-shower-head_80274079af75.js","models/mint_smart_toilet_concept.glb":"studio/packed/models/mint_smart_toilet_concept_e7eb2103272c.js","models/mint_stone-vessel-sink-bowl.glb":"studio/packed/models/mint_stone-vessel-sink-bowl_3d877e7b7597.js","models/mint_upholstered-queen-bed.glb":"studio/packed/models/mint_upholstered-queen-bed_c771fd4b9ed1.js","models/mint_wall-mounted-toilet.glb":"studio/packed/models/mint_wall-mounted-toilet_1028d6059d7e.js","models/mint_white-porcelain-toilet.glb":"studio/packed/models/mint_white-porcelain-toilet_96c1e89f9f16.js","models/mint_wisteria-tree.glb":"studio/packed/models/mint_wisteria-tree_adc4a3c4119d.js","models/mint_wooden-baby-crib.glb":"studio/packed/models/mint_wooden-baby-crib_5d171f8877b8.js","models/mint_wooden-bathroom-vanity.glb":"studio/packed/models/mint_wooden-bathroom-vanity_f6794ad5c768.js","models/mint_wooden-daybed.glb":"studio/packed/models/mint_wooden-daybed_8f5671d17581.js","models/mint_wooden-platform-bed.glb":"studio/packed/models/mint_wooden-platform-bed_4b3af27053d4.js","models/modern_coffee_table_02.glb":"studio/packed/models/modern_coffee_table_02_e0c2046a30ec.js","models/outdoor_table_chair_set_01.glb":"studio/packed/models/outdoor_table_chair_set_01_703df27e13e7.js","models/pachira_aquatica_01_a.glb":"studio/packed/models/pachira_aquatica_01_a_edcc321bb27e.js","models/pachira_aquatica_01_b.glb":"studio/packed/models/pachira_aquatica_01_b_a29eaecc3e23.js","models/pachira_aquatica_01_c.glb":"studio/packed/models/pachira_aquatica_01_c_0a306744f2fb.js","models/pachira_aquatica_01_d.glb":"studio/packed/models/pachira_aquatica_01_d_53e6caaf2c4d.js","models/planter_box_03.glb":"studio/packed/models/planter_box_03_bbe1cb6283d3.js","models/potted_plant_01.glb":"studio/packed/models/potted_plant_01_65897cc227e6.js","models/potted_plant_02.glb":"studio/packed/models/potted_plant_02_85a7386f5a19.js","models/quiver_tree_01.glb":"studio/packed/models/quiver_tree_01_37249263ed0d.js","models/quiver_tree_02.glb":"studio/packed/models/quiver_tree_02_dbea5b575787.js","models/shrub_02_a.glb":"studio/packed/models/shrub_02_a_7002053fe267.js","models/shrub_02_b.glb":"studio/packed/models/shrub_02_b_feaed59feae0.js","models/shrub_02_c.glb":"studio/packed/models/shrub_02_c_cf8f33ebc466.js","models/shrub_02_d.glb":"studio/packed/models/shrub_02_d_200b3033a0b3.js","models/shrub_03.glb":"studio/packed/models/shrub_03_8fa875f9c59c.js","models/small_wooden_table_01.glb":"studio/packed/models/small_wooden_table_01_3805921007c8.js","models/sofa_03.glb":"studio/packed/models/sofa_03_cc9a7c4d5541.js","models/standing_picture_frame_01.glb":"studio/packed/models/standing_picture_frame_01_5d944d67177e.js","models/throw_pillows_01.glb":"studio/packed/models/throw_pillows_01_3fef040fab2b.js","models/vintage_wooden_drawer_01.glb":"studio/packed/models/vintage_wooden_drawer_01_25489e867290.js","models/wicker_basket_01.glb":"studio/packed/models/wicker_basket_01_9071a715265f.js","models/wicker_basket_02.glb":"studio/packed/models/wicker_basket_02_2dc2e9ef2b46.js","models/wild_rooibos_bush.glb":"studio/packed/models/wild_rooibos_bush_dc3a36829b62.js","models/wooden_stool_01.glb":"studio/packed/models/wooden_stool_01_8f0e24dc2e5f.js","models/wooden_stool_02.glb":"studio/packed/models/wooden_stool_02_e3fdb4107e2f.js","textures/beam_oak_aged_arm.jpg":"studio/packed/textures/beam_oak_aged_arm_647cdb1b7a92.js","textures/beam_oak_aged_diff.jpg":"studio/packed/textures/beam_oak_aged_diff_9f9274dd3d1f.js","textures/beam_oak_aged_nor.jpg":"studio/packed/textures/beam_oak_aged_nor_578e799970d2.js","textures/cabinet_walnut_arm.jpg":"studio/packed/textures/cabinet_walnut_arm_d2f15786267b.js","textures/cabinet_walnut_diff.jpg":"studio/packed/textures/cabinet_walnut_diff_796dfdc7956a.js","textures/cabinet_walnut_nor.jpg":"studio/packed/textures/cabinet_walnut_nor_2f5cd211c904.js","textures/counter_quartz_arm.jpg":"studio/packed/textures/counter_quartz_arm_4bac91ac80f1.js","textures/counter_quartz_diff.jpg":"studio/packed/textures/counter_quartz_diff_eb6e30a5f19e.js","textures/counter_quartz_nor.jpg":"studio/packed/textures/counter_quartz_nor_fa1ccd79ebce.js","textures/kinto_wood_tile_600x1200_arm.jpg":"studio/packed/textures/kinto_wood_tile_600x1200_arm_b85fad67e243.js","textures/kinto_wood_tile_600x1200_diff.jpg":"studio/packed/textures/kinto_wood_tile_600x1200_diff_6d2e5f82f0a9.js","textures/kinto_wood_tile_600x1200_nor.jpg":"studio/packed/textures/kinto_wood_tile_600x1200_nor_2a68bfd68103.js","textures/lamp_brass_arm.jpg":"studio/packed/textures/lamp_brass_arm_5c7ee9b29b5c.js","textures/lamp_brass_diff.jpg":"studio/packed/textures/lamp_brass_diff_cbe63fe96817.js","textures/lamp_brass_nor.jpg":"studio/packed/textures/lamp_brass_nor_3ba662bcf46e.js","textures/lamp_linen_shade_arm.jpg":"studio/packed/textures/lamp_linen_shade_arm_4a0d31d4cf23.js","textures/lamp_linen_shade_diff.jpg":"studio/packed/textures/lamp_linen_shade_diff_907a85678e57.js","textures/lamp_linen_shade_nor.jpg":"studio/packed/textures/lamp_linen_shade_nor_1089db39bcee.js","models/plant.clematis_purple.glb":"studio/packed/models/plant_clematis_purple_aaa0ab0ca52f.js","models/plant.clematis_white.glb":"studio/packed/models/plant_clematis_white_a07be9085676.js","models/plant.climbing_rose_pink.glb":"studio/packed/models/plant_climbing_rose_pink_05a0f57c83ce.js","models/plant.climbing_rose_red.glb":"studio/packed/models/plant_climbing_rose_red_df76b815cc43.js"};
const packChunkPending=new Map();
function ensurePacked(file){
 if(packed[file])return Promise.resolve(packed[file]);
 const url=PACK_FILES[file];
 if(!url)return Promise.resolve(null);
 let p=packChunkPending.get(url);
 if(!p){
  p=new Promise((ok,bad)=>{
   const s=document.createElement('script');s.async=true;s.src=url;
   s.onload=()=>{s.remove();packed[file]?ok(packed[file]):bad(new Error('资源为空: '+file));};
   s.onerror=()=>{s.remove();bad(new Error('资源读取失败: '+url));};
   document.head.appendChild(s);
  });
  packChunkPending.set(url,p.catch(e=>{packChunkPending.delete(url);throw e}));p=packChunkPending.get(url);
 }
 return p;
}
;
function arrange(items){
 const replace=['studio_true_potted_plant_04','studio_false_mint_potted-pink-hydrangea','natural_花房_月季陶盆','f889_','f896_','f903_','f910_','v22_左栋中厨餐椅','f922_','f929_']
 replace.push('kit1798438452554_书桌','f621_','f657_')
 const room=items.filter(o=>o.name!=='右栋客厅电视柜'&&!replace.some(k=>o.group?.startsWith(k)))
 function position(o,x,z,r){
  o.center[0]=x
  o.center[2]=z
  o.rot=o.rotation=r
 }
 for(const o of room){
  switch(o.group){
   case 'combo_右栋客厅电视墙':position(o,o.name.endsWith('柜')?4.55:4.41,4.05,180);break
   case 'decor_wicker_basket_01':position(o,4.60,4.36,-90);o.center[1]=.62;break
   case 'decor_ikea_39442484':position(o,8.94,4.05,90);break
   case 'decor_ikea_09551610':position(o,7.22,2.76,24);break
   case 'decor_chair_north':position(o,7.22,5.52,156);break
   case 'natural_右栋客厅_竹编吊灯':o.center[0]+=.55;break
   case 'studio_false_side_table_01':position(o,7.755,3.78,0);break
   case 'studio_false_side_table_01_small':position(o,7.81,4.31,0);break
   case 'f795_右栋地毯':position(o,7.51,4.05,0);break
  }
 }
 function add(id,key,x,z,y=0,r=0,scale=1){
  const a=cc0Meta.get(key),s=a.size_mm,size=[s.w,s.h,s.d].map(n=>n*scale/1000)
  const group='layout294_'+id
  room.push({group,id:group,name:a.name_zh,assetKey:key,assetCategory:a.category,assetFile:a.file,assetCredit:a.credit,assetLicense:a.license,assetPivot:'bottom',assetScale:scale,level:1,category:'furniture',center:[x,y+size[1]/2,z],size,rot:r,rotation:r,mat:0,color:'#ada182',shape:'box'})
 }
 add('eastPlant','ikea_40610607',15.43,2.49)
 add('westPlant','ikea_30615276',8.95,2.43)
 add('desk','ikea_80610747',5.19,2.56,.745)
 add('study','ikea_10606273',5.65,2.61)
 add('console','ikea_90586638',4.60,4.05,0,-90)
 add('bedEast','mint_upholstered-queen-bed',22.56,11.58,0,180)
 add('bedWest','mint_wooden-platform-bed',1.10,3.85,0,-90)
 add('tv','ikea_50621002',4.60,3.50,.56)
 add('court','ikea_70610601',10.56,3.10,-.10)
 add('sunroom','ikea_80600885',23.75,7.89,-.1)
 add('sunroomPalm','ikea_00615225',23.91,5.67,-.1)
 add('herbs','ikea_60610748',21.76,6.71,.65)
 add('bedroom','potted_plant_01',3.69,2.42)
 add('eastCabinet','ikea_50600863',15.12,4.42,.71)
 const chairs=[[21.62,2.79,0],[22.38,2.79,0],[21.62,4.13,180],[22.38,4.13,180],[20.91,3.46,-90],[23.09,3.46,90],[21.76,6.06,0],[21.76,7.36,180]]
 chairs.forEach(([x,z,r],i)=>add('dining'+i,'ikea_00457235',x,z,i>=6?-.10:0,r))
 const rack='natural_花房_北墙攀援花架'
 for(const o of room){
  if(o.group===rack&&!o.cyl&&o.size[0]>1){
   o.size[2]=.32
   o.center[2]=8.18
  }
 }
 add('rackA','ikea_80610747',21.06,8.17,.643)
 add('rackB','ikea_40615271',21.62,8.17,.643)
 add('rackC','ikea_60610748',21.49,8.17,1.143)
 add('rackD','ikea_50600863',21.04,8.17,1.643,0,.78)
 add('rackE','mint_potted-pink-hydrangea',21.64,8.17,1.643,0,.72)

 // R1-03 右栋客厅自然风实体家具
 for(let i=room.length-1;i>=0;i--) if(/^f802_右栋客厅茶几|^decor_ikea_39442484|^decor_chair_north/.test(room[i].group||'')) room.splice(i,1)
 add('r1Sofa','ikea_99508863',7.15,4.92,0,180,.92)
 add('r1Coffee','coffee_table_round_01',7.15,4.02,0,0,.82)
 add('r1Chair','ikea_09551610',8.45,3.20,0,-90,.9)
 add('r1Plant','ikea_40615271',8.80,5.45,0,0,.86)
 add('r1Lamp','ikea_00585921',5.18,5.38,0,0,.9)
 return room.filter(o=>o.group!==rack||!o.cyl)
}
function restyle(list){
 const removed=['a1270_','a1086_','c17.5_','c7_','natural_左栋客厅_阅读落地灯','f807_']
 const room=list.filter(o=>!removed.some(p=>o.group?.startsWith(p)))
 for(const o of room){
  if(o.group==='combo_右栋客厅电视墙')o.center[0]-=.02
  if(o.group==='studio_true_modern_coffee_table_01')o.center[0]=16.70
  if(o.group==='studio_false_side_table_01')o.center[0]=7.164
  if(o.group==='studio_false_side_table_01_small')o.center[0]=7.109
 }
 function put(key,x,z,rotation,y=0){
  const a=cc0Meta.get(key),{w,h,d}=a.size_mm
  const group='decor_'+key
  room.push({id:group,group,category:'furniture',level:1,assetKey:key,name:a.name_zh,assetCategory:a.category,assetLicense:a.license,assetCredit:a.credit,assetFile:a.file,shape:'box',color:'#c0af99',mat:0,rotation,rot:rotation,center:[x,y+h/2000,z],size:[w/1000,h/1000,d/1000],assetPivot:'bottom',assetScale:1})
 }
 put('ikea_69489639',17.915,3.79,90)
 put('ikea_39442484',5.979,4.04,-90)
 put('ikea_40594754',16.52,2.59,-12)
 put('ikea_09551610',7.46,2.58,14)
 const chair=room.find(o=>o.group==='kit1798438415794_休闲椅')
 if(chair){
  put('ikea_40594754',chair.center[0],chair.center[2],-168)
  const extra=room.at(-1)
  extra.group=extra.id='decor_chair_north'
 }
 put('ikea_00585921',15.245,5.17,0)
 put('ceramic_vase_04',15.1,3.72,0,.71)
 put('wicker_basket_01',9.46,4.30,90,.42)
 return room.filter(o=>o.group!=='kit1798438415794_休闲椅')
}
const sceneCache=new Map(), textures29=new Map()
function resource(file){
 if(packed[file])return 'data:'+(file.endsWith('.jpg')?'image/jpeg':'model/gltf-binary')+';base64,'+packed[file]
 return new URL(file,location.href).href
}
function sceneFile(file){
 if(!sceneCache.has(file))sceneCache.set(file,ensurePacked(file).then(()=>new THREE.GLTFLoader().loadAsync(resource(file))).catch(e=>{sceneCache.delete(file);throw e}))
 return sceneCache.get(file)
}
function surface(file,color=false){
 if(!textures29.has(file)){
  const tex=new THREE.TextureLoader().load(resource(file))
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping
  tex.anisotropy=4
  if(color)tex.encoding=THREE.sRGBEncoding
  textures29.set(file,tex)
 }
 return textures29.get(file)
}
function design29(left,objects){
 const key=left?'f821_左栋客厅茶几':'f802_右栋客厅茶几'
 const old=objects.find(o=>o.group===key)
 if(!old)return objects
 const [x,,z]=old.center
 const list=objects.filter(o=>o.group!==key)
 function asset(id,px,pz,bottom,scale){
  const meta=cc0Meta.get(id.split('@')[0].replace('_small','')),{w,h,d}=meta.size_mm
  const size=[w,h,d].map(n=>n*scale/1000)
  const group='studio_'+left+'_'+id
  list.push({id:group,group,name:meta.name_zh,level:1,category:'furniture',assetCategory:meta.category,
   center:[px,bottom+size[1]/2,pz],size,rotation:old.rotation||0,rot:old.rotation||0,
   shape:'box',color:'#b59472',mat:0,assetKey:meta.key,assetFile:meta.file,assetScale:scale,
   assetPivot:'bottom',assetLicense:'CC0',assetLoaded:false})
 }
 if(left)asset('modern_coffee_table_01',x,z,.015,1)
 else{
  asset('side_table_01',x,z-.27,.015,1)
  asset('side_table_01_small',x,z+.24,.015,.8)
 }
 const pot=left?'p17.5_窗前盆栽':'p7_窗前盆栽'
 const plant=list.find(o=>o.group===pot)
 if(plant)asset(left?'potted_plant_04':'mint_potted-pink-hydrangea',plant.center[0],plant.center[2],0,left?4:1.15)
 if(left){
  asset('ceramic_vase_03',13.25,4.1,.396,.8)
  const beds=list.filter(o=>o.group==='v6_陶盆花境'&&o.cyl&&o.size[1]>.35)
  if(beds.length===3){
   for(const [index,bed] of beds.entries()){
    const [px,py,pz]=bed.center
    asset((index===2?'mint_potted-mint-plant':'mint_potted-pink-hydrangea')+'@'+index,px,pz,py-bed.size[1]/2,index===2?1.25:.95)
   }
   return list.filter(o=>o.group!==pot&&o.group!=='v6_陶盆花境')
  }
 }
 return list.filter(o=>o.group!==pot)
}
let renderer29
function finish32(T,renderer,camera,scene,button){
 const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
 const u={rgb:{value:rt.texture},depth:{value:rt.depthTexture},px:{value:new T.Vector2()},gain:{value:1},blur:{value:0}}
 const material=new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;
 uniform sampler2D rgb,depth;
 uniform vec2 px;
 uniform float gain,blur;
 float dist(vec2 p){return 1.625/(65.-texture2D(depth,p).x*64.975);}
 void main(){
 float z=dist(v);
 vec3 c=texture2D(rgb,v).rgb;
 float ao=0.;
 float b=blur*smoothstep(4.,10.,z);
 vec2 dir=vec2(.86,.51);
 for(int i=0;i<12;i++){
 float t=(float(i)+1.)/12.;
 vec2 d=dir*px*clamp(.105/(z*px.y),4.,48.)*t;
 float a=z-dist(v+d),f=z-dist(v-d);
 float cavity=smoothstep(.009,.075,a+f);
 ao+=cavity*(1.-smoothstep(.12,.48,max(abs(a),abs(f))));
 if(b>0.)c+=texture2D(rgb,v+dir*t*b*px*5.).rgb;
 dir=mat2(-.737,.676,-.676,-.737)*dir;
 }
 if(b>0.)c/=13.;
 c*=gain*(1.-.48*ao/12.)*(1.-.19*dot(v-.5,v-.5));
 c=c*(1.+.24*c)/(1.+.54*c);
 gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
 }`})
 const plane=new T.PlaneGeometry(2,2)
 post.add(new T.Mesh(plane,material))
 let active=renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture')
 button('原景 / 精修',()=>active=!active)
 button('远景虚化',()=>u.blur.value=1-u.blur.value)
 button('曝光 ±',()=>u.gain.value=u.gain.value===1?1.23:u.gain.value>1?.8:1)
 return {dispose(){rt.dispose();plane.dispose();material.dispose()},draw(){
 if(!active)return renderer.render(scene,camera)
 const {width:w,height:h}=renderer.domElement
 rt.setSize(w,h);u.px.value.set(1/w,1/h)
 renderer.setRenderTarget(rt)
 try{renderer.render(scene,camera)}finally{renderer.setRenderTarget(null)}
 renderer.render(post,flat)
 }}
}

async function studio(){if(window.HS_VIEW_DETAIL){walkEntranceView();msg("精细模型按漫游空间加载");return;}
 const T=THREE
 const MATERIALS=window.HOMESTUDIO_MATERIALS||{materials:[],defaults:{}}; const byId=Object.fromEntries((MATERIALS.materials||[]).map(m=>[m.materialId,m]));
 await initCC0Pack()
 const pane=document.createElement('div')
 pane.style='position:fixed;inset:0;background:#eee7dc;z-index:999999;touch-action:none'
 document.body.append(pane)
 const bar=document.createElement('div')
 bar.style='position:absolute;left:3%;bottom:4%;right:3%;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px;background:#fffaf1ed;border-radius:14px;color:#45372a'
 pane.append(bar)
 const label=document.createElement('strong')
 bar.append(label)
 label.textContent='正在读取材质…'
 let alive=true,cleanup
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.025,65)
 let fx,flagstoneTexture=null,solarSelect=null;function close(){window.previewOpen=false;fx?.dispose();flagstoneTexture?.dispose();
  if(typeof cleanup==='function')cleanup()
  alive=false
  pane.remove()
  scene.traverse(o=>{if(o.userData.studioMesh){o.geometry.dispose();o.material.dispose()}})
 }
 function button(text,fn){
  const el=document.createElement('button')
  el.textContent=text
  el.style='width:auto;margin:0;padding:8px 12px'
  el.onclick=fn
  bar.append(el)
 }
 button('返回编辑',close)
 try{
 const renderer=renderer29??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.outputEncoding=T.sRGBEncoding; renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.0
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 const canvas=renderer.domElement
 canvas.style='display:block;width:100%;height:100%;cursor:grab'
 pane.prepend(canvas)
 scene.background=new T.Color(0xe6eff4)
 const cx=12.25
 const light=new T.DirectionalLight(0xfff2dc,.54)
 const time=document.createElement('span')
 function setTime(index){
  renderer.shadowMap.needsUpdate=true;chooseSun(index)
  $('tm').value=index;if(solarSelect)solarSelect.value=String(index)
  const sun=sun9(index)
  time.textContent=sun.title
  light.position.set(cx,0,6).addScaledVector(new T.Vector3(...sun.dir),28)
  light.intensity=sun.h>0?.33+.36*sun.dir[1]:0
  light.color.set(sun.dir[1]<.5?0xffdfba:0xfff4e6)
  fill.intensity=index===20?1.2:.2
  const factor=+$('lampIntensity').value
  sky.intensity=index===20?.54*factor:.64
  sky.color.set(index===20?0xffe6ca:0xfff9ee)
  for(const lamp of lamps)lamp.intensity=index===20?1.12*factor:0
  scene.background.set(index===20?0x243347:0xe6eff4)
 }
 function preset(slot){setTime(Math.min(3,Math.floor(solarIndex/5))*5+slot)}
 light.target.position.set(cx,0,6)
 light.castShadow=true
 light.shadow.mapSize.set(3072,3072)
 Object.assign(light.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.05,far:55})
 light.shadow.normalBias=.009
 const sky=new T.HemisphereLight(0xfff9ee,0xe1c7b0,.54)
 scene.add(light,light.target,sky)
 const lamps=[]
 function makeFlagstoneTexture(){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;const ctx=canvas.getContext('2d'),scale=1024/2.4;
  ctx.fillStyle='#8f7867';ctx.fillRect(0,0,1024,1024);
  const palette=['#b68d70','#aa8067','#c09a7d','#ad826b','#bb9277','#a97b62','#c5a083'];
  const bands=[{y:0,h:.8,w:[.8,1.2,.4]},{y:.8,h:.4,w:[.4,.8,.8,.4]},{y:1.2,h:.8,w:[1.2,.8,.4]},{y:2,h:.4,w:[.8,.4,.8,.4]}];let n=0;
  for(const band of bands){let x=0;for(const w of band.w){const inset=.012,px=(x+inset)*scale,py=(band.y+inset)*scale,pw=(w-2*inset)*scale,ph=(band.h-2*inset)*scale;
    const color=palette[(n*5+2)%palette.length];ctx.fillStyle=color;ctx.fillRect(px,py,pw,ph);
    ctx.save();ctx.beginPath();ctx.rect(px,py,pw,ph);ctx.clip();
    for(let k=0;k<34;k++){const xx=px+((k*73+n*19)%Math.max(1,pw)),yy=py+((k*47+n*31)%Math.max(1,ph));ctx.strokeStyle=k%2?'rgba(78,55,42,.055)':'rgba(255,239,218,.075)';ctx.lineWidth=1+(k%3);ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(Math.min(px+pw,xx+pw*.12),Math.min(py+ph,yy+ph*.06));ctx.stroke();}
    ctx.restore();ctx.strokeStyle='rgba(91,67,52,.22)';ctx.lineWidth=2;ctx.strokeRect(px,py,pw,ph);x+=w;n++;}}
  const tex=new T.CanvasTexture(canvas);tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;tex.encoding=T.sRGBEncoding;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.needsUpdate=true;return tex;
 }
 flagstoneTexture=makeFlagstoneTexture();
 for(const o of model.objects.filter(o=>/lamp|lantern|ikea_00405048|ikea_00585921/.test(o.assetKey||''))){
  const lamp=new T.PointLight(0xffdbaf,0,4.5)
  lamp.position.fromArray(o.center)
  if(o.assetKey.startsWith('ikea_'))lamp.position.y+=o.size[1]*.32
  if(o.assetKey.includes('ceiling'))lamp.position.y-=.43
  lamps.push(lamp);scene.add(lamp)
 }
 const fill=new T.PointLight(0xffe1bb,.24,6)
 fill.position.set(cx,2.6,5.6)
 scene.add(fill)
 bar.append(time)
 const solarLabel=document.createElement('span');solarLabel.textContent='四季 / 时刻';solarLabel.style='font-size:12px;color:#65584a';bar.append(solarLabel)
 solarSelect=document.createElement('select');solarSelect.style='width:auto;padding:8px';for(const opt of $('tm').options){const copy=new Option(opt.textContent,opt.value);copy.disabled=opt.disabled;solarSelect.add(copy)}solarSelect.value=String(solarIndex);solarSelect.onchange=()=>setTime(+solarSelect.value);bar.append(solarSelect)
 button('上午 8 点',()=>preset(1))
 button('下午 4 点',()=>preset(3))
 button('夜间会客',()=>{lightMode(20,1.05);setTime(20)})
 button('夜间休闲',()=>{lightMode(20,.79);setTime(20)})
 setTime(solarIndex)
 const objects=model.objects
 const pending=[]
 for(const o of objects){
  const left=o.center?.[0]>=14.74
  if(o.assetKey&&cc0Meta.has(o.assetKey)&&hsDetailAllowed(o)){
   pending.push(sceneFile(cc0Meta.get(o.assetKey).file).then(gltf=>{
    const root=gltf.scene.clone(true)
    const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
    const scale=Math.min(...size.toArray().map((n,i)=>o.size[i]/n))
    const pivot=new T.Group()
    root.position.sub(center)
    pivot.add(root)
    pivot.scale.setScalar(scale)
    pivot.position.fromArray(o.center)
    pivot.rotation.y=-T.MathUtils.degToRad(o.rotation||0)
    pivot.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
    scene.add(pivot)
   }))
   continue
  }
  const data=geometry(o)
  if(!data.length)continue
  const points=[],normals=[],uv=[]
  const wall=cc0WallSide(o),floor=o.category==='floor'&&o.mat===2,floorStone=o.category==='floor'&&o.mat===16
  const fabric=/沙发|地毯|窗帘|靠垫|坐垫/.test(o.name)
  const wood=floor||/木|矮柜|边柜|茶几|餐桌/.test(o.name)
  const glass=o.category==='glass'
  const materialId=wall?(window.HOMESTUDIO_WALL_MATERIAL_ID?window.HOMESTUDIO_WALL_MATERIAL_ID(o,MATERIALS):MATERIALS.defaults.wall):(floorStone?MATERIALS.defaults.floor:(o.category==='floor'?MATERIALS.defaults.floor:MATERIALS.defaults.ceiling)); const material=byId[materialId]||{}; const opts={color:material.baseColor||o.color||'#eee8dc',side:T.DoubleSide,roughness:material.roughness??.85,metalness:material.metalness??0}
  if(floorStone)opts.map=flagstoneTexture
  if(glass)Object.assign(opts,{transparent:true,opacity:.14,depthWrite:false})
  const textureKey=wall&&o.wallTextureKey
  if(o.category==='wall')opts.color=material.baseColor||'#F2F0E8'
  const maps=cc0WallMeta.get(textureKey)?.maps
  if(maps)Object.assign(opts,{map:surface(maps.diff,true),normalMap:surface(maps.nor),roughnessMap:surface(maps.arm),normalScale:new T.Vector2(.28,.28),color:wall==='left'?'#fffdf8':'#fff2dc'})
  else if(wood||fabric){
   const base=fabric?'linen':'oak'
   Object.assign(opts,{map:surface(base+'.jpg',true),normalMap:surface(base+'_nor_gl.jpg'),roughnessMap:surface(base+'_rough.jpg'),normalScale:new T.Vector2(.35,.35)})
   if(fabric)opts.color=left?'#f9ebdd':'#f2daba'
   if(wood&&!floor)opts.color=left?'#946751':'#ffe4bb'
  }
  for(let i=0;i<data.length;i+=6){
   const [x,y,z,nx,ny,nz]=data.slice(i,i+6)
   points.push(x,y,z);normals.push(nx,ny,nz)
   const unit=floorStone?2.4:fabric?.45:wall?2:1.2
   uv.push((Math.abs(nx)>.65?z:x)/unit,(Math.abs(ny)>.65?z:y)/unit)
  }
  const geo=new T.BufferGeometry()
  for(const [key,array,count] of [['position',points,3],['normal',normals,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(array,count))
  const mat=new T.MeshStandardMaterial(opts)
  // Color stays in sRGB. The renderer performs the single output conversion.
  if(o.category==='wall'&&!maps){
   const sand=surface('textures/white_stucco_diff.jpg',true)
   mat.onBeforeCompile=shader=>{
    shader.uniforms.grainMap={value:sand}
    shader.vertexShader='varying vec3 world29;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n world29=position;')
    shader.fragmentShader='varying vec3 world29; uniform sampler2D grainMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 p=world29;
     bool outside=p.x<-.09||p.x>24.59||p.z>12.6||(p.z>11.64&&p.x<18.49)||p.z<1.71||
      (p.x>9.8&&p.x<14.7&&p.z<7.4)||(p.x>20.35&&p.z<.72)||
      (p.x>6.6&&p.x<9.8&&p.y>3.59&&p.z<6.1)||(p.x>20.26&&p.y>3.62&&p.z<8.7);
     if(outside){
      vec2 coord=abs(dFdx(p.x))+abs(dFdy(p.x))<abs(dFdx(p.z))+abs(dFdy(p.z))?p.zy:p.xy;
      float grit=texture2D(grainMap,coord*1.8).r;
      diffuseColor.rgb=vec3(.913,.905,.863)*(.92+.12*grit);
     }
    `)
   }
  }
  if(fabric||wood)mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
    '#include <map_fragment>\n float tone=dot(sampledDiffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=diffuse*clamp(pow(tone,'+(fabric?'0.42':'0.55')+')*1.65,0.28,1.3);'+
    (floor?'vec2 edge=abs(fract(vUv*vec2(2.,1.))-.5); diffuseColor.rgb*=1.-.25*smoothstep(.496,.5,max(edge.x,edge.y));':''))
  }
  mat.customProgramCacheKey=()=>[fabric,wood,floor,floorStone,o.category==='wall',!!maps].join()
  const mesh=new T.Mesh(geo,mat)
  mesh.userData.studioMesh=true
  mesh.receiveShadow=!glass
  mesh.castShadow=!glass&&o.mat!==11
  scene.add(mesh)
 }
 await Promise.all(pending)
 if(!alive)return
 label.textContent='全屋漫游'
 let yaw=-.49,pitch=-.23
 camera.position.set(15.5,1.48,6.42)
 if(mode==='walk')camera.position.fromArray(eye)
 const views=[["妹妹家 · 沙发",5.19,1.54,6.04,-1.02,-0.22],["妹妹家 · 电视",8.24,1.48,5.13,1.24,-0.14],["左栋客厅",15.6,1.52,6.4,-0.49,-0.23],["左栋餐厅",19.47,1.58,4.66,-1.17,-0.25],["花房",20.55,1.48,5.39,-2.31,-0.25],["天井",13.89,1.55,5.85,0.85,-0.18],["右栋前卧",3.52,1.5,5.45,0.91,-0.21],["左栋后卧",20.73,1.5,9.35,-2.4,-0.26]]
 const locations=document.createElement('select')
 locations.style='width:auto;padding:8px'
 views.forEach(([title],i)=>locations.add(new Option(title,i)))
 function goTo(index){
  const [,x,y,z,a,b]=views[index]
  camera.position.set(x,y,z);yaw=a;pitch=b
 }
 locations.onchange=()=>goTo(+locations.value)
 bar.append(locations)
 if(mode!=='walk')goTo(0)
 else locations.selectedIndex=-1
 camera.rotation.order='YXZ'
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw-=e.movementX*.004;pitch=T.MathUtils.clamp(pitch-e.movementY*.004,-1.4,1.4)}}
 canvas.onwheel=e=>{camera.position.x-=Math.sin(yaw)*Math.sign(e.deltaY)*-.18;camera.position.z+=Math.cos(yaw)*Math.sign(e.deltaY)*.18}
 const keys=new Set()
 const keyHandler=e=>{
  if(e.type==='keyup')keys.delete(e.code)
  else if(e.code==='Escape')close()
  else keys.add(e.code)
  e.stopImmediatePropagation()
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,keyHandler,true)
 cleanup=()=>{for(const type of ['keydown','keyup'])window.removeEventListener(type,keyHandler,true)}
 button('回到天井',()=>{camera.position.set(12.25,1.42,2.6);yaw=Math.PI;pitch=-.12})
 bar.append('WASD 移动 · Q/E 升降 · 拖动环视')
 fx=finish32(T,renderer,camera,scene,button)
 button('保存画面',()=>{const link=document.createElement('a');link.download='双栋住宅-'+time.textContent+'.png';link.href=canvas.toDataURL();link.click()})
 window.previewOpen=true
 let last=performance.now()
 canvas.title='滚轮前后移动'
 function draw(){
  if(!alive){light.shadow.dispose();return}
  if(camera.aspect!==innerWidth/innerHeight||!canvas.dataset.drawn){
   canvas.dataset.drawn='1'
   renderer.setSize(innerWidth,innerHeight,false)
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  }
  const now=performance.now(),dt=Math.min(.12,(now-last)/1000)*2
  last=now
  const axis=(a,b)=>dt*(Number(keys.has('Key'+a))-Number(keys.has('Key'+b)))
  const forward=axis('W','S'),right=axis('D','A')
  camera.position.x+=right*Math.cos(yaw)-forward*Math.sin(yaw)
  camera.position.z-=right*Math.sin(yaw)+forward*Math.cos(yaw)
  camera.position.y+=axis('E','Q')
  camera.rotation.set(pitch,yaw,0,'YXZ')
  fx.draw()
  requestAnimationFrame(draw)
 }
 draw()
 }catch(err){label.textContent='预览失败 '+err.message;console.error(err)}
}

function upstairs({room,add,move,remove}){
 const floor=3.6, terrace=3.45
 const exists=group=>room.some(o=>o.group===group)
 function chair(group,id,x,z,angle){
  if(!exists(group))return
  remove(group)
  add(id,'ikea_00457235',x,z,floor,angle)
 }

 // 西侧前卧与双人工作区。两座沿窗并排，避开侧面露台门。
 if(exists('j5_主床1800')){
  remove('j5_主床1800')
  add('upperWestBed','mint_wooden-platform-bed',1.15,3.89,floor,-90)
 }
 const desk='v22_右栋衣帽间_双人书桌'
 if(exists(desk)){
  remove(desk+'_椅子')
  add('upperDeskA','ikea_00457235',4.98,2.95,floor,180)
  add('upperDeskB','ikea_00457235',5.88,2.95,floor,180)
  move(desk+'_台灯1',-.57,-.74)
 }

 // 北向客房与中卧。保留原床和定制收纳，灯座退回桌面。
 chair('v22_右栋北向客房_备用书桌_椅子','upperGuestChair',3.12,10.81,-90)
 if(exists('j2_书桌')){
  move('j2_书桌',0,.05)
  move('v22_儿童房书桌_任务灯',.21,.05)
  chair('j3_书椅','upperChildChair',12.39,8.42,180)
 }
 move('v22_儿童房_北墙短衣柜',-.035,0)

 // 东侧工作室，沙发背后留出书架使用空间，圆几向坐席靠拢。
 if(exists('j18_双人沙发')){
  remove('j18_双人沙发')
  add('upperSofa','ikea_99508863',16.36,6.04,floor+.02,-90)
  move('j20_小圆几',-.18,.06)
 }
 chair('j17_书椅','upperStudioChair',17,4.48,180)

 // 东侧后卧。保留入户、衣柜开门和双条窗区域。
 if(exists('j14_床头柜')){
  remove('j14_床头柜')
  add('upperNightstand','side_table_01',23.78,12.11,floor,0)
 }

 // 两侧露台低于室内 150 mm。落地盆栽沿边，楼梯过道和门前留空。
}

function downstairs({room,add,move,remove}){
  // 天井至西厨的通道沿餐桌西端绕行，东端留出操作面。
  remove('combo_右栋西厨餐桌与桌面装饰')
  add('westDining','ikea_70294339',12.02,9.42,0,0)
  move('natural_右栋餐厅_纸灯笼',0,.21)
  for(const [row,z,r] of [['south',8.76,0],['north',10.08,180]]){
    for(const [side,x] of [['west',11.68],['east',12.36]]){
      add('diningWest_'+row+side,'ikea_00457235',x,z,0,r)
    }
  }
  add('westDiningBowl','wicker_basket_01',12.02,9.42,.74,0)
  add('westDiningHerbs','ikea_80610747',14.21,7.92,.91,0)

  // 原床头柜分组包含枕头。新床自带床品，整组换柜，原灯具随台面升高。
  const cabinets=[
    ['f627_右栋床头柜','westFront',.48,2.66,-90],
    ['f663_左栋床头柜','eastLeft',21.37,12.08,180],
    ['f669_左栋床头柜','eastRight',23.75,12.08,180]
  ]
  for(const [group,id,x,z,angle] of cabinets){
    remove(group)
    add(id+'Nightstand','ikea_50219609',x,z,0,angle)
  }
  for(const o of room){
    if(o.group==='fl1_花房栋床头灯' ||
       (o.group==='bed1611_床头灯与挂画' && Math.abs(o.center[0]-.48)<.01 &&
        Math.abs(o.center[2]-2.66)<.01 && o.size[1]<.4)){
      o.center[1]+=.10
    }
  }
  // 后卧为窄床，保留原宽度和两侧灯具。
  add('westRearReading','ikea_00405048',2.87,11.07,0,0)
}

function startWorkspace(){
 const panel=document.querySelector('.panel')
 const room=$('room7'), original=$('object'), library=$('library7')
 const sections=[...panel.children]
 const head=sections.find(o=>o.textContent==='日照与灯光')
 const settings=sections.slice(sections.indexOf(head)).filter(o=>o.id!=='saveDock26')
 const details=$('apply').closest('details')
 const batch=$('qty7').closest('details')
 const controls=$('map').previousElementSibling
 const roomActions=$('room7').closest('label').nextElementSibling
 const save=$('saveDock26')
 const archive=document.createElement('div')
 archive.hidden=true
 archive.append(...sections)
 panel.append(archive)
 panel.insertAdjacentHTML('afterbegin',`
 <div id="spaceBar">
  <div class="flexLine" id="address"><button id="floorEdit">平面布置</button></div>
  <div id="tabs"><button data-section="placed">已摆放</button><button data-section="store">家具与植物</button><button data-section="tools">场景设置</button></div>
  <div class="flexLine" id="finder"><input id="query" type="search" placeholder="搜索名称、系列或货号"><select id="family" aria-label="分类"></select></div>
 </div>
 <div id="browse">
  <div id="results"></div>
  <div id="tools" hidden></div>
 </div>
 <div id="inspector">
  <div class="flexLine"><b id="activeName"></b><button id="undoHere">撤销</button></div>
  <div id="editHere">
   <div class="flexLine" id="quickEdit">
    <button id="moveHere" class="primary">移动</button>
    <button id="minusRot">↶ 45°</button><button id="plusRot">↷ 45°</button>
    <button id="copyHere">复制</button><button id="eraseHere">删除</button>
   </div>
  </div>
 </div>`)
 $('address').prepend(room)
 room.setAttribute('aria-label','当前布置空间')
 $('editHere').append(details)
 $('inspector').prepend($('msg'))
 $('inspector').insertBefore($('read9'),$('editHere'))
 panel.append(save)
const tools=$('tools')
ols=$('tools')
 tools.append($('entrance'),$('stairs'),$('map'))
 for(const item of settings)if(item.id!=='msg'&&!item.classList.contains('hide'))tools.append(item)
 const tourButton=archive.querySelector('[onclick="studio()"]')
 tools.prepend(tourButton.nextElementSibling,tourButton)
 const sizeOptions=$('cc0PlantScale').closest('label')
 batch.append(sizeOptions)
 tools.append(batch)
 const scene=document.querySelector('.scene')
 const preview=document.createElement('button')
 preview.textContent='光影实景'
 preview.onclick=()=>studio()
 scene.querySelector('.toolbar').append(preview)
 const families=['全部','家具','灯具','植物','家电','卫浴','软装','其他']
 for(const name of families)$('family').add(new Option(name,name))
 const family=text=>{
  const s=String(text||'');
  if(/冰箱|洗衣机|电视|空调|烤箱|咖啡机|家电/i.test(s))return '家电';
  if(/吊灯|吸顶灯|落地灯|台灯|照明|lamp|lantern/i.test(s))return '灯具';
  if(/卫浴|马桶|淋浴|浴缸|龙头|花洒|洗手盆|bath|toilet|shower|faucet/i.test(s))return '卫浴';
  if(/植物|盆栽|绿植|花卉|绣球|蕨类|橄榄|月季|灌木|藤蔓|plant|flower|shrub|tree/i.test(s) && !/花瓶|花器|花盆|vase|planter/i.test(s))return '植物';
  if(/花瓶|花器|花盆|摆件|装饰|收纳篮|藤编|抱枕|地毯|窗帘|挂画|镜|瓶|篮|软装|vase|decor|basket|pillow/i.test(s))return '软装';
  if(/沙发|扶手椅|餐椅|椅|凳|床|衣柜|柜|书架|桌|茶几|边几|衣架|sofa|chair|bed|wardrobe|cabinet|bookcase|table|desk|shelf/i.test(s))return '家具';
  return '其他';
 }
 const state={tab:'placed',stamp:'',base:[],catalog:[]}
 const targetRoom=()=>{const r=window.HS_WORLD_CONTEXT?.get();if(!r)throw Error("请选择正式空间");const b=r.bounds,c=r.center||[(b[0]+b[1])/2,(b[2]+b[3])/2];return [c[0],c[1],r.level||1]}
 function roomIndex(x,z,l){const r=window.HS_WORLD_CONTEXT?.at(x,z,l);return r?model.rooms.findIndex(m=>m.id===r.id):-1}
 function centerGroup(g){const r=window.HS_WORLD_CONTEXT?.owner(g[0]);return r?model.rooms.findIndex(m=>m.id===r.id):-1}
 function viewPlan(){
  const [x,z,l]=targetRoom()
  travel=null;setmode('top');level=l;target=[x,l===2?3.6:0,z]
  dist=Math.max(7,6.6*cv.clientHeight/cv.clientWidth)
  $('roof').checked=false;$('cut').checked=true;$('drop7').checked=false;$('furniture').checked=true;updateUI()
 }
 function selectRoom(){
  selected='';original.value='';$('drop7').checked=false
  if(mode==='top')viewPlan()
  else if(mode==='walk'){const r=model.rooms[room.selectedIndex];if(r?.id)window.HS_WORLD_CONTEXT?.select(r.id)}
  else viewPlan()
  reset()
 }
 room.onchange=selectRoom
 $('floorEdit').onclick=viewPlan
 function reset(){
  $('query').value='';$('family').selectedIndex=0
  $('browse').scrollTop=0
  refresh()
 }
 function tab(name){
  state.tab=name
  for(const el of $('tabs').children)el.classList.toggle('current',el.dataset.section===name)
  $('results').hidden=$('finder').hidden=name==='tools'
  $('tools').hidden=name!=='tools'
  reset()
 }
 for(const el of $('tabs').children)el.onclick=()=>tab(el.dataset.section)
 for(const el of [$('query'),$('family')])el.oninput=()=>{refresh();$('browse').scrollTop=0}
 function inspect(){
  const g=groups[selected],valid=g?.length&&g.every(o=>o.category==='furniture'&&o.center)
  $('editHere').hidden=!valid
  $('read9').hidden=!valid
  $('activeName').textContent=valid?g[0].name:'选择物件或添加素材'
  $('undoHere').disabled=!undo7.length
  $('eraseHere').disabled=FIXED_GROUPS25.has(selected)
  if(valid){
   const real=!!g[0].assetKey
   for(const id of ['ec','ew','el'])$(id).closest('label').hidden=real
   $('uniformScale').hidden=!real
   if(real&&document.activeElement!==$('scaleHere'))$('scaleHere').value=g[0].assetScale||1
  }
 }
 function showItems(){
  const rows=[]
  for(const [key,g] of Object.entries(groups)){
   const o=g[0]
   if(!g.every(p=>p.category==='furniture'&&p.center&&p.size))continue
   if(!$('allSpaces').checked&&window.HS_WORLD_CONTEXT?.owner(o)?.id!==window.HS_WORLD_CONTEXT?.get()?.id)continue
   rows.push({key,name:o.name||key,meta:cc0Meta.get(o.assetKey),g})
  }
  return rows
 }
 $('finder').insertAdjacentHTML('afterend','<label id="scopeAll"><input id="allSpaces" type="checkbox">查看全屋物件</label>')
 $('allSpaces').onchange=refresh
 function refresh(){
  inspect()
  $('scopeAll').hidden=state.tab!=='placed'
  if(state.tab==='tools')return
  const placed=state.tab==='placed'
  const rows=placed?showItems():state.catalog
  const dest=$('results'),fragment=document.createDocumentFragment()
  const term=$('query').value.toLowerCase().trim(),filter=$('family').value
  for(const row of rows){
   const {key,name,g,meta}=row
   const search=[name,key,meta?.series,meta?.category,meta?.room_hint].join(' ').toLowerCase()
   if(!search.includes(term)||filter!=='全部'&&family(name+' '+(meta?.category||''))!==filter)continue
   const button=document.createElement('button')
   button.className='itemCard'+(placed&&selected===key?' chosen':'')
   const icon=document.createElement(meta?'img':'span')
   if(meta){icon.loading='lazy';icon.alt='';ensurePacked(meta.thumb).then(()=>{icon.src=resource(meta.thumb)}).catch(()=>{icon.textContent=family(name)})}
   else icon.textContent=family(name)
   const text=document.createElement('div'),label=document.createElement('strong'),info=document.createElement('small')
   label.textContent=name
   const dims=g?rect9(g,g[0].rotation||0).v:[meta.size_mm.w,meta.size_mm.d,meta.size_mm.h]
   info.textContent=(placed&&$('allSpaces').checked?model.rooms[centerGroup(g)]?.name+' · ':'')+dims.join(' × ')+' mm'
   text.append(label,info)
   const action=document.createElement('b')
   action.textContent=placed?(selected===key?'✓':'›'):'+'
   button.append(icon,text,action)
   button.onclick=async()=>{
    if(placed){
     original.value=key;choose()
     const r=window.HS_WORLD_CONTEXT?.owner(g[0]);if(r)window.HS_WORLD_CONTEXT.select(r.id,false)
     viewPlan();refresh();return
    }
    const [x,z,l]=targetRoom()
    $('drop7').checked=false
    if(meta){
     try{
      await addCC0Asset(key,{level:l,x,z})
      viewPlan()
     }catch(err){msg(err.message);return}
    }else{library.value=key;new7()}
    refresh()
   }
   if(!placed&&meta){
    button.draggable=true
    button.ondragstart=e=>{e.dataTransfer.setData('text/plain',key);viewPlan()}
   }
   fragment.append(button)
  }
  if(!fragment.childNodes.length)fragment.append('没有匹配的物件，请更换分类或搜索词。')
  dest.replaceChildren(fragment)
 }
 details.querySelector('.fields').insertAdjacentHTML('beforeend','<label id="uniformScale">整体比例<input type="number" min=".05" max="6" step=".05" id="scaleHere"></label>')
 const apply=$('apply').onclick
 $('apply').onclick=()=>{
  const g=groups[selected]
  if(!g)return
  const o=g[0]
  if(!o.assetKey){keep7();apply();refresh();return}
  const s=+$('scaleHere').value
  if(s<.05||s>6||!$('ex').value||!$('ez').value)return msg('请检查位置和比例')
  const size=o.size.map(v=>v*s/(o.assetScale||1))
  const next={...o,size,assetScale:s,center:[+$('ex').value,o.center[1]+(size[1]-o.size[1])/2,+$('ez').value]}
  if(!legalPlacement([next]))return msg('调整后的位置不合法')
  keep7();Object.assign(o,next);revision++;choose();refresh();queueSave25()
 }
 $('minusRot').onclick=()=>rotate9(45)
 $('plusRot').onclick=()=>rotate9(-45)
 $('moveHere').onclick=()=>{edit7();msg('在平面图点选新位置，或取消点选后直接拖动')}
 $('copyHere').onclick=()=>{new7(true);refresh()}
 $('eraseHere').onclick=()=>{const key=selected;remove8();if(!groups[key]){selected='';original.value='';$('drop7').checked=false}refresh()}
 $('undoHere').onclick=()=>{back7();selected='';original.value='';$('drop7').checked=false;refresh()}
 const oldMsg=msg
 let timer
 msg=t=>{oldMsg(t);clearTimeout(timer);timer=setTimeout(()=>oldMsg(''),3400)}
 state.catalog=[...cc0Meta.values()].filter(m=>!window.HS_ASSET_REGISTRY||window.HS_ASSET_REGISTRY.isPlaceableKey(m.key)).map(meta=>({key:meta.key,name:meta.name_zh,meta}))
 for(const option of library.options){
  const g=items7(option.value)
  if(g.length&&hsNativeTemplate(g))state.catalog.push({key:option.value,name:option.textContent,g})
 }
 selected='';original.value=''
 tab('placed')
 let prevSelected='',prevRoom=room.value
 setInterval(()=>{
  if(moving8)return
  if(selected!==prevSelected&&groups[selected]?.every(o=>o.center&&o.size)){
   room.selectedIndex=centerGroup(groups[selected])
  }else if(!selected&&mode==='walk'&&!travel&&room.value===prevRoom){
   const idx=roomIndex(eye[0],eye[2],walkLevel)
   if(idx>=0)room.selectedIndex=idx
  }
  prevSelected=selected;prevRoom=room.value
  const stamp=[selected,revision,room.value,undo7.length].join('|')
  if(stamp!==state.stamp){state.stamp=stamp;refresh()}
 },250)
}

function furnished(room){
 function remove(group){
  for(let i=room.length-1;i>=0;i--)if(room[i].group===group)room.splice(i,1)
 }
 function move(group,dx,dz){
  for(const o of room)if(o.group===group){o.center[0]+=dx;o.center[2]+=dz}
 }
 function add(id,key,x,z,y,r=0,scale=1){
  const a=cc0Meta.get(key),s=a.size_mm,size=[s.w,s.h,s.d].map(v=>v*.001*scale)
  const group='plan_'+id
  room.push({group,id:group,name:a.name_zh,category:'furniture',assetCategory:a.category,assetKey:key,assetPivot:a.pivot,assetScale:scale,assetLicense:a.license,assetCredit:a.credit,assetFile:a.file,shape:'box',color:'#bfa583',level:y>=3.4?2:1,center:[x,y+size[1]/2,z],size,rotation:r,rot:r,mat:0})
 }
 downstairs({room,add,move,remove})
 upstairs({room,add,move,remove})
 interior({room,add,move,remove})
 if(window.ENABLE_GARDEN_OBJECTS===true)garden({room,add,move,remove})
 baths({room,add,move,remove})
 return room
}
function interior({room,add,move,remove}){
 const exists=group=>room.some(o=>o.group===group)
 const rug=.015
 // L1-01 可验证替换：先清除沙发、地毯、茶几，再重新摆放
 for(let i=room.length-1;i>=0;i--){const o=room[i];const x=o.center?.[0]||0,z=o.center?.[2]||0;const inL1=x>14.7&&x<20.26&&z>1.8&&z<7.5;const text=((o.name||'')+' '+(o.group||'')).toLowerCase();if(inL1&&(o.category==='furniture'||o.category==='soft'||/沙发|sofa|茶几|coffee|边几|side.?table|地毯|rug|carpet|椅|chair/.test(text)))room.splice(i,1)}
 add('l1CleanSofa','sofa_02',17.10,5.05,rug,180,.95)
 add('l1CleanCoffee','coffee_table_round_01',17.10,4.08,rug,0,.78)
 // 室内设计师方案：L1-01 左栋客厅自然风重布置，全部使用统一资产清单中的有效编号
 for(let i=room.length-1;i>=0;i--){const o=room[i];const x=o.center?.[0]||0,z=o.center?.[2]||0;if(x>14.7&&x<20.2&&z>1.8&&z<7.5&&/沙发|椅|sofa|chair|茶几|coffee|side_table/i.test((o.name||'')+' '+(o.group||'')))room.splice(i,1)}
 add('designerLeftSofa','sofa_02',17.10,5.05,rug,180,.95)
 add('designerLeftChair','mid_century_lounge_chair',18.20,3.18,rug,-90,.82)
 add('designerLeftCoffee','coffee_table_round_01',17.10,4.08,rug,0,.78)
 add('designerLeftPlant','potted_plant_02',18.50,5.45,rug,0,.86)
 add('designerLeftLamp','modern_ceiling_lamp_01',16.55,4.10,2.44,0,1)
 // L1-01 左栋客厅：清除原沙发与椅子，统一替换为真实自然风款式
 for(let i=room.length-1;i>=0;i--){const o=room[i];const x=o.center?.[0]||0,z=o.center?.[2]||0;if(x>14.7&&x<20.2&&z>1.8&&z<7.5&&/沙发|椅|sofa|chair/i.test((o.name||'')+' '+(o.group||'')))room.splice(i,1)}
 add('leftDesignerSofa','ikea_59305706',17.18,5.22,rug,180,.95)
 add('leftDesignerChair','ikea_09551610',18.35,3.28,rug,-90,.9)
 add('leftDesignerChair2','ikea_09551610',15.92,3.30,rug,90,.9)

 // 东侧低扶手米棕沙发，白色圆几与窗边单椅留出转身距离。
 if(exists('decor_ikea_69489639')){
  remove('decor_ikea_69489639')
  remove('studio_true_modern_coffee_table_01')
  add('eastLinen','ikea_59305706',17.98,3.98,rug,90)
  add('eastStone','coffee_table_round_01',16.56,4.04,rug,0,.74)
  add('eastBowl','wicker_basket_01',16.53,4.08,rug+.49*.74,-8,.84)
 }
 remove('natural_左栋客厅_竹编吊灯')
 add('eastPendant','modern_ceiling_lamp_01',16.56,4.04,2.44,0)

 // 西侧保留朝西看电视的布局，藤编圆几呼应原有竹编吊灯。
 if(exists('decor_ikea_39442484')){
  remove('decor_ikea_39442484')
  remove('studio_false_side_table_01')
  remove('studio_false_side_table_01_small')
  add('westLinen','ikea_69489639',8.94,4.1,rug,90)
  add('westCane','modern_coffee_table_02',7.54,4.08,rug,0,.81)
  add('westTablePlant','potted_plant_04',7.46,4.14,rug+.37*.81,0,.85)
  move('natural_右栋客厅_竹编吊灯',-.01,.08)
 }
 add('westReading','ikea_00405048',8.66,5.62,0,0)

 // L1-01 左栋客厅，自然风实体家具
 add('leftNaturalSofa','ikea_99508863',16.72,4.92,0,180,.92)
 add('leftNaturalCoffee','coffee_table_round_01',16.72,4.04,0,0,.82)
 add('leftNaturalChair','ikea_09551610',18.02,3.22,0,-90,.9)
 add('leftNaturalPlant','ikea_40615271',18.25,5.46,0,0,.86)
 add('leftNaturalLamp','ikea_00585921',15.34,5.38,0,0,.9)

 // 楼上书架旁落地阅读灯；电视柜上的木灯避开屏幕中心。
 if(exists('j21_落地灯')){
  remove('j21_落地灯')
  add('upperReading','ikea_00585921',15.32,6.96,3.6,0)
 }
 if(exists('v22_左栋工作室_电视柜')){
  add('upperLantern','wooden_lantern_01',19.82,5.43,4.01,0,.76)
 }
}

function garden({room,add,move,remove}){
 // 西侧花池土面 +148 mm，留出南北主通道和两户门前的平台。
 remove('layout294_court')
 remove('studio_true_mint_potted-pink-hydrangea@0')
 remove('studio_true_mint_potted-pink-hydrangea@1')
 remove('studio_true_mint_potted-mint-plant@2')
 add('gardenBird','ikea_70610601',10.39,3.30,.148,0,.88)
 add('gardenFern','fern_02',10.38,4.03,.148,0,.36)
 add('gardenBloom','mint_flowering-hydrangea-shrub',10.34,4.69,.148,0,.56)
 add('gardenGrass','mint_lemongrass-plant',10.39,5.14,.148,0,.51)
 // 坐凳、石几和花器随主体平台下沉 80 mm。
 for(const o of room){
  if(['v6_天井坐凳','v6_庭院石几','studio_true_ceramic_vase_03'].includes(o.group))o.center[1]-=.08
  if(o.group==='v6_工作照明'&&o.center[0]>13)o.center[1]-=.08
 }
 add('gardenBamboo','ikea_40610607',14.02,2.54,-.18,0,.95)
 add('gardenCorner','ikea_50600863',13.37,2.50,-.18,0)
 add('gardenChairFlower','mint_potted-pink-hydrangea',14.18,5.54,-.18,0,.94)
 add('gardenChairLight','wooden_lantern_01',13.71,5.48,-.18,0,.84)

 // 花房东墙门前留空。北端尤加利下用竹芋和蕨叶收边，延续花架层次。
 move('layout294_sunroomPalm',-.03,.93)
 add('gardenSunFern','ikea_50600863',23.12,7.98,-.10,0)
 add('gardenSunBloom','mint_potted-pink-hydrangea',24.03,7.12,-.10,0,.86)
 add('gardenSunLamp','wooden_lantern_01',23.10,7.54,-.10,0,.94)
 add('gardenRack','ikea_20608403',21.01,8.08,1.143,0,.85)
 add('gardenTeaLight','modern_ceiling_lamp_01',21.76,6.874,2.54,0,1)
}

function baths({room,add}){
  // IDs repeat across floors. Identify the old fittings by name and position.
  for(let i=room.length-1;i>=0;i--){
    const o=room[i]
    if(!o.center)continue
    const [x,y,z]=o.center
    const tiny=x>6.68&&x<7.9&&y<3&&z>9.92
    const obsoleteMirror=o.name==='镜柜'&&x>18&&y>3&&z<10
    if(o.category==='finish'&&(
      ['坐便器','座圈','水箱'].includes(o.name)||
      (!tiny&&['台盆','洗面柜'].includes(o.name))||obsoleteMirror
    ))room.splice(i,1)
    else if(o.name==='左栋干区台盆')room.splice(i,1)
  }
  // GLB back faces -Z. Relative dimensions after uniform fit set wall offsets.
  const wc='mint_white-porcelain-toilet'
  const vanity='mint_wooden-bathroom-vanity'
  const sink='mint_bathroom-sink'
  for(const [floor,y] of [[1,.01],[2,3.61]]){
    add('wcWest'+floor,wc,1.49,7.66,y,180)
    add('sinkWest'+floor,vanity,2.35,7.78,y,180)
  }
  add('wcSmall','mint_wall-mounted-toilet',6.95,10.24,.095,-90)
  add('wcEast1',wc,18.84,11.17,.048,-90)
  add('sinkEast1',sink,18.69,10.47,.048,-90)
  add('wcMiddle2',wc,9.30,9.84,3.608,90)
  add('sinkMiddle2',sink,8.27,9.14,3.608,-90)
  add('wcEast2',wc,18.84,11.17,3.628,-90)
  add('sinkEast2','mint_stone-vessel-sink-bowl',18.88,9.38,4.50,-90)
  add('tapEast2','mint_chrome-bathroom-faucet',18.63,9.38,4.50,-90)
}

function compare31(){
 const toolbar=document.querySelector('.toolbar')
 let reference
 function button(label,run){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=run
  toolbar.append(b)
  return b
 }
 function shot(){
  render()
  const image=document.createElement('canvas')
  image.width=cv.width;image.height=cv.height
  image.getContext('2d').drawImage(cv,0,0)
  return image
 }
 const save=button('记下画面',()=>{
  reference=shot()
  save.textContent='更新留图'
  compare.hidden=false
  msg('已留存本次画面，调整后点「与留图对比」')
 })
 const compare=button('与留图对比',()=>show(reference,shot(),'留图','现在'))
 compare.hidden=true
 button('昼夜对比',()=>{
  const i=solarIndex,v=+$('lampIntensity').value,t=+$('taskLightIntensity').value,l=$('lamp').checked
  let day,night
  try{
   travel=null
   const daytime=i===20?1:i
   lightMode(daytime,.9);lastFullRebuild25=-1000
   day=shot()
   lightMode(20,i===20?v:1.05);lastFullRebuild25=-1000
   night=shot()
   show(day,night,sun9(daytime).title,i===20&&v<.9?'夜间休闲':'夜间会客')
  }finally{
   lightMode(i,v);$('taskLightIntensity').value=t;$('lamp').checked=l;dirty=true
  }
 })
 function show(a,b,left,right){
  const dialog=document.createElement('dialog')
  dialog.style='padding:0;border:none;border-radius:14px;background:#182821;color:white;width:min(95vw,1350px)'
  dialog.innerHTML='<div style="position:relative;touch-action:none;cursor:ew-resize"><i style="position:absolute;top:0;bottom:0;width:3px;background:white;z-index:2"></i></div><footer style="padding:12px;display:flex;align-items:center;gap:14px"><b></b><input aria-label="对比分界" type="range" style="flex:1;min-width:60px"><b></b><button>关闭</button></footer>'
  const stage=dialog.firstChild,slider=dialog.querySelector('input')
  stage.style.aspectRatio=b.width+'/'+b.height
  stage.style.maxHeight='76vh'
  stage.style.margin='auto'
  const tags=dialog.querySelectorAll('b')
  tags[0].textContent=left;tags[1].textContent=right
  for(const canvas of [b,a]){
   canvas.style='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
   stage.append(canvas)
  }
  function slide(){
   a.style.clipPath='inset(0 '+(100-slider.value)+'% 0 0)'
   stage.firstChild.style.left=slider.value+'%'
  }
  function drag(e){
   const box=window.HS_FIXED_VIEW?.rect(stage)||stage.getBoundingClientRect();e=window.HS_FIXED_VIEW?.point(e)||e
   slider.value=100*(e.clientX-box.left)/box.width
   slide()
  }
  stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag(e)}
  stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))drag(e)}
  slider.oninput=slide;slide()
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog);dialog.showModal()
 }
}

