'use strict';
/* ---------- 파츠 3D ---------- */
var geoCache = {};
var pinGeo = new THREE.CylinderGeometry(.045,.04,.5,8); pinGeo.rotateX(PI/2); pinGeo.translate(0,0,-.25);
var pinMat = new THREE.MeshStandardMaterial({color:0xf3ead7,roughness:1});
function partGeo(type){
  if(geoCache[type]) return geoCache[type];
  var def=PARTS[type];
  var sh=new THREE.Shape(def.outline().map(function(p){ return new THREE.Vector2(p[0],p[1]); }));
  var g=new THREE.ExtrudeGeometry(sh,{depth:def.thick*1.3,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2,curveSegments:2});
  geoCache[type]=g; return g;
}
function makePart(type, ghost){
  var def=PARTS[type], grp=new THREE.Group();
  var pc=new THREE.Color(def.color), mat=new THREE.MeshStandardMaterial({color:pc,emissive:pc.clone().multiplyScalar(.12),roughness:.85,metalness:0,flatShading:true});
  var pm=pinMat;
  if(ghost){ mat.transparent=true; mat.opacity=.7; pm=pinMat.clone(); pm.transparent=true; pm.opacity=.7; }
  var body=new THREE.Mesh(partGeo(type),mat); body.castShadow=!ghost; grp.add(body);
  grp.add(new THREE.Mesh(pinGeo,pm));
  grp.userData.mat=mat;
  return grp;
}
var _upV=new THREE.Vector3(0,1,0);
/* 몸통 표면 기준 좌표계: z=표면 법선(침이 들어가는 반대쪽), y=가능한 한 위쪽 */
function baseQuat(normal){
  var z=normal.clone().normalize();
  var y=_upV.clone().sub(z.clone().multiplyScalar(_upV.dot(z)));
  if(y.lengthSq()<1e-4){ y=new THREE.Vector3(0,0,-1); y.sub(z.clone().multiplyScalar(y.dot(z))); }
  y.normalize();
  var x=new THREE.Vector3().crossVectors(y,z).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
}
/* step = Z축(표면 법선) 회전, 45° 단위 / rx, ry = 파츠 자기 X, Y축 기울기, 도(°) 단위 */
function applyPose(grp, point, normal, step, rx, ry){
  var z=normal.clone().normalize(), D=PI/180;
  var q=baseQuat(z);
  q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),(step||0)*PI/4));
  if(rx) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),rx*D));
  if(ry) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry*D));
  grp.quaternion.copy(q);
  grp.position.copy(point).addScaledVector(z,-.02);
}
