'use strict';
/* ---------- 손님 캐릭터 ----------
   기준: 캐릭터 시트(달걀형 얼굴 / 보이는 목 / 둥근 귀·코·손 / 면이 보이는 클레이 로우폴리).
   이목구비는 눈 두 개와 코 하나만. 뾰족한 끝이 없게(귀, 손, 머리 가닥 전부 둥글거나 평평하게 끝냄).
   캐릭터마다 체형(hp=얼굴형, hs=머리 크기, s=키)과 옷이 다르다. */
var PERSON={
 kid:    {s:.78, hs:1.32, hp:{w:.54,h:.54,d:.5,c:.22},  skin:0xffc19a, hair:0x754637, coat:0xee4f5a, trim:0xf8eae2, pants:0x6f6c93, boot:0xffc94a, cuff:0xf8eae2, hat:'beanie', hc:0xee4f5a, outfit:'puffer'},
 grandma:{s:.95, hs:1.1,  hp:{w:.46,h:.6,d:.44,c:.34},  skin:0xf3a98d, hair:0xbab2dc, coat:0xa98ae0, trim:0xffe9df, pants:0xe4c5a6, boot:0x80503d, cuff:0x80503d, hat:'bun',    hc:0xbab2dc, outfit:'longcoat'},
 earmuff:{s:1.0, hs:1.06, hp:{w:.46,h:.58,d:.44,c:.3},  skin:0xd9a67f, hair:0x2f2c3a, coat:0xfaefd8, trim:0xfaefd8, pants:0xb7a98a, boot:0x784c38, cuff:0xc89564, hat:'muff',   hc:0xff9a45, outfit:'vest', vest:0x3d57a0, noEars:true},
 bear:   {s:.8,  hs:1.28, hp:{w:.5,h:.55,d:.48,c:.24},  skin:0xffc49c, hair:0x67402e, coat:0xc27f48, trim:0xfff0d5, pants:0xfff0d5, boot:0x67402e, cuff:0x855235, hat:'bear',   hc:0xa8683a, outfit:'poncho', under:0xfff0d5},
 beret:  {s:1.0, hs:1.06, hp:{w:.46,h:.6,d:.44,c:.3},   skin:0xbf8560, hair:0x2b2733, coat:0x5c92e0, trim:0xffffff, pants:0xe9e2df, boot:0x202238, cuff:0x202238, hat:'beret',  hc:0xe0486a, outfit:'peacoat'},
 oldman: {s:.98, hs:1.14, hp:{w:.5,h:.6,d:.48,c:.26},   skin:0xc99872, hair:0xf6f2ee, coat:0xffffff, trim:0xffffff, pants:0x59557a, boot:0x694331, cuff:0x59557a, hat:'stache', hc:0xf6f2ee, outfit:'cardigan', vest:0x8a6a4a, shoe:true}
};
var person=null;
function pmat(c,ds){ var col=new THREE.Color(c); return new THREE.MeshStandardMaterial({color:col,emissive:col.clone().multiplyScalar(.1),flatShading:true,roughness:.85,side:ds?THREE.DoubleSide:THREE.FrontSide}); }
function pm(g,c,x,y,z,ds){ var m=new THREE.Mesh(g,pmat(c,ds)); m.position.set(x||0,y||0,z||0); m.castShadow=true; return m; }
function darker(c,k){ return new THREE.Color(c).multiplyScalar(k); }
function blob(r,c,x,y,z,sx,sy,sz){ var m=pm(new THREE.IcosahedronGeometry(r,1),c,x,y,z); m.scale.set(sx||1,sy||1,sz||1); return m; }

/* 달걀형 머리: 위는 넓고 아래(턱)는 둥글게 좁아진다. 얼굴형은 캐릭터마다 HP로 다름 */
var HP={w:.48,h:.62,d:.46,c:.36};
function eggPt(x,y,z,k){ var s=y<0?1+HP.c*y:1-.05*y; return [x*HP.w*s*k, y*HP.h*k, z*HP.d*s*k]; }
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
  beanie:function(x,y,z){ return y>.3; },
  hood: function(x,y,z){ return z<.3 ? y>-.78 : y>.8; },
  bangs:function(x,y,z){ return z>.25 && y>.42 && y<.82; },
  side: function(x,y,z){ return y<.35 && y>-.12 && Math.abs(x)>.72 && z<.5; },
  kidHair:function(x,y,z){ return y>.0 && y<.4 && (Math.abs(x)>.74 || z<-.4); },
  granny:function(x,y,z){ return z>.3 ? y>(.54-.4*Math.abs(x)) : y>-.72; },
  long: function(x,y,z){ return z>.3 ? y>.32 : y>-.9; }
};
function strand(h,col,x,y,z,w,len,d,tilt){ var b=pm(new THREE.BoxGeometry(w,len,d),col,x,y-len/2,z); b.rotation.z=tilt||0; h.add(b); }

