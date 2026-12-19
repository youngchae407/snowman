'use strict';
/* ---------- three.js 세팅 ---------- */
var canvas = document.getElementById('gl');
var renderer = new THREE.WebGLRenderer({canvas:canvas, antialias:true, alpha:true, preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x000000, 0);

var scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf8bfc8, 38, 90);
var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
var cam = { az:0, pol:1.38, rad:17, target:new THREE.Vector3(0,4.9,0) };

var hemi = new THREE.HemisphereLight(0xffe6d8, 0xb7c9f0, 0.72); scene.add(hemi);
var sun = new THREE.DirectionalLight(0xffd3a8, 1.35);
sun.position.set(7,12,9); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-14; sun.shadow.camera.right=14; sun.shadow.camera.top=14; sun.shadow.camera.bottom=-12; sun.shadow.camera.far=45;
sun.shadow.bias = -0.0008;
scene.add(sun);
var rimLight = new THREE.DirectionalLight(0xa9cfff, 0.55); rimLight.position.set(-9,6,-8); scene.add(rimLight);

function fuzzy(mat, strength){
  mat.onBeforeCompile = function(sh){
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>',
      '#include <dithering_fragment>\n float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)),0.0,1.0), 2.2);\n gl_FragColor.rgb += rimF * vec3(0.78,0.88,1.0) * '+strength.toFixed(2)+';');
  };
}
function noiseTexture(){
  var c=document.createElement('canvas'); c.width=c.height=128; var g=c.getContext('2d');
  g.fillStyle='#ffffff'; g.fillRect(0,0,128,128);
  for(var i=0;i<1400;i++){ var a=Math.random()*0.22; g.fillStyle=(i%3?'rgba(185,205,236,':'rgba(255,255,255,')+a+')'; g.fillRect(Math.random()*128,Math.random()*128,2,2); }
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(3,3); t.encoding=THREE.sRGBEncoding; return t;
}
var snowTex = noiseTexture();

/* 땅: 가운데 반경 11까지는 평평하게 (눈 굴리기 영역) */
(function(){
  var g = new THREE.PlaneGeometry(70,70,50,50); g.rotateX(-PI/2);
  var pos = g.attributes.position;
  for(var i=0;i<pos.count;i++){
    var x=pos.getX(i), z=pos.getZ(i), d=Math.sqrt(x*x+z*z), k=Math.min(1, Math.max(0,(d-11)/10));
    pos.setY(i, (Math.sin(x*.5)*Math.cos(z*.45)*.35 + Math.sin(x*.2+z*.3)*.5)*k);
  }
  g.computeVertexNormals();
  var m = new THREE.MeshStandardMaterial({color:0xdde7f8, roughness:1, flatShading:true, map:snowTex});
  fuzzy(m,0.25);
  var ground = new THREE.Mesh(g,m); ground.receiveShadow = true; scene.add(ground);
})();

function addTree(x,z,s){
  var g=new THREE.Group();
  var trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.24*s,.9*s,6), new THREE.MeshStandardMaterial({color:0x8a6a56,flatShading:true,roughness:1}));
  trunk.position.y=.45*s; g.add(trunk);
  var green=new THREE.MeshStandardMaterial({color:0x6fae93,flatShading:true,roughness:1});
  var white=new THREE.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:1});
  for(var i=0;i<3;i++){
    var r=(1.5-i*.38)*s, h=(1.7-i*.2)*s, y=(.9+i*1.0)*s;
    var c=new THREE.Mesh(new THREE.ConeGeometry(r,h,7),green); c.position.y=y+h*.35; c.castShadow=true; g.add(c);
    var cap=new THREE.Mesh(new THREE.ConeGeometry(r*.72,h*.55,7),white); cap.position.y=y+h*.62; g.add(cap);
  }
  g.position.set(x,0,z); g.rotation.y=Math.random()*TAU; scene.add(g);
}
(function(){
  [[-12,-7,1.3],[-14,-1,1.5],[-12,7,1.1],[12,-8,1.4],[14,-2,1.6],[13,6,1.2],[-5,-13,1.5],[4,-14,1.3],[-17,-10,1.7],[17,-10,1.5],[-18,3,1.4],[18,4,1.5],[0,-18,1.8],[-10,13,1.2],[10,13,1.3]].forEach(function(s){ addTree(s[0],s[1],s[2]); });
  var rockM=new THREE.MeshStandardMaterial({color:0xa9afc2,flatShading:true,roughness:1}), capM=new THREE.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:1});
  [[-7,-5,.6],[8,-4,.5],[-9,4,.5],[9,6,.7]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.DodecahedronGeometry(r[2],0),rockM); m.position.set(r[0],r[2]*.55,r[1]); m.scale.y=.7; m.castShadow=true; scene.add(m);
    var c=new THREE.Mesh(new THREE.DodecahedronGeometry(r[2]*.8,0),capM); c.position.set(r[0],r[2]*.95,r[1]); c.scale.y=.45; scene.add(c);
  });
})();

/* 눈 내리기 */
var flakes;
(function(){
  var n=500, g=new THREE.BufferGeometry(), p=new Float32Array(n*3);
  for(var i=0;i<n;i++){ p[i*3]=(Math.random()-.5)*40; p[i*3+1]=Math.random()*20; p[i*3+2]=(Math.random()-.5)*40; }
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  var c=document.createElement('canvas'); c.width=c.height=32; var x=c.getContext('2d'); var gr=x.createRadialGradient(16,16,0,16,16,16);
  gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.fillRect(0,0,32,32);
  flakes=new THREE.Points(g,new THREE.PointsMaterial({size:.22,map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.9}));
  scene.add(flakes);
})();

/* ---------- 눈사람 / 눈덩이 ---------- */
var snowman = new THREE.Group(); scene.add(snowman);
var bodyMat = new THREE.MeshStandardMaterial({color:0xffffff, roughness:1, flatShading:true, map:snowTex});
fuzzy(bodyMat,0.5);
var ballGeo = new THREE.IcosahedronGeometry(1,2);
var bodyMeshes = [];      // 쌓인 뒤 [아랫몸통, 가운데, 머리]
var rolledBalls = [];     // 굴리는 단계에서 확정된 눈덩이
var trailDecals = [];
var decalGeo = new THREE.CircleGeometry(1,10); decalGeo.rotateX(-PI/2);
var decalMat = new THREE.MeshBasicMaterial({color:0x9db2d6, transparent:true, opacity:.6, depthWrite:false});
var MIN_R=0.5, FIX_R=0.95, MAX_R=2.0;

function makeBall(r,x,z){
  var m=new THREE.Mesh(ballGeo,bodyMat);
  m.scale.setScalar(r); m.position.set(x,r,z); m.castShadow=true; m.receiveShadow=true; m.userData.r=r;
  snowman.add(m); return m;
}

