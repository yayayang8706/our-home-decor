
window.HOMESTUDIO_WALL_MATERIAL_ID=function(o,mt){
 const text=((o?.name||'')+' '+(o?.roomId||'')+' '+(o?.spaceId||'')).toLowerCase();
 if(/卫生间|浴室|厨房|厨卫|bath|kitchen/.test(text)) return o?.materialId||null;
 const level=(Number(o?.level)||((Number(o?.center?.[1])||0)>3?2:1));
 const x=Number(o?.center?.[0])||0;
 return mt?.defaults?.[(x>=12?'left':'right')+'L'+level]||mt?.defaults?.wall;
};
window.HOMESTUDIO_WALL_PAINT_UI=function(){
 const mt=window.HOMESTUDIO_MATERIALS; if(!mt||document.getElementById('hs-wall-paint-panel'))return;
 const panel=document.createElement('div'); panel.id='hs-wall-paint-panel'; panel.style='position:fixed;right:18px;top:88px;z-index:9998;background:#fffaf1ee;border:1px solid #d9c5a9;border-radius:12px;padding:10px 12px;box-shadow:0 4px 18px #0002;font:13px sans-serif;color:#493d32;min-width:240px';
 panel.innerHTML='<div style="font-weight:700;margin-bottom:6px">硬装与光线</div><div style="font-size:12px;opacity:.75;margin-bottom:6px">墙漆（厨卫保留铝扣板/瓷砖）</div>'+['rightL1','rightL2','leftL1','leftL2'].map(k=>{const n={rightL1:'右栋一楼',rightL2:'右栋二楼',leftL1:'左栋一楼',leftL2:'左栋二楼'}[k];return `<label style="display:flex;align-items:center;gap:6px;margin:5px 0"><span style="width:62px">${n}</span><select data-wall-zone="${k}" style="flex:1">${(mt.materials||[]).filter(m=>m.category==='wall').map(m=>`<option value="${m.materialId}" ${mt.defaults[k]===m.materialId?'selected':''}>${m.brand} ${m.name}</option>`).join('')}</select></label>`}).join('')+'<div style="font-size:12px;font-weight:700;margin:9px 0 4px">吊顶（普通空间）</div><select data-ceiling-style style="width:100%"><option value="ceiling.matte_white">哑光白</option><option value="ceiling.double_eyelid">双眼皮吊顶</option><option value="ceiling.single_eyelid">单眼皮吊顶</option><option value="ceiling.wood_beam">包木梁吊顶</option></select>';
 document.body.append(panel);
 panel.querySelectorAll('select[data-wall-zone]').forEach(s=>s.onchange=()=>{mt.defaults[s.dataset.wallZone]=s.value; try{if(typeof rebuild==='function')rebuild();if(typeof drawMap==='function')drawMap()}catch(e){}});
}; setTimeout(window.HOMESTUDIO_WALL_PAINT_UI,1200);
