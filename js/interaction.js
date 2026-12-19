'use strict';
/* ---------- 선택과 도구 ---------- */
function setSelected(p){
  if(selected){ selected.grp.userData.mat.emissive.setHex(0x000000); selected.grp.scale.setScalar(1); }
  selected = p;
  if(selected){ selected.grp.userData.mat.emissive.setHex(0x2a6fd8); selected.grp.scale.setScalar(1.06); }
  refreshTools();
}
function refreshTools(){
  var on=!!selected;
  document.getElementById('bDel').disabled=!on;
}
function rotateSelected(d){
  if(!selected) return;
  selected.step=((selected.step+d)%8+8)%8;
  repose(selected);
}
function repose(p){
  var keep=p.grp.scale.x;
  applyPose(p.grp,p.point.clone().addScaledVector(p.normal,.02),p.normal,p.step,p.rx||0,p.ry||0);
  p.grp.scale.setScalar(keep);
}
function wrap180(v){ return ((v+180)%360+360)%360-180; }
function tiltSelected(axis,deg){
  var p=selected; if(!p) return;
  if(axis==='x') p.rx=wrap180((p.rx||0)+deg); else p.ry=wrap180((p.ry||0)+deg);
  repose(p); syncPose();
}
/* 세우기: 파츠의 위쪽(y)이 하늘을 향하도록 X축 기울기를 자동 계산 */
function standSelected(){
  var p=selected; if(!p) return;
  var bq=baseQuat(p.normal);
  var yb=new THREE.Vector3(0,1,0).applyQuaternion(bq), zb=new THREE.Vector3(0,0,1).applyQuaternion(bq);
  var th=Math.atan2(zb.y,yb.y)*180/PI; if(snapOn) th=Math.round(th/45)*45;
  p.step=0; p.ry=0; p.rx=th; repose(p); syncPose();
}
function resetTilt(){ var p=selected; if(!p) return; p.rx=0; p.ry=0; repose(p); syncPose(); }
function removeSelected(){
  if(!selected) return;
  var p=selected; snowman.remove(p.grp); placed.splice(placed.indexOf(p),1);
  stock[p.type]++; selected=null; refreshTray(); refreshTools();
}

/* ---------- 트레이 ---------- */
var trayEl=document.getElementById('tray');
function buildTray(){
  trayEl.innerHTML='';
  TRAY_ORDER.forEach(function(t){
    var d=document.createElement('div'); d.className='part'; d.dataset.type=t;
    d.innerHTML=trayIconSvg(t)+'<span>'+PARTS[t].label+'</span><b></b>';
    d.addEventListener('pointerdown',function(e){ startDragNew(t,e); });
    trayEl.appendChild(d);
  });
  refreshTray();
}
function refreshTray(){
  Array.prototype.forEach.call(trayEl.children,function(d){
    var t=d.dataset.type, n=stock[t]; d.style.display=isOwned(t)?'':'none'; d.querySelector('b').textContent='×'+n; d.classList.toggle('out',n<=0);
  });
}

/* ---------- 포인터 상호작용 ---------- */
var ptr = null;
var dragIcon=document.getElementById('dragIcon');
var lastStep = 0;
var rotKnob=document.getElementById('rotKnob');
rotKnob.addEventListener('pointerdown',function(e){ if(!selected) return; e.preventDefault(); e.stopPropagation(); ptr={kind:'rot'}; });
function sc(v){ var q=v.clone().project(camera); return {x:(q.x+1)/2*window.innerWidth, y:(1-q.y)/2*window.innerHeight}; }
function partAxisAngle(p){
  var rq=baseQuat(p.normal).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),p.step*PI/4));
  var a=sc(p.grp.position), d=new THREE.Vector3(1,0,0).applyQuaternion(rq).multiplyScalar(.5), b=sc(p.grp.position.clone().add(d));
  return {c:a, ang:Math.atan2(b.y-a.y,b.x-a.x)};
}
function rotDrag(e){
  var p=selected; if(!p) return;
  var pa=partAxisAngle(p), aPtr=Math.atan2(e.clientY-pa.c.y,e.clientX-pa.c.x);
  var delta=aPtr-pa.ang; while(delta>PI) delta-=TAU; while(delta<-PI) delta+=TAU;
  var facing = p.normal.dot(camera.position.clone().sub(p.point))>0 ? 1 : -1;
  var ns=p.step-facing*delta/(PI/4); if(snapOn) ns=Math.round(ns); ns=((ns%8)+8)%8;
  if(Math.abs(ns-p.step)<1e-3) return;
  p.step=ns; repose(p); lastStep=p.step;
}
var ringEl=document.getElementById('rotRing');
function updateRing(){
  var box=document.getElementById('poseBox');
  var showBox=!!selected && decorating() && !(ptr&&ptr.kind==='new');
  box.style.display=showBox?'block':'none'; if(showBox) syncPose();
  if(!selected || !decorating() || (ptr&&ptr.kind==='new')){ ringEl.style.display='none'; return; }
  var pa=partAxisAngle(selected);
  ringEl.style.display='block'; ringEl.style.left=pa.c.x+'px'; ringEl.style.top=pa.c.y+'px';
  rotKnob.style.left=(60+60*Math.cos(pa.ang))+'px'; rotKnob.style.top=(60+60*Math.sin(pa.ang))+'px';
}
var snapOn=false;
function stepUnit(){ return snapOn?1:1/3; }
function decorating(){ return state.mode==='play' || state.mode==='free'; }

