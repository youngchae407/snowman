'use strict';
/* ---------- 가게 안 ---------- */
var SX=100, shopBuilt=false, shopGroup=new THREE.Group(); shopGroup.position.set(SX,0,0); scene.add(shopGroup);
function box(w,h,d,x,y,z,col,rough){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:col,flatShading:true,roughness:rough==null?1:rough})); m.position.set(x,y,z); m.castShadow=false; m.receiveShadow=true; shopGroup.add(m); return m; }
function buildShop(){
  if(shopBuilt) return; shopBuilt=true;
  box(16,.3,12,0,-.15,0,0xa87a55);                 // floor
  box(16,8,.3,0,4,-6,0xe9a99a);                     // back wall
  box(.3,8,12,-8,4,0,0xdf9a8c); box(.3,8,12,8,4,0,0xdf9a8c);
  box(16,.3,12,0,8.1,0,0xd98e80);
  for(var i=0;i<6;i++) box(.12,.02,12,-7+i*2.8,.02,0,0x8f6544);
  // 창문 (밖의 노을과 눈)
  var win=new THREE.Mesh(new THREE.PlaneGeometry(4.2,3.2),new THREE.MeshBasicMaterial({color:0xffd9c4})); win.position.set(-3.6,4.4,-5.82); shopGroup.add(win);
  box(4.6,.2,.3,-3.6,6.1,-5.8,0x8a6a56); box(4.6,.2,.3,-3.6,2.7,-5.8,0x8a6a56); box(.2,3.6,.3,-5.9,4.4,-5.8,0x8a6a56); box(.2,3.6,.3,-1.3,4.4,-5.8,0x8a6a56); box(.15,3.2,.2,-3.6,4.4,-5.78,0x8a6a56);
  // 선반
  box(4,.2,1,3.8,5,-5.4,0x8a6a56); box(4,.2,1,3.8,3.2,-5.4,0x8a6a56);
  var cols=[0xe5484d,0x3fae7a,0xff8f2d,0x7f8cb0,0x2b2b36,0xe5484d,0xff8f2d];
  cols.forEach(function(c,i){ var j=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.55,8),new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.8})); j.position.set(2.2+i*.55,i%2?5.38:3.58,-5.4); shopGroup.add(j); });
  // 카운터
  box(10,1.5,1.8,0,.75,-4.2,0x9b7352); box(10.3,.22,2.1,0,1.6,-4.2,0xd9b48f);
  // 눈사람 장식과 전등
  var sb=new THREE.Mesh(ballGeo,bodyMat); sb.scale.setScalar(.7); sb.position.set(-5.8,.7,-3.8); shopGroup.add(sb);
  var sb2=sb.clone(); sb2.scale.setScalar(.45); sb2.position.set(-5.8,1.75,-3.8); shopGroup.add(sb2);
  var lamp=new THREE.PointLight(0xffc89a,1.1,26,1.6); lamp.position.set(0,6.5,0); shopGroup.add(lamp);
  var lamp2=new THREE.PointLight(0xffd9c4,.6,18,1.6); lamp2.position.set(-3.6,4.4,-3); shopGroup.add(lamp2);
  [-3,3].forEach(function(x){ var b=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),new THREE.MeshBasicMaterial({color:0xfff0c8})); b.position.set(x,6.7,-1); shopGroup.add(b); box(.04,1.2,.04,x,7.3,-1,0x5a4a44); });
}
var PERSON={
 kid:{coat:0xe5484d,s:.72,hat:'beanie',hc:0xe5484d},
 grandma:{coat:0xb79ce0,s:.92,hat:'bun',hc:0xdcdce6},
 earmuff:{coat:0x5a6a8a,s:1.0,hat:'muff',hc:0xff8f2d},
 bear:{coat:0x8a5a3c,s:.72,hat:'bear',hc:0x7a4a30},
 beret:{coat:0x3a5a8a,s:1.0,hat:'beret',hc:0xc43a5a},
 oldman:{coat:0x4a4660,s:.95,hat:'stache',hc:0xeeeeee}
};
var person=null;
function lm(c){ return new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.9}); }
function mesh(g,c,x,y,z){ var m=new THREE.Mesh(g,lm(c)); m.position.set(x,y,z); m.castShadow=true; return m; }
function makePerson(key){
  var cf=PERSON[key], g=new THREE.Group(), skin=0xf3c9a5;
  var body=new THREE.Group(); g.add(body);
  body.add(mesh(new THREE.CylinderGeometry(.42,.54,1.45,8),cf.coat,0,1.85,0));
  var legL=new THREE.Group(), legR=new THREE.Group(); legL.position.set(-.2,1.15,0); legR.position.set(.2,1.15,0);
  [legL,legR].forEach(function(l){ l.add(mesh(new THREE.CylinderGeometry(.14,.12,1.1,6),0x3a3550,0,-.55,0)); l.add(mesh(new THREE.BoxGeometry(.3,.16,.45),0x2b2b36,0,-1.1,.08)); g.add(l); });
  var armL=new THREE.Group(), armR=new THREE.Group(); armL.position.set(-.58,2.45,0); armR.position.set(.58,2.45,0);
  [armL,armR].forEach(function(a){ a.add(mesh(new THREE.CylinderGeometry(.11,.1,.95,6),cf.coat,0,-.45,0)); a.add(mesh(new THREE.IcosahedronGeometry(.12,0),skin,0,-.95,0)); body.add(a); });
  var head=new THREE.Group(); head.position.set(0,2.95,0); body.add(head);
  head.add(mesh(new THREE.IcosahedronGeometry(.44,1),skin,0,0,0));
  [-.16,.16].forEach(function(x){ head.add(mesh(new THREE.IcosahedronGeometry(.05,0),0x2b2b36,x,.05,.4)); });
  head.add(mesh(new THREE.IcosahedronGeometry(.045,0),0xe58a7a,0,-.08,.43));
  var h=cf.hat, c=cf.hc;
  if(h==='beanie'){ var b=mesh(new THREE.SphereGeometry(.47,8,6,0,TAU,0,PI*.55),c,0,.05,0); head.add(b); head.add(mesh(new THREE.IcosahedronGeometry(.13,0),0xffffff,0,.5,0)); }
  if(h==='bun'){ head.add(mesh(new THREE.SphereGeometry(.47,8,6,0,TAU,0,PI*.5),c,0,.06,-.03)); head.add(mesh(new THREE.IcosahedronGeometry(.2,0),c,0,.45,-.2)); body.add(mesh(new THREE.TorusGeometry(.4,.1,5,10),0xffd9e8,0,2.62,0)); body.children[body.children.length-1].rotation.x=PI/2; }
  if(h==='muff'){ head.add(mesh(new THREE.SphereGeometry(.46,8,6,0,TAU,0,PI*.4),0x3a3550,0,.06,0)); [-1,1].forEach(function(d){ var e=mesh(new THREE.CylinderGeometry(.2,.2,.12,10),c,d*.5,0,0); e.rotation.z=PI/2; head.add(e); }); }
  if(h==='bear'){ head.add(mesh(new THREE.SphereGeometry(.47,8,6,0,TAU,0,PI*.55),c,0,.05,0)); [-1,1].forEach(function(d){ head.add(mesh(new THREE.IcosahedronGeometry(.17,0),c,d*.33,.46,0)); head.add(mesh(new THREE.IcosahedronGeometry(.09,0),0xf3c9a5,d*.33,.46,.1)); }); }
  if(h==='beret'){ var br=mesh(new THREE.CylinderGeometry(.5,.45,.18,10),c,.08,.46,0); br.rotation.z=-.25; head.add(br); head.add(mesh(new THREE.IcosahedronGeometry(.06,0),c,.05,.58,0)); }
  if(h==='stache'){ head.add(mesh(new THREE.BoxGeometry(.4,.09,.1),c,0,-.04,.43)); head.add(mesh(new THREE.SphereGeometry(.46,8,6,0,TAU,PI*.35,PI*.15),0xdcdce6,0,.1,0)); [-1,1].forEach(function(d){ head.add(mesh(new THREE.IcosahedronGeometry(.13,0),0xdcdce6,d*.42,.08,0)); }); head.add(mesh(new THREE.BoxGeometry(.14,.03,.04),0xaaaaaa,-.16,.16,.42)); head.add(mesh(new THREE.BoxGeometry(.14,.03,.04),0xaaaaaa,.16,.16,.42)); }
  g.scale.setScalar(cf.s);
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR,body:body,head:head};
  return g;
}
function spawnPerson(c){
  if(person){ shopGroup.remove(person.grp); person=null; }
  var grp=makePerson(c.key); var z=0.6;
  grp.position.set(8.5,0,z); grp.rotation.y=-PI/2; shopGroup.add(grp);
  person={grp:grp,phase:0,walking:true,turn:0,targetX:-2.4,cust:c,idle:0};
}
function updatePerson(dt){
  if(!person) return;
  var g=person.grp, u=g.userData;
  if(person.walking){
    person.phase+=dt*9; g.position.x-=dt*3.4;
    var sw=Math.sin(person.phase)*.7;
    u.legL.rotation.x=sw; u.legR.rotation.x=-sw; u.armL.rotation.x=-sw*.8; u.armR.rotation.x=sw*.8;
    u.body.position.y=Math.abs(Math.sin(person.phase))*.1;
    if(g.position.x<=person.targetX){ person.walking=false; g.position.x=person.targetX; person.turn=0; }
  } else if(person.turn<1){
    person.turn=Math.min(1,person.turn+dt*2.2); g.rotation.y=-PI/2*(1-easeInOut(person.turn));
    u.legL.rotation.x*=.8; u.legR.rotation.x*=.8; u.armL.rotation.x*=.8; u.armR.rotation.x*=.8; u.body.position.y*=.8;
    if(person.turn>=1){ g.rotation.y=0; onArrive(); }
  } else {
    person.idle+=dt; u.body.position.y=Math.sin(person.idle*2.4)*.03; u.armR.rotation.z=-.05+Math.sin(person.idle*2)*.04;
  }
}
function onArrive(){
  var c=person.cust; if(state.cust!==c||state.mode!=='story') return;
  state.arrived=true; showUi();
  $('shName').textContent=c.name; $('shReq').textContent='부탁: '+c.request; $('shStory').textContent='';
  var txt=c.story, i=0; clearInterval(enterShop.t);
  enterShop.t=setInterval(function(){ i+=2; $('shStory').textContent=txt.slice(0,i); if(i>=txt.length) clearInterval(enterShop.t); },28);
  $('bBegin').onclick=function(){ clearInterval(enterShop.t); $('shStory').textContent=txt; fadeThen(function(){ leaveShop(); }); };
}
function fadeThen(fn){ var f=$('fade'); f.style.opacity=1; setTimeout(function(){ fn(); requestAnimationFrame(function(){ f.style.opacity=0; }); },470); }
function inShop(on){ shopGroup.visible=on; flakes.visible=!on; scene.fog.near=on?80:38; scene.fog.far=on?200:90; renderer.toneMappingExposure=on?.8:.92; }
function enterShop(c){
  buildShop(); inShop(true); setSelected(null); state.arrived=false;
  cam.az=0; cam.pol=1.42; cam.rad=11; cam.target.set(SX,2.2,0); updateCamera();
  spawnPerson(c);
}
function leaveShop(){ if(person){ shopGroup.remove(person.grp); person=null; } inShop(false); $('shopUi').style.display='none'; startRoll(); }

