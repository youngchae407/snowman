'use strict';
/* ---------- 손님 캐릭터 ----------
   레퍼런스 기준: 달걀형 얼굴 / 보이는 목 / 가닥 머리 / 뾰족한 귀·손 / 큰 외투 / 목 긴 부츠.
   이목구비는 눈 두 개와 코 하나만. 옷은 캐릭터마다 다르게. */
var PERSON={
 kid:    {s:.8,  skin:0xf6c7a6, hair:0x5a3a2a, coat:0xee4f5a, trim:0xf8eae2, pants:0x6f6c93, boot:0xffc94a, cuff:0xfff0c2, hat:'beanie', hc:0xee4f5a, outfit:'puffer'},
 grandma:{s:.95, skin:0xf0a686, hair:0xbab2dc, coat:0xa98ae0, trim:0xfff1f6, pants:0xe2d5cc, boot:0x7a5a46, cuff:0xb89a80, hat:'bun',    hc:0xbab2dc, outfit:'longcoat'},
 earmuff:{s:1.0, skin:0xd9a67f, hair:0x2f2c3a, coat:0xf3ead8, trim:0xb8c6e4, pants:0xb7a98a, boot:0x5a4636, cuff:0xc9a982, hat:'muff',   hc:0xff9a45, outfit:'vest', vest:0x3d57a0, noEars:true},
 bear:   {s:.8,  skin:0xeabd95, hair:0x7a4a30, coat:0xc27f48, trim:0xf3dcb8, pants:0xe8dcc8, boot:0x7a4a30, cuff:0xa8754f, hat:'bear',   hc:0xa8683a, outfit:'poncho', under:0xf3dcb8},
 beret:  {s:1.0, skin:0xbf8560, hair:0x2b2733, coat:0x5c92e0, trim:0xdce9fb, pants:0xf0e6e0, boot:0x2d3558, cuff:0x566a94, hat:'beret',  hc:0xe0486a, outfit:'peacoat'},
 oldman: {s:.98, skin:0xc99872, hair:0xf1f1f6, coat:0xffffff, trim:0xe9e9f0, pants:0x59557a, boot:0x6a4630, cuff:0x59557a, hat:'stache', hc:0xf1f1f6, outfit:'cardigan', vest:0x8a6a4a, shoe:true}
};
var person=null;
function pmat(c,ds){ var col=new THREE.Color(c); return new THREE.MeshStandardMaterial({color:col,emissive:col.clone().multiplyScalar(.1),flatShading:true,roughness:.85,side:ds?THREE.DoubleSide:THREE.FrontSide}); }
function pm(g,c,x,y,z,ds){ var m=new THREE.Mesh(g,pmat(c,ds)); m.position.set(x||0,y||0,z||0); m.castShadow=true; return m; }
function darker(c,k){ return new THREE.Color(c).multiplyScalar(k); }

/* 달걀형 머리: 단위 구를 위쪽은 살짝 좁게, 아래(턱)는 뾰족하게 */
function eggPt(x,y,z,k){ var s=y<0?1+.36*y:1-.06*y; return [x*.48*s*k, y*.62*k, z*.46*s*k]; }
function eggGeo(k,filter){
  var g=new THREE.IcosahedronGeometry(1,2).toNonIndexed(), p=g.attributes.position, out=[];
  for(var i=0;i<p.count;i+=3){
    var cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3, cy=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3, cz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3, l=Math.sqrt(cx*cx+cy*cy+cz*cz);
    if(filter && !filter(cx/l,cy/l,cz/l)) continue;
    for(var j=0;j<3;j++){ var q=eggPt(p.getX(i+j),p.getY(i+j),p.getZ(i+j),k); out.push(q[0],q[1],q[2]); }
  }
  var geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(out,3)); geo.computeVertexNormals(); return geo;
}
function onEgg(xu,yu){ return eggPt(xu,yu,Math.sqrt(Math.max(0,1-xu*xu-yu*yu)),1); }
var HF={
  short:function(x,y,z){ return y>(z>.3?.5:.02); },
  long: function(x,y,z){ return y>(z>.3?.42:-.55); },
  beanie:function(x,y,z){ return y>.3; },
  hood: function(x,y,z){ return y>(z>.3?.34:-.75); },
  side: function(x,y,z){ return y<.35 && y>-.12 && Math.abs(x)>.72 && z<.5; }
};
function lock(head,col,x,y,z,len,r,tilt){ var c=pm(new THREE.ConeGeometry(r,len,4),col,x,y-len/2,z); c.rotation.x=PI; c.rotation.z=tilt||0; head.add(c); }

