'use strict';
/* ---------- 손님 캐릭터: GLB 모델 (assets/models/<key>.glb) ----------
   캐릭터 시트를 기준으로 만든 모델을 불러와서, 시트와 비율이 다른 부분만 손봐요.
   - hs: 머리 크기 배율 (목 위를 통째로 키움)
   - nk: 목을 줄이는 비율 (0~1, 머리를 그만큼 내림)
   - grow: 이름별로 조각을 살짝 키움 (꼬마 모자가 머리카락을 덮도록)
   - fixArms: 팔을 흔들지 않음 (곰돌이처럼 팔이 판초 안에 있으면 흔들 때 밖으로 삐져나와서)
   - s: 전체 크기 배율 (꼬마들은 카운터에 가려지지 않게 조금 키움)
   모델이 아직 안 불러와졌거나 없으면 people.js의 코드로 만든 캐릭터가 대신 나와요.
   걷기용으로 다리(Leg/Shoe/Boot...)와 팔(Sleeve/Cuff/Hand...)을 이름으로 찾아 관절을 만들어요. */
var GLB_K=2.4;
var GLB_CFG={
  kid:    {hs:1.08, nk:0, s:1.28, grow:{Hat:1.03}},
  grandma:{hs:1.08, nk:.35},
  earmuff:{hs:1.1,  nk:.4},
  bear:   {hs:1.1,  nk:0, s:1.32, fixArms:true},
  beret:  {hs:1.06, nk:.3},
  oldman: {hs:1.12, nk:.45}
};
var GLB_SRC={};
(function(){
  if(!THREE.GLTFLoader) return;
  var ld=new THREE.GLTFLoader();
  Object.keys(GLB_CFG).forEach(function(k){
    ld.load('assets/models/'+k+'.glb',function(g){
      g.scene.traverse(function(o){
        if(!o.isMesh) return;
        var m=o.material; m.flatShading=true; m.metalness=0; m.roughness=.9;
        if(m.color) m.emissive=m.color.clone().multiplyScalar(.06);
        m.needsUpdate=true; o.castShadow=true;
      });
      GLB_SRC[k]=g.scene;
    },undefined,function(){ /* 파일이 없으면 코드 캐릭터 사용 */ });
  });
})();
var LEG_RE=/^(Leg|Shoe|Sole|Boot|Tights|Turnover)/, ARM_RE=/^(Sleeve|Cuff|Hand|Thumb|Mitten)/;
function glbBox(objs){ var b=new THREE.Box3(); objs.forEach(function(o){ b.expandByObject(o); }); return b; }
function buildGlbPerson(key){
  var cf=GLB_CFG[key], g=new THREE.Group(), body=new THREE.Group(), root=GLB_SRC[key].clone(true);
  g.add(body); body.add(root); g.updateMatrixWorld(true);
  var meshes=[]; root.traverse(function(o){ if(o.isMesh) meshes.push(o); });
  var cen=function(o){ return new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); };
  if(cf.grow) meshes.forEach(function(o){ var n=o.name.replace(/\d+$/,''); if(cf.grow[n]) o.scale.multiplyScalar(cf.grow[n]); });
  var neck=meshes.filter(function(o){ return /^Neck/.test(o.name); })[0];
  // 머리: 목 중심보다 위에 있는 모든 조각
  if(neck){
    var nb=new THREE.Box3().setFromObject(neck), nc=nb.getCenter(new THREE.Vector3()), nh=nb.max.y-nb.min.y;
    var hp=new THREE.Group(); hp.position.set(0,nb.max.y,nc.z); body.add(hp); hp.updateMatrixWorld(true);
    meshes.forEach(function(o){ if(o!==neck && cen(o).y>nc.y) hp.attach(o); });
    var d=cf.nk*nh*.6; hp.scale.setScalar(cf.hs); hp.position.y-=d;
    var np=new THREE.Group(); np.position.set(0,nb.min.y,nc.z); body.add(np); np.updateMatrixWorld(true); np.attach(neck);
    np.scale.y=Math.max(.3,(nb.max.y-d-nb.min.y)/(nb.max.y-nb.min.y));
    var head=hp;
  }
  function limb(re,side,isArm){
    var parts=meshes.filter(function(o){ return re.test(o.name) && Math.sign(cen(o).x)===side; });
    var p=new THREE.Group(); if(!parts.length){ body.add(p); return p; }
    var top=parts.filter(function(o){ return /^(Leg|Sleeve|Tights)/.test(o.name); }); var b=glbBox(top.length?top:parts);
    var x=isArm ? side*Math.min(Math.abs(b.min.x),Math.abs(b.max.x)) : (b.min.x+b.max.x)/2;
    p.position.set(x,b.max.y,(b.min.z+b.max.z)/2); (isArm?body:g).add(p); p.updateMatrixWorld(true);
    if(!(isArm && cf.fixArms)) parts.forEach(function(o){ p.attach(o); });
    return p;
  }
  var legL=limb(LEG_RE,-1,false), legR=limb(LEG_RE,1,false), armL=limb(ARM_RE,-1,true), armR=limb(ARM_RE,1,true);
  g.scale.setScalar(GLB_K*(cf.s||1));
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR,body:body,head:head||root,az:0,glb:true};
  return g;
}
var _makePersonCode=makePerson;
makePerson=function(key){ return GLB_SRC[key] ? buildGlbPerson(key) : _makePersonCode(key); };
