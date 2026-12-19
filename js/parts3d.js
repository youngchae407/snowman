'use strict';
/* ---------- 파츠 3D ---------- */
var geoCache = {};
var pinGeo = new THREE.CylinderGeometry(.045,.04,.5,8); pinGeo.rotateX(PI/2); pinGeo.translate(0,0,-.25);
var pinMat = new THREE.MeshStandardMaterial({color:0xf3ead7,roughness:1});
function partGeo(type){
  if(geoCache[type]) return geoCache[type];
  var def=PARTS[type];
  var sh=new THREE.Shape(def.outline().map(function(p){ return new THREE.Vector2(p[0],p[1]); }));
  var g=new THREE.ExtrudeGeometry(sh,{depth:def.thick,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2,curveSegments:1});
  geoCache[type]=g; return g;
}
function makePart(type, ghost){
  var def=PARTS[type], grp=new THREE.Group();
  var mat=new THREE.MeshStandardMaterial({color:def.color,roughness:.95,metalness:0});
  var pm=pinMat;
  if(ghost){ mat.transparent=true; mat.opacity=.7; pm=pinMat.clone(); pm.transparent=true; pm.opacity=.7; }
  var body=new THREE.Mesh(partGeo(type),mat); body.castShadow=!ghost; grp.add(body);
  grp.add(new THREE.Mesh(pinGeo,pm));
  grp.userData.mat=mat;
  return grp;
}
function applyPose(grp, point, normal, step){
  var z=normal.clone().normalize();
  var up=new THREE.Vector3(0,1,0);
  var y=up.clone().sub(z.clone().multiplyScalar(up.dot(z)));
  if(y.lengthSq()<1e-4){ y=new THREE.Vector3(0,0,-1); y.sub(z.clone().multiplyScalar(y.dot(z))); }
  y.normalize();
  var x=new THREE.Vector3().crossVectors(y,z).normalize();
  var q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
  var qa=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1), step*PI/4);
  grp.quaternion.copy(q).multiply(qa);
  grp.position.copy(point).addScaledVector(z,-.02);
}