function startDragNew(type,e){
  if(stock[type]<=0 || !decorating()) return;
  e.preventDefault();
  setSelected(null);
  var ghost=makePart(type,true); ghost.visible=false; snowman.add(ghost);
  ptr={kind:'new',type:type,ghost:ghost,step:lastStep,hit:null};
  dragIcon.innerHTML=trayIconSvg(type); dragIcon.style.display='block'; moveIcon(e);
  trayEl.style.overflowX='hidden';
}
function moveIcon(e){ dragIcon.style.left=e.clientX+'px'; dragIcon.style.top=e.clientY+'px'; }

canvas.addEventListener('pointerdown',function(e){
  if(state.mode==='roll'){
    var gp=groundPoint(e); if(!gp) return;
    roll.active=true; roll.target=gp;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    ptr={kind:'roll'}; return;
  }
  if(!decorating()) return;
  var part=hitPart(e);
  canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  if(part){
    setSelected(part);
    ptr={kind:'move',part:part,sx:e.clientX,sy:e.clientY,moved:false};
  } else {
    ptr={kind:'orbit',lx:e.clientX,ly:e.clientY,sx:e.clientX,sy:e.clientY};
  }
});
window.addEventListener('pointermove',function(e){
  if(!ptr) return;
  if(ptr.kind==='rot'){ rotDrag(e); }
  else if(ptr.kind==='roll'){ var gp=groundPoint(e); if(gp) roll.target=gp; }
  else if(ptr.kind==='orbit'){
    cam.az -= (e.clientX-ptr.lx)*.006; cam.pol = clamp(cam.pol-(e.clientY-ptr.ly)*.005,.7,1.75);
    ptr.lx=e.clientX; ptr.ly=e.clientY; updateCamera();
  } else if(ptr.kind==='new'){
    moveIcon(e);
    var h=hitBody(e); ptr.hit=h;
    if(h){ ptr.ghost.visible=true; applyPose(ptr.ghost,h.point,h.normal,ptr.step); dragIcon.style.opacity=0; }
    else { ptr.ghost.visible=false; dragIcon.style.opacity=.9; }
  } else if(ptr.kind==='move'){
    if(!ptr.moved && Math.hypot(e.clientX-ptr.sx,e.clientY-ptr.sy)<5) return;
    ptr.moved=true;
    var h2=hitBody(e); if(h2){ var p=ptr.part; p.point=h2.point; p.normal=h2.normal; p.which=h2.which; applyPose(p.grp,h2.point,h2.normal,p.step,p.rx||0,p.ry||0); p.grp.scale.setScalar(1.06); }
  }
});
function endPointer(e){
  if(!ptr) return;
  if(ptr.kind==='roll'){ roll.active=false; roll.target=null; }
  else if(ptr.kind==='new'){
    var h=ptr.hit || hitBody(e);
    snowman.remove(ptr.ghost);
    if(h){ placeNew(ptr.type,h,ptr.step); lastStep=ptr.step; }
    dragIcon.style.display='none'; trayEl.style.overflowX='auto';
  } else if(ptr.kind==='move'){
    if(ptr.moved){ puff(ptr.part.point,ptr.part.normal); pop(ptr.part.grp,1.06); }
  } else if(ptr.kind==='orbit'){
    if(Math.hypot(e.clientX-ptr.sx,e.clientY-ptr.sy)<5) setSelected(null);
  }
  ptr=null;
}
window.addEventListener('pointerup',endPointer);
window.addEventListener('pointercancel',function(){
  if(ptr&&ptr.kind==='new'){ snowman.remove(ptr.ghost); dragIcon.style.display='none'; trayEl.style.overflowX='auto'; }
  if(ptr&&ptr.kind==='roll'){ roll.active=false; roll.target=null; }
  ptr=null;
});
canvas.addEventListener('wheel',function(e){
  e.preventDefault();
  if(ptr && ptr.kind==='new'){ ptr.step=((ptr.step+(e.deltaY>0?-1:1)*stepUnit())%8+8)%8; if(ptr.hit) applyPose(ptr.ghost,ptr.hit.point,ptr.hit.normal,ptr.step); }
  else if(decorating()){ cam.rad=clamp(cam.rad+e.deltaY*.01,9,30); updateCamera(); }
},{passive:false});
window.addEventListener('keydown',function(e){
  if(!decorating()) return;
  if(e.key==='q'||e.key==='Q'){ if(ptr&&ptr.kind==='new'){ ptr.step=(ptr.step+stepUnit())%8; if(ptr.hit) applyPose(ptr.ghost,ptr.hit.point,ptr.hit.normal,ptr.step);} else rotateSelected(stepUnit()); }
  if(e.key==='e'||e.key==='E'){ if(ptr&&ptr.kind==='new'){ ptr.step=(ptr.step+8-stepUnit())%8; if(ptr.hit) applyPose(ptr.ghost,ptr.hit.point,ptr.hit.normal,ptr.step);} else rotateSelected(-stepUnit()); }
  if(!(ptr&&ptr.kind==='new')){
    var td=snapOn?45:15, k=e.key.toLowerCase();
    if(k==='w') tiltSelected('x',td); if(k==='s') tiltSelected('x',-td);
    if(k==='a') tiltSelected('y',-td); if(k==='d') tiltSelected('y',td);
  }
  if(e.key==='Delete'||e.key==='Backspace'){ removeSelected(); }
  if(e.key==='Escape'){ setSelected(null); }
});