function buildHead(cf){
  var h=new THREE.Group(), hat=cf.hat, hc=cf.hc, hair=cf.hair;
  h.add(pm(eggGeo(1),cf.skin));
  if(!cf.noEars) [-1,1].forEach(function(d){ var e=pm(new THREE.ConeGeometry(.075,.34,4),cf.skin,d*.6,.1,-.02); e.rotation.z=-d*(PI/2-.45); h.add(e); });
  [-1,1].forEach(function(d){ var p=onEgg(d*.36,.05), e=pm(new THREE.IcosahedronGeometry(.06,1),0x2b2733,p[0],p[1],p[2]+.004); e.scale.set(.8,1.2,.45); h.add(e); });
  var np=onEgg(0,-.18), n=pm(new THREE.ConeGeometry(.05,.12,4),darker(cf.skin,.86),0,np[1],np[2]+.02); n.rotation.x=PI/2; h.add(n);
  function shell(col,k,f){ h.add(pm(eggGeo(k,f),col,0,0,0,true)); }
  if(hat==='beanie'){
    shell(hc,1.13,HF.beanie);
    var ring=pm(new THREE.TorusGeometry(.53,.07,6,14),0xf8eae2,0,.225,0); ring.rotation.x=PI/2; ring.scale.set(1,.97,1); h.add(ring);
    h.add(pm(new THREE.IcosahedronGeometry(.15,1),0xffffff,0,.76,0));
    [-1,1].forEach(function(d){ lock(h,hair,d*.47,.16,.08,.3,.08,d*.08); });
  }
  if(hat==='bun'){
    shell(hair,1.07,HF.short);
    h.add(pm(new THREE.IcosahedronGeometry(.2,1),hair,0,.66,-.28));
    [-1,1].forEach(function(d){ h.add(pm(new THREE.IcosahedronGeometry(.1,1),hair,d*.5,-.05,-.1)); lock(h,hair,d*.46,-.02,.08,.26,.07,d*.1); });
  }
  if(hat==='muff'){
    shell(hair,1.07,HF.short);
    var bd=pm(new THREE.TorusGeometry(.62,.035,5,16,PI),0x3a3550,0,0,0); bd.scale.set(.88,1.0,.9); h.add(bd);
    [-1,1].forEach(function(d){ var e=pm(new THREE.CylinderGeometry(.2,.2,.14,14),hc,d*.55,0,0); e.rotation.z=PI/2; h.add(e); var f=pm(new THREE.CylinderGeometry(.15,.15,.16,12),darker(hc,.9),d*.555,0,0); f.rotation.z=PI/2; h.add(f); });
  }
  if(hat==='bear'){
    shell(hc,1.15,HF.hood);
    [-1,1].forEach(function(d){ var e=pm(new THREE.IcosahedronGeometry(.17,1),hc,d*.4,.7,-.02); e.scale.z=.65; h.add(e); var i=pm(new THREE.IcosahedronGeometry(.1,1),0xf3dcb8,d*.4,.7,.06); i.scale.z=.5; h.add(i); });
  }
  if(hat==='beret'){
    shell(hair,1.07,HF.long);
    var bk=pm(new THREE.IcosahedronGeometry(.5,1),hair,0,-.36,-.28); bk.scale.set(1.0,1.05,.6); h.add(bk);
    [-1,1].forEach(function(d){ lock(h,hair,d*.45,-.28,.1,.5,.1,d*.06); lock(h,hair,d*.38,-.28,.22,.42,.08,d*.04); });
    var br=pm(new THREE.CylinderGeometry(.54,.46,.18,14),hc,.07,.54,0); br.rotation.z=-.28; h.add(br);
    var st=pm(new THREE.ConeGeometry(.04,.1,4),hc,.0,.66,0); st.rotation.z=-.28; h.add(st);
  }
  if(hat==='stache'){
    shell(hair,1.06,HF.side);
    [-1,1].forEach(function(d){ h.add(pm(new THREE.IcosahedronGeometry(.13,1),hair,d*.5,.04,-.12)); var m=pm(new THREE.BoxGeometry(.25,.075,.09),hair,d*.125,-.205,.39); m.rotation.z=d*-.28; h.add(m); });
  }
  return h;
}

