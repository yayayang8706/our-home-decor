
(function(){
  const root='studio/';
  const pbrDefs={
    Plaster001:{diff:root+'textures/ambientcg/Plaster001/Plaster001_2K-JPG_Color.jpg',nor:root+'textures/ambientcg/Plaster001/Plaster001_2K-JPG_NormalGL.jpg',arm:root+'textures/ambientcg/Plaster001/Plaster001_2K-JPG_Roughness.jpg'},
    WoodFloor048:{diff:root+'textures/ambientcg/WoodFloor048/WoodFloor048_2K-JPG_Color.jpg',nor:root+'textures/ambientcg/WoodFloor048/WoodFloor048_2K-JPG_NormalGL.jpg',arm:root+'textures/ambientcg/WoodFloor048/WoodFloor048_2K-JPG_Roughness.jpg'},
    Tiles001:{diff:root+'textures/ambientcg/Tiles001/Tiles001_2K-JPG_Color.jpg',nor:root+'textures/ambientcg/Tiles001/Tiles001_2K-JPG_NormalGL.jpg',arm:root+'textures/ambientcg/Tiles001/Tiles001_2K-JPG_Roughness.jpg'}
  };
  function install(){
    if(typeof cc0WallMeta==='undefined'||typeof model==='undefined'||!model?.objects||typeof rebuild!=='function'){setTimeout(install,300);return}
    const mats=window.HOMESTUDIO_MATERIALS||{materials:[],defaults:{}};
    const byId=Object.fromEntries((mats.materials||[]).map(m=>[m.materialId,m]));
    for(const [id,m] of Object.entries(byId)){if(!m.pbr||!pbrDefs[m.pbr.materialId])continue;cc0WallMeta.set(id,{key:id,name_zh:m.name,maps:pbrDefs[m.pbr.materialId],license:'CC0',tint_screen_hex:'#ffffff',group:m.category==='wall'?'wall':'floor'});}
    for(const o of model.objects){
      if(o.category==='wall'){o.wallTextureKey=o.wallTextureKey||mats.defaults.wall;}
      if(o.category==='floor'&&o.mat===2){o.floorTextureKey=o.floorTextureKey||(o.level===1?'floor.kinto.wood_tile_600x1200':'floor.oak.natural');}
      if(o.category==='floor'&&o.mat===16){o.floorTextureKey=o.floorTextureKey||'floor.limestone.300x600';}
    }
    const keys=[...new Set(model.objects.map(o=>o.wallTextureKey||o.floorTextureKey).filter(k=>cc0WallMeta.has(k)))];
    (window.HS_BOOT_MOBILE?Promise.resolve([]):Promise.all(keys.map(k=>loadWallTexture(k).catch(e=>null)))).then(()=>{rebuild();dirty=true;console.log('[HomeStudio] ambientCG PBR 已接入',keys);});
  }
  install();
})();