function buildHead(cf){
  HP=cf.hp; var h=new THREE.Group(), hat=cf.hat, hc=cf.hc, hair=cf.hair, w=HP.w;
  h.add(pm(eggGeo(1),cf.skin));
  // 귀: 둥글고 납작한 잎 모양 (끝이 뾰족하지 않음)
  if(!cf.noEars) [-1,1].forEach(function(d){ var e=blob(.11,cf.skin,d*(w+.015),-.02,-.02,.45,1.2,.8); e.rotation.z=d*.2; h.add(e); });
  // 눈 두 개, 코 하나
  [-1,1].forEach(function(d){ var p=onEgg(d*.36,.05); h.add(blob(.06,0x2b2733,p[0],p[1],p[2]+.004,.78,1.2,.42)); });
  var np=onEgg(0,-.18); h.add(blob(cf.hat==='stache'?.075:.05,darker(cf.skin,.9),0,np[1],np[2]+.018,1,.95,.9));
  function shell(col,k,f){ h.add(pm(eggGeo(k,f),col,0,0,0,true)); }
  if(hat==='beanie'){
    shell(hc,1.14,HF.beanie);
    var ring=pm(new THREE.TorusGeometry(w*1.1,.085,6,16),0xf8eae2,0,.235,0); ring.rotation.x=PI/2; ring.scale.set(1,HP.d/w,1); h.add(ring);
    h.add(pm(new THREE.IcosahedronGeometry(.17,1),0xf2efef,0,.78,0));
    shell(hair,1.03,HF.kidHair);
  }
  if(hat==='bun'){
    shell(hair,1.06,HF.granny);
    h.add(blob(.23,hair,0,.72,-.26)); h.add(blob(.17,hair,0,.58,-.22));
    [-1,1].forEach(function(d){ var c=pm(new THREE.TorusGeometry(.085,.045,6,10),hair,d*(w*.92),-.46,.1); c.rotation.y=PI/2; h.add(c); h.add(blob(.085,hair,d*(w*.9),-.46,.1)); });
  }
  if(hat==='muff'){
    shell(hair,1.08,HF.short);
    var bd=pm(new THREE.TorusGeometry(.64,.03,5,18,PI),0x2a2630,0,0,0); bd.scale.set(.86,1.0,.9); h.add(bd);
    [-1,1].forEach(function(d){ var e=pm(new THREE.CylinderGeometry(.22,.22,.17,16),hc,d*(w+.1),-.02,0); e.rotation.z=PI/2; h.add(e); var f=pm(new THREE.CylinderGeometry(.16,.16,.19,12),darker(hc,.92),d*(w+.1),-.02,0); f.rotation.z=PI/2; h.add(f); });
  }
  if(hat==='bear'){
    shell(hc,1.16,HF.hood);
    shell(hair,1.05,HF.bangs);
    [-1,1].forEach(function(d){ h.add(blob(.19,hc,d*.42,.72,-.02,1,1,.7)); h.add(blob(.11,0xfff0d5,d*.42,.72,.08,1,1,.5)); });
  }
  if(hat==='beret'){
    shell(hair,1.07,HF.long);
    strand(h,hair,-.46,-.1,.02,.17,.95,.3); strand(h,hair,.46,-.1,.02,.17,.95,.3);
    h.add(pm(new THREE.BoxGeometry(.98,1.05,.2),hair,0,-.62,-.3));
    var br=pm(new THREE.CylinderGeometry(.56,.47,.2,16),hc,.08,.58,0); br.rotation.z=-.26; h.add(br);
    var stem=pm(new THREE.CylinderGeometry(.035,.04,.1,8),hc,.06,.7,0); stem.rotation.z=-.26; h.add(stem);
  }
  if(hat==='stache'){
    [-1,1].forEach(function(d){ h.add(blob(.15,hair,d*(w+.02),.2,-.1)); h.add(blob(.12,hair,d*(w+.06),.08,-.02)); h.add(blob(.11,hair,d*(w+.02),.3,-.02));
      var m=blob(.16,hair,d*.14,-.2,.4,1.25,.65,.7); m.rotation.z=d*-.25; h.add(m); });
  }
  return h;
}

