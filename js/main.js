'use strict';
/* ---------- 루프 ---------- */
var clock=new THREE.Clock();
function frame(){
  var dt=Math.min(.05,clock.getDelta());
  if(state.mode==='title'){ cam.az+=dt*.08; updateCamera(); }
  if(state.mode==='roll') updateRoll(dt);
  fadeDecals(dt);
  var i;
  for(i=anims.length-1;i>=0;i--){ var a=anims[i]; a.t+=dt; if(a.t<0) continue; var k=Math.min(1,a.t/a.dur); a.fn(k); if(k>=1) anims.splice(i,1); }
  for(i=puffs.length-1;i>=0;i--){
    var p=puffs[i]; p.life-=dt; p.v.y-=6*dt; p.m.position.addScaledVector(p.v,dt);
    p.m.material.opacity=Math.max(0,p.life/.7); p.m.scale.setScalar(Math.max(.1,p.life/.7));
    if(p.life<=0){ scene.remove(p.m); p.m.material.dispose(); puffs.splice(i,1); }
  }
  updateRing(); updatePerson(dt);
  var pos=flakes.geometry.attributes.position, n=pos.count;
  for(i=0;i<n;i++){ var y=pos.getY(i)-dt*(1.1+(i%5)*.25); if(y<0) y=20; pos.setY(i,y); pos.setX(i,pos.getX(i)+Math.sin(performance.now()*.0004+i)*dt*.25); }
  pos.needsUpdate=true;
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}

canvas.style.filter='saturate('+SCENE_SAT+')';
loadSave(); shopGroup.visible=false; resetStock(); buildTray(); updateStat(); cam.target.set(0,3,0); cam.rad=17; resize(); frame();