/* ----- 옷 ----- */
function lathe(pts,col,zs,seg){ var m=pm(new THREE.LatheGeometry(pts.map(function(p){ return new THREE.Vector2(p[0],p[1]); }),seg||14),col,0,0,0,true); m.scale.z=zs||.78; return m; }
function rAt(pts,y){ for(var i=1;i<pts.length;i++){ if(y<=pts[i][1]){ var a=pts[i-1],b=pts[i],t=(y-a[1])/Math.max(.0001,b[1]-a[1]); return a[0]+(b[0]-a[0])*Math.max(0,Math.min(1,t)); } } return pts[pts.length-1][0]; }
function coatPts(hemY,hemR,midY,midR,topY,shR){
  return [[hemR,hemY],[(hemR+midR)/2,(hemY+midY)/2],[midR,midY],[midR+(shR-midR)*.6,midY+(topY-midY)*.55],[shR*.97,topY-.22],[shR,topY-.1],[shR*.5,topY-.02],[.3,topY],[.001,topY]];
}
function puffPts(pts,n,amp){
  var y0=pts[0][1], y1=pts[pts.length-5][1], out=[];
  for(var i=0;i<=48;i++){ var t=i/48, y=y0+(y1-y0)*t, r=rAt(pts,y)+amp*Math.abs(Math.sin(t*PI*n)); out.push([r,y]); }
  for(var j=pts.length-4;j<pts.length;j++) out.push(pts[j]);
  return out;
}
function makeSleeve(cf,az,puffy){
  var a=new THREE.Group(), col=cf.sleeve||cf.coat;
  if(puffy){ var sp=[]; for(var i=0;i<=30;i++){ var t=i/30; sp.push([.13-.02*t+.04*Math.abs(Math.sin(t*PI*3)),-.02-.95*t]); } var sl=pm(new THREE.LatheGeometry(sp.map(function(p){ return new THREE.Vector2(p[0],p[1]); }),9),col,0,0,0,true); a.add(sl); }
  else a.add(pm(new THREE.CylinderGeometry(.17,.12,.95,9),col,0,-.46,0));
  a.add(pm(new THREE.IcosahedronGeometry(.19,1),col,0,0,0));
  a.add(pm(new THREE.CylinderGeometry(.14,.19,.24,6),cf.sleeveTrim||cf.trim,0,-1.0,0));
  var hand=pm(new THREE.ConeGeometry(.065,.46,5),cf.skin,0,-1.38,0); hand.rotation.x=PI; a.add(hand);
  return a;
}
function makeLeg(cf){
  var l=new THREE.Group();
  if(cf.shoe){
    l.add(pm(new THREE.CylinderGeometry(.14,.115,1.3,8),cf.pants,0,-.65,0));
    l.add(pm(new THREE.CylinderGeometry(.12,.125,.07,8),darker(cf.pants,.8),0,-1.27,0));
    var sh=pm(new THREE.IcosahedronGeometry(.2,1),cf.boot,0,-1.43,.06); sh.scale.set(.85,.6,1.55); l.add(sh);
  } else {
    l.add(pm(new THREE.CylinderGeometry(.14,.11,.62,8),cf.pants,0,-.32,0));
    l.add(pm(new THREE.CylinderGeometry(.17,.2,.3,5),cf.cuff,0,-.72,0));
    l.add(pm(new THREE.CylinderGeometry(.15,.13,.68,8),cf.boot,0,-1.18,0));
    var ft=pm(new THREE.IcosahedronGeometry(.2,1),cf.boot,0,-1.43,.06); ft.scale.set(.85,.6,1.5); l.add(ft);
  }
  return l;
}
function addButtons(body,pts,ys,xs,col){ ys.forEach(function(y){ xs.forEach(function(x){ var r=rAt(pts,y); body.add(pm(new THREE.IcosahedronGeometry(.05,1),col,x,y,Math.sqrt(Math.max(0,r*r-x*x))*.78+.01)); }); }); }