/* ----- 옷 ----- */
function lathe(pts,col,zs,seg){ var m=pm(new THREE.LatheGeometry(pts.map(function(p){ return new THREE.Vector2(p[0],p[1]); }),seg||16),col,0,0,0,true); m.scale.z=zs||.78; return m; }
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
function makeSleeve(cf,puffy,cuffCol){
  var a=new THREE.Group(), col=cf.sleeve||cf.coat;
  if(puffy){ var sp=[]; for(var i=0;i<=30;i++){ var t=i/30; sp.push([.14-.02*t+.045*Math.abs(Math.sin(t*PI*3)),-.02-.95*t]); } a.add(pm(new THREE.LatheGeometry(sp.map(function(p){ return new THREE.Vector2(p[0],p[1]); }),10),col,0,0,0,true)); }
  else a.add(pm(new THREE.CylinderGeometry(.17,.125,.95,10),col,0,-.46,0));
  a.add(blob(.19,col,0,0,0));
  a.add(pm(new THREE.CylinderGeometry(.15,.2,.26,10),cuffCol||cf.sleeveTrim||cf.trim,0,-1.0,0));
  var hand=blob(.1,cf.skin,0,-1.3,0,.8,1.9,.7); a.add(hand);
  return a;
}
function makeLeg(cf){
  var l=new THREE.Group();
  if(cf.shoe){
    l.add(pm(new THREE.CylinderGeometry(.14,.12,1.3,10),cf.pants,0,-.65,0));
    l.add(pm(new THREE.CylinderGeometry(.125,.13,.07,10),darker(cf.pants,.8),0,-1.27,0));
    l.add(blob(.2,cf.boot,0,-1.42,.06,.85,.6,1.55));
    var so=pm(new THREE.CylinderGeometry(.2,.2,.06,12),darker(cf.boot,.55),0,-1.54,.06); so.scale.set(.85,1,1.6); l.add(so);
  } else {
    l.add(pm(new THREE.CylinderGeometry(.14,.11,.62,10),cf.pants,0,-.32,0));
    l.add(pm(new THREE.CylinderGeometry(.185,.2,.3,10),cf.cuff,0,-.72,0));
    l.add(pm(new THREE.CylinderGeometry(.16,.14,.68,10),cf.boot,0,-1.18,0));
    l.add(blob(.2,cf.boot,0,-1.42,.06,.85,.6,1.5));
  }
  return l;
}
function addButtons(body,pts,ys,xs,col){ ys.forEach(function(y){ xs.forEach(function(x){ var r=rAt(pts,y); body.add(blob(.055,col,x,y,Math.sqrt(Math.max(0,r*r-x*x))*.78+.01)); }); }); }
function furRing(body,y,r,t,col,lumps){
  var f=pm(new THREE.TorusGeometry(r,t,8,18),col,0,y,0); f.rotation.x=PI/2; f.scale.set(1,.85,1); body.add(f);
  for(var i=0;i<lumps;i++){ var a=i/lumps*TAU; body.add(blob(t*.8,col,Math.cos(a)*r,y,Math.sin(a)*r*.85)); }
}

