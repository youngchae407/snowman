'use strict';
/* ---------- 상태 ---------- */
var placed = [];
var stock = {};
var nextId = 1;
var selected = null;
var state = { mode:'title', coins:0, day:1, orderNo:0, cust:null, deck:[], daySum:{stars:0,coins:0,n:0}, free:false };
var anims = [];
var puffs = [];
var roll = { ball:null, target:null, active:false, lastDecal:null };

function resetStock(){ TRAY_ORDER.forEach(function(t){ stock[t]=PARTS[t].qty; }); }
function clearParts(){
  placed.forEach(function(p){ snowman.remove(p.grp); });
  placed = []; selected = null; resetStock(); refreshTray(); refreshTools();
}
function clearDecals(){ trailDecals.forEach(function(d){ scene.remove(d); d.material.dispose(); }); trailDecals=[]; }
function resetSnowman(){
  clearParts();
  bodyMeshes.concat(rolledBalls).forEach(function(m){ snowman.remove(m); });
  if(roll.ball) snowman.remove(roll.ball);
  bodyMeshes=[]; rolledBalls=[]; roll.ball=null; roll.target=null; roll.active=false;
  clearDecals(); snowman.scale.set(1,1,1);
}

/* ---------- 카메라 ---------- */
function updateCamera(){
  var asp = window.innerWidth/window.innerHeight;
  var base = asp < .8 ? cam.rad*1.35 : cam.rad;
  camera.position.set(
    cam.target.x + base*Math.sin(cam.pol)*Math.sin(cam.az),
    cam.target.y + base*Math.cos(cam.pol),
    cam.target.z + base*Math.sin(cam.pol)*Math.cos(cam.az));
  camera.lookAt(cam.target);
  updateSky();
}
/* 하늘 그라데이션을 지평선(땅 끝) 위치에 맞춰 붙인다: 시점을 올려도 노을 아래쪽의 푸른 기가 보이게 */
var _hz=-1, _skyV=new THREE.Vector3();
function updateSky(){
  camera.updateMatrixWorld();
  camera.getWorldDirection(_skyV); _skyV.y=0; if(_skyV.lengthSq()<1e-6) return; _skyV.normalize();
  _skyV.set(camera.position.x+_skyV.x*34, 0, camera.position.z+_skyV.z*34).project(camera);
  var h=window.innerHeight, hz=Math.max(h*.08,Math.min(h,(1-_skyV.y)/2*h));
  if(Math.abs(hz-_hz)>.5){ _hz=hz; document.body.style.setProperty('--hz',hz.toFixed(1)+'px'); }
}
function resize(){
  var w=window.innerWidth, h=window.innerHeight;
  renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); updateCamera();
}
window.addEventListener('resize',resize);
function easeInOut(t){ return t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2; }
function camTo(az,pol,rad,target,dur){
  var s={az:cam.az,pol:cam.pol,rad:cam.rad,t:cam.target.clone()};
  anims.push({t:0,dur:dur,fn:function(k){ var e=easeInOut(k);
    cam.az=s.az+(az-s.az)*e; cam.pol=s.pol+(pol-s.pol)*e; cam.rad=s.rad+(rad-s.rad)*e; cam.target.lerpVectors(s.t,target,e); updateCamera(); }});
}
function snowmanFrame(){
  var top = 8;
  if(bodyMeshes.length){ var h=bodyMeshes[bodyMeshes.length-1]; top = (h.userData.finalY||h.position.y) + h.userData.r; }
  return { target:new THREE.Vector3(0, top*.56, 0), rad:Math.max(14, top*2.3) };
}


/* ---------- 레이캐스트 ---------- */
var rc = new THREE.Raycaster();
var groundPlane = new THREE.Plane(new THREE.Vector3(0,1,0),0);
function ndc(e){ var r=canvas.getBoundingClientRect(); return new THREE.Vector2((e.clientX-r.left)/r.width*2-1, -((e.clientY-r.top)/r.height)*2+1); }
function groundPoint(e){ rc.setFromCamera(ndc(e),camera); var out=new THREE.Vector3(); return rc.ray.intersectPlane(groundPlane,out) ? out : null; }
function hitBody(e){
  rc.setFromCamera(ndc(e),camera);
  var h=rc.intersectObjects(bodyMeshes,false)[0];
  if(!h) return null;
  var c=h.object.position;
  return {point:h.point.clone(), normal:h.point.clone().sub(c).normalize(), which:h.object.userData.which};
}
function hitPart(e){
  rc.setFromCamera(ndc(e),camera);
  var list=placed.map(function(p){ return p.grp; });
  var hs=rc.intersectObjects(list,true); if(!hs.length) return null;
  var o=hs[0].object;
  var body=rc.intersectObjects(bodyMeshes,false)[0];
  if(body && body.distance < hs[0].distance-.05) return null;
  while(o){ for(var i=0;i<placed.length;i++){ if(placed[i].grp===o) return placed[i]; } o=o.parent; }
  return null;
}