function makePerson(key){
  var cf=PERSON[key], g=new THREE.Group(), body=new THREE.Group(); g.add(body);
  var legL=makeLeg(cf), legR=makeLeg(cf); legL.position.set(-.2,1.56,0); legR.position.set(.2,1.56,0); g.add(legL); g.add(legR);
  var o=cf.outfit, pts, puffy=false, az=.3, collarCol=cf.trim;
  if(o==='puffer'){
    pts=coatPts(1.9,.66,2.6,.64,3.28,.64); body.add(lathe(puffPts(pts,4,.07),cf.coat)); puffy=true; collarCol=cf.coat;
    body.add(lathe([[.7,1.88],[.72,1.96],[.7,2.04],[.001,2.04]].slice(0,3),cf.trim,.78));
  }
  if(o==='longcoat'){
    pts=coatPts(1.0,.98,2.5,.72,3.28,.66); body.add(lathe(pts,cf.coat));
    var belt=lathe([[rAt(pts,2.44)+.02,2.44],[rAt(pts,2.58)+.02,2.58]],0x8a6aa8,.78); body.add(belt);
    body.add(lathe([[.99,.99],[.99,1.08]],cf.trim,.78));
    var fur=pm(new THREE.TorusGeometry(.4,.14,8,16),cf.trim,0,3.24,0); fur.rotation.x=PI/2; fur.scale.set(1,.85,1); body.add(fur);
    body.add(pm(new THREE.IcosahedronGeometry(.07,1),0xf2c85a,.26,3.0,.4));
    az=.34;
  }
  if(o==='vest'){
    pts=coatPts(1.75,.8,2.5,.64,3.28,.64); body.add(lathe(pts,cf.coat));
    var vp=[[rAt(pts,2.0)+.04,2.0],[rAt(pts,2.4)+.04,2.4],[rAt(pts,2.8)+.04,2.8],[rAt(pts,3.0)+.04,3.0]]; body.add(lathe(vp,cf.vest,.8));
    body.add(lathe([[rAt(pts,1.72)+.01,1.72],[rAt(pts,1.82)+.01,1.82]],cf.trim,.78));
    body.add(pm(new THREE.BoxGeometry(.3,.22,.06),darker(cf.vest,.85),.18,2.5,rAt(pts,2.5)*.78+.07));
  }
  if(o==='poncho'){
    var tun=coatPts(1.7,.74,2.5,.62,3.28,.64); body.add(lathe(tun,cf.under));
    pts=[[1.12,2.0],[.98,2.45],[.84,2.85],[.66,3.1],[.62,3.24],[.3,3.3],[.001,3.3]]; body.add(lathe(pts,cf.coat,.84));
    body.add(lathe([[1.13,2.0],[1.14,2.14],[1.1,2.2]].slice(0,2),cf.trim,.84));
    az=.2;
  }
  if(o==='peacoat'){
    pts=coatPts(1.6,.9,2.55,.6,3.28,.64); body.add(lathe(pts,cf.coat));
    body.add(lathe([[rAt(pts,2.48)+.02,2.48],[rAt(pts,2.62)+.02,2.62]],darker(cf.coat,.55),.78));
    body.add(lathe([[.91,1.59],[.92,1.68]],cf.trim,.78));
    addButtons(body,pts,[2.95,2.75,2.3,2.1,1.9],[-.14,.14],0x2d3558);
  }
  if(o==='cardigan'){
    pts=coatPts(1.8,.8,2.5,.64,3.28,.64); body.add(lathe(pts,cf.coat));
    var cp=[[rAt(pts,2.0)+.04,2.0],[rAt(pts,2.4)+.04,2.4],[rAt(pts,2.8)+.04,2.8],[rAt(pts,3.0)+.04,3.0]]; body.add(lathe(cp,cf.vest,.8));
    addButtons(body,[[.8,1.8],[.8,2.9]].map(function(p){return [p[0]+.06,p[1]];}),[2.7,2.45,2.2],[0],0xf2c85a);
    var bt=pm(new THREE.IcosahedronGeometry(.07,1),0xe0486a,0,3.3,.38); body.add(bt);
    [-1,1].forEach(function(d){ var w=pm(new THREE.ConeGeometry(.1,.2,4),0xe0486a,d*.15,3.3,.38); w.rotation.z=-d*PI/2; body.add(w); });
  }
  // 목 + 높은 칼라
  body.add(pm(new THREE.CylinderGeometry(.115,.125,.55,8),cf.skin,0,3.42,0));
  body.add(lathe([[.3,3.14],[.4,3.16],[.44,3.26],[.38,3.38],[.29,3.32],[.28,3.16]],o==='cardigan'?0xffffff:collarCol,.85,12));
  // 팔
  var armL=makeSleeve(cf,az,puffy), armR=makeSleeve(cf,az,puffy);
  armL.position.set(-.64,3.1,0); armR.position.set(.64,3.1,0); armL.rotation.z=-az; armR.rotation.z=az; body.add(armL); body.add(armR);
  var head=buildHead(cf); head.position.set(0,4.2,0); head.scale.setScalar(1.1); body.add(head);
  g.scale.setScalar(cf.s*.9);
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR,body:body,head:head,az:az};
  return g;
}