function placeNew(type,h,step){
  var grp=makePart(type,false); snowman.add(grp);
  applyPose(grp,h.point,h.normal,step);
  var rec={id:nextId++,type:type,grp:grp,point:h.point.clone(),normal:h.normal.clone(),step:step,rx:0,ry:0,which:h.which};
  placed.push(rec); stock[type]--; refreshTray();
  pop(grp,1); puff(h.point,h.normal); bounceBody();
  setSelected(rec);
}

/* ---------- 연출 ---------- */
function easeOutBack(t){ var c1=1.70158,c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); }
function pop(grp,final){ anims.push({t:0,dur:.38,fn:function(k){ grp.scale.setScalar(.2+(final-.2)*easeOutBack(k)); }}); }
function bounceBody(){ anims.push({t:0,dur:.3,fn:function(k){ var s=1-Math.sin(k*PI)*.035; snowman.scale.set(1+Math.sin(k*PI)*.02,s,1+Math.sin(k*PI)*.02); if(k>=1) snowman.scale.set(1,1,1); }}); }
var puffGeo=new THREE.IcosahedronGeometry(.07,0), puffMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true});
function puff(point,normal){
  for(var i=0;i<12;i++){
    var m=new THREE.Mesh(puffGeo,puffMat.clone()); m.position.copy(point);
    var v=new THREE.Vector3((Math.random()-.5)*2,(Math.random()-.2)*2,(Math.random()-.5)*2).addScaledVector(normal,2.2);
    scene.add(m); puffs.push({m:m,v:v,life:.7});
  }
}



/* ---------- X/Y/Z 회전 패널 ---------- */
var poseDragging=false;
function zDeg(p){ return wrap180(p.step*45); }
function setPoseUi(id,v){
  var el=document.getElementById(id), out=document.getElementById(id+'V');
  el.step=snapOn?45:1; if(+el.value!==Math.round(v)) el.value=Math.round(v);
  out.textContent=Math.round(v)+'\u00b0';
}
function syncPose(){
  var p=selected; if(!p||poseDragging) return;
  setPoseUi('poseX',p.rx||0); setPoseUi('poseY',p.ry||0); setPoseUi('poseZ',zDeg(p));
}
function onPoseInput(axis,val){
  var p=selected; if(!p) return;
  val=+val; if(snapOn) val=Math.round(val/45)*45;
  if(axis==='x') p.rx=val; else if(axis==='y') p.ry=val; else { p.step=val/45; lastStep=p.step; }
  repose(p);
  var o=document.getElementById('pose'+axis.toUpperCase()+'V'); if(o) o.textContent=Math.round(val)+'\u00b0';
}
['x','y','z'].forEach(function(ax){
  var el=document.getElementById('pose'+ax.toUpperCase());
  el.addEventListener('pointerdown',function(){ poseDragging=true; });
  el.addEventListener('input',function(){ onPoseInput(ax,el.value); });
  el.addEventListener('change',function(){ poseDragging=false; syncPose(); });
});
window.addEventListener('pointerup',function(){ if(poseDragging){ poseDragging=false; syncPose(); } });
document.getElementById('bStand').onclick=standSelected;
document.getElementById('bTiltReset').onclick=resetTilt;