function makePerson(key){
  var cf=PERSON[key], g=new THREE.Group(), body=new THREE.Group(); g.add(body);
  var legL=makeLeg(cf), legR=makeLeg(cf); legL.position.set(-.2,1.56,0); legR.position.set(.2,1.56,0); g.add(legL); g.add(legR);
  var o=cf.outfit, pts, puffy=false, az=.3, collarCol=cf.trim, cuffCol=null, collarTop=3.34;
  if(o==='puffer'){
    pts=coatPts(1.95,.7,2.6,.66,3.28,.66); body.add(lathe(puffPts(pts,4,.07),cf.coat)); puffy=true; collarCol=cf.trim; cuffCol=cf.coat;
    furRing(body,3.3,.36,.18,cf.trim,10);
  }
  if(o==='longcoat'){
    pts=coatPts(1.0,1.0,2.5,.72,3.28,.66); body.add(lathe(pts,cf.coat));
    body.add(lathe([[rAt(pts,2.44)+.02,2.44],[rAt(pts,2.6)+.02,2.6]],0x705396,.78));
    body.add(lathe([[1.01,.99],[1.02,1.1]],cf.trim,.78));
    furRing(body,3.26,.36,.2,cf.trim,12);
    body.add(blob(.075,0xedb94f,.24,3.02,.42));
    az=.34; cuffCol=cf.trim; collarTop=3.3;
  }
  if(o==='vest'){
    pts=coatPts(1.75,.8,2.5,.64,3.28,.64); body.add(lathe(pts,cf.coat));
    var vp0=coatPts(1.95,.86,2.5,.7,3.06,.7); body.add(lathe(puffPts(vp0,5,.022),cf.vest,.8));
    body.add(pm(new THREE.BoxGeometry(.3,.24,.07),darker(cf.vest,.85),.2,2.55,rAt(vp0,2.55)*.8+.06));
    cuffCol=cf.coat;
  }
  if(o==='poncho'){
    var tun=coatPts(1.7,.74,2.5,.62,3.28,.64); body.add(lathe(tun,cf.under));
    pts=[[1.18,2.0],[1.0,2.45],[.84,2.85],[.66,3.1],[.62,3.24],[.3,3.3],[.001,3.3]]; body.add(lathe(pts,cf.coat,.84));
    body.add(lathe([[1.19,2.0],[1.2,2.2],[1.16,2.26]],cf.trim,.84));
    furRing(body,3.3,.36,.1,cf.trim,0);
    az=.2; cuffCol=cf.trim;
  }
  if(o==='peacoat'){
    pts=coatPts(1.6,.92,2.55,.6,3.28,.64); body.add(lathe(pts,cf.coat));
    body.add(lathe([[rAt(pts,2.48)+.02,2.48],[rAt(pts,2.64)+.02,2.64]],0xffffff,.78));
    body.add(pm(new THREE.BoxGeometry(.2,.17,.06),cf.coat,0,2.56,rAt(pts,2.56)*.78+.04));
    addButtons(body,pts,[2.95,2.78,2.3,2.1,1.9],[-.14,.14],0x202238);
    [-1,1].forEach(function(d){ var c=pm(new THREE.BoxGeometry(.34,.05,.26),0xffffff,d*.2,3.26,.34); c.rotation.z=d*-.5; c.rotation.x=.4; body.add(c); });
    cuffCol=cf.trim; collarCol=cf.coat; collarTop=3.26;
  }
  if(o==='cardigan'){
    pts=coatPts(1.75,.8,2.35,.9,3.28,.66); body.add(lathe(pts,cf.coat));
    var cp=coatPts(1.85,.86,2.35,.94,3.06,.7); body.add(lathe(cp,cf.vest,.82));
    [2.75,2.5,2.25].forEach(function(y){ body.add(blob(.06,0xefb846,0,y,rAt(cp,y)*.82+.02)); });
    body.add(blob(.075,0xd64346,0,3.28,.4)); [-1,1].forEach(function(d){ var w=blob(.11,0xd64346,d*.17,3.28,.4,1.2,.8,.7); body.add(w); });
    cuffCol=cf.trim; collarCol=0xffffff;
  }
  // 목 + 칼라
  body.add(pm(new THREE.CylinderGeometry(.125,.14,.6,10),cf.skin,0,3.42,0));
  if(o!=='puffer'&&o!=='longcoat'&&o!=='poncho') body.add(lathe([[.3,3.14],[.4,3.16],[.44,collarTop-.12],[.38,collarTop],[.29,collarTop-.06],[.28,3.16]],collarCol,.85,14));
  // 팔
  var armL=makeSleeve(cf,puffy,cuffCol), armR=makeSleeve(cf,puffy,cuffCol);
  armL.position.set(-.64,3.1,0); armR.position.set(.64,3.1,0); armL.rotation.z=-az; armR.rotation.z=az; body.add(armL); body.add(armR);
  var head=buildHead(cf); head.position.set(0,3.46+HP.h*cf.hs,0); head.scale.setScalar(cf.hs); body.add(head);
  g.scale.setScalar(cf.s*.9);
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR,body:body,head:head,az:az};
  return g;
}
