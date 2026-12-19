'use strict';
/* ---------- 눈 굴리기 ---------- */
var MAX_BALLS=5, SPAWNS=[[-3.6,5.5],[0,5.5],[3.6,5.5],[-2,8.6],[2,8.6]];
function rollInfoText(){
  var n=rolledBalls.length+1, r=roll.ball?roll.ball.userData.r:0;
  return '눈덩이 '+n+'번째 (최대 '+MAX_BALLS+') · 끌어서 굴리면 커져요 · 지름 '+(r*2).toFixed(1)+' · 굴린 순서대로 아래부터 쌓여요';
}
function spawnBall(){
  var i=rolledBalls.length, sp=SPAWNS[i%SPAWNS.length];
  roll.ball=makeBall(MIN_R,sp[0],sp[1]);
  updateRollUi();
}
function updateRollUi(){
  var r=roll.ball?roll.ball.userData.r:0, n=rolledBalls.length;
  $('rollInfo').textContent=rollInfoText();
  $('bFix').disabled = r<FIX_R;
  $('bFix').style.display = n>=MAX_BALLS-1 ? 'none' : '';
  $('bDone').disabled = !(n>=1 || r>=FIX_R);
  $('bDone').textContent = n>=1 ? '다 굴렸어요 · 쌓기 ('+n+(r>=FIX_R?'+1':'')+'덩이)' : '이 한 덩이로 쌓기';
}
var DECAL_LIFE=3.2, DECAL_OP=.6; /* 자국이 완전히 사라질 때까지 걸리는 시간(초), 처음 진하기 */
function addDecal(x,z,r){
  var m=decalMat.clone(); m.opacity=DECAL_OP;
  var d=new THREE.Mesh(decalGeo,m); d.position.set(x,.03,z); d.scale.setScalar(r*.85); d.userData.age=0;
  scene.add(d); trailDecals.push(d); if(trailDecals.length>160){ var o=trailDecals.shift(); scene.remove(o); o.material.dispose(); }
}
function fadeDecals(dt){
  for(var i=trailDecals.length-1;i>=0;i--){
    var d=trailDecals[i]; d.userData.age+=dt; var t=d.userData.age/DECAL_LIFE;
    if(t>=1){ scene.remove(d); d.material.dispose(); trailDecals.splice(i,1); continue; }
    d.material.opacity=DECAL_OP*(1-t)*(1-t);
  }
}
function updateRoll(dt){
  var b=roll.ball; if(!b||!roll.active||!roll.target) return;
  var pos=b.position, dx=roll.target.x-pos.x, dz=roll.target.z-pos.z, dist=Math.hypot(dx,dz);
  if(dist<.03) return;
  var step=Math.min(dist, 10*dt), nx=dx/dist, nz=dz/dist;
  var px=clamp(pos.x+nx*step,-9,9), pz=clamp(pos.z+nz*step,-6,10);
  var moved=Math.hypot(px-pos.x,pz-pos.z); if(moved<1e-4) return;
  var r=b.userData.r;
  b.rotateOnWorldAxis(new THREE.Vector3(nz,0,-nx).normalize(), moved/r);
  r=Math.min(MAX_R, r+moved*.06*Math.max(0,1-r/(MAX_R+.15)));
  b.userData.r=r; b.scale.setScalar(r);
  b.position.set(px,r,pz);
  if(!roll.lastDecal || Math.hypot(px-roll.lastDecal.x,pz-roll.lastDecal.z)>.35){ roll.lastDecal={x:px,z:pz}; addDecal(px,pz,r); }
  updateRollUi();
}
function fixBall(){
  if(state.mode!=='roll' || !roll.ball || roll.ball.userData.r<FIX_R) return;
  rolledBalls.push(roll.ball); bounceBall(roll.ball); roll.ball=null; roll.target=null; roll.active=false; roll.lastDecal=null;
  if(rolledBalls.length<MAX_BALLS){ spawnBall(); } else { stackBalls(); }
}
function doneRolling(){
  if(state.mode!=='roll') return;
  if(roll.ball && roll.ball.userData.r>=FIX_R){ rolledBalls.push(roll.ball); }
  else if(roll.ball){ snowman.remove(roll.ball); }
  roll.ball=null; roll.target=null; roll.active=false; roll.lastDecal=null;
  if(!rolledBalls.length) return;
  stackBalls();
}
function bounceBall(b){ var r=b.userData.r; anims.push({t:0,dur:.35,fn:function(k){ var s=r*(1+Math.sin(k*PI)*.08); b.scale.setScalar(s); if(k>=1) b.scale.setScalar(r); }}); }
function stackBalls(){
  state.mode='stack'; showUi();
  var balls=rolledBalls.slice(), ys=[], prev=null, i;
  for(i=0;i<balls.length;i++){ var r=balls[i].userData.r; ys.push(prev===null ? r : ys[i-1]+(balls[i-1].userData.r+r)*.78); prev=r; }
  balls.forEach(function(b,i){
    b.userData.which='b'+i; b.userData.idx=i; b.userData.finalY=ys[i];
    var from=b.position.clone(), to=new THREE.Vector3(0,ys[i],0), dur=1.0+i*.25;
    anims.push({t:-i*.25,dur:dur,fn:function(k){
      var e=easeInOut(k); b.position.lerpVectors(from,to,e); b.position.y += Math.sin(k*PI)*(i?2.2:0.4);
      if(k>=1){ b.position.copy(to); } }});
  });
  bodyMeshes=balls; clearDecals();
  var fr=snowmanFrame();
  camTo(0,1.38,fr.rad,fr.target,1.4);
  anims.push({t:-(0.25*balls.length+1.0),dur:.01,fn:function(k){ if(k>=1){ bounceBody(); state.mode = state.free ? 'free' : 'play'; showUi(); } }});
}

