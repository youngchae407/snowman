'use strict';

/* ---------------------------------------------------------------
   눈코입 공방 프로토타입 v0.2
   - 눈 굴리기 -> 쌓기 -> 파츠 꾸미기 -> 손님(AI) 평가
   - 손님 이미지는 assets/<key>_<mood>.png 가 있으면 사용, 없으면 이모지
---------------------------------------------------------------- */

var PI = Math.PI, TAU = PI * 2;
var SHOP_SAT = 1.06;    /* 가게 안 채도 */
var SCENE_SAT = 1.25;   /* 3D 배경·캐릭터 채도 (1 = 원래대로). UI에는 적용 안 됨 */
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }

/* ---------- 파츠 정의 (머리 반지름 = 1 단위 기준 크기) ---------- */
function circlePts(r, n){ var a=[]; for(var i=0;i<n;i++){ var t=i/n*TAU; a.push([Math.cos(t)*r, Math.sin(t)*r]); } return a; }
function arcPts(rOut, rIn, spanDeg){
  var h = spanDeg*PI/360, c = -PI/2, n = 8, pts = [], i, t;
  for(i=0;i<=n;i++){ t = c-h + (2*h)*i/n; pts.push([Math.cos(t)*rOut, Math.sin(t)*rOut]); }
  for(i=n;i>=0;i--){ t = c-h + (2*h)*i/n; pts.push([Math.cos(t)*rIn, Math.sin(t)*rIn]); }
  var rm=(rOut+rIn)/2, off = rm*Math.sin(h)/h;
  return pts.map(function(p){ return [p[0], p[1]+off]; });
}
function capsulePts(len, h){
  var r=h/2, a=[], i, t, n=5;
  for(i=0;i<=n;i++){ t = -PI/2 + PI*i/n; a.push([len/2-r+Math.cos(t)*r, Math.sin(t)*r]); }
  for(i=0;i<=n;i++){ t = PI/2 + PI*i/n; a.push([-len/2+r+Math.cos(t)*r, Math.sin(t)*r]); }
  return a;
}
function bez(p0,p1,p2,p3,n){ var a=[],i,t,u; for(i=1;i<=n;i++){ t=i/n; u=1-t;
  a.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0], u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]); } return a; }
function dropPts(){
  var p=[[0,0.24]];
  p=p.concat(bez([0,.24],[.06,.12],[.17,.02],[.17,-.06],5));
  p=p.concat(bez([.17,-.06],[.17,-.14],[.09,-.2],[0,-.2],4));
  p=p.concat(bez([0,-.2],[-.09,-.2],[-.17,-.14],[-.17,-.06],4));
  p=p.concat(bez([-.17,-.06],[-.17,.02],[-.06,.12],[0,.24],5));
  p.pop(); return p;
}
var PARTS = {
  carrot:  { label:'당근',   desc:'주황색 뾰족한 삼각 원뿔(코)', color:0xff8f2d, qty:1, thick:0.14, outline:function(){ return [[-.12,-.14],[-.12,.14],[.62,0]]; } },
  arc:     { label:'호',     desc:'검은 반달 모양 호', color:0x2b2b36, qty:2, thick:0.09, outline:function(){ return arcPts(.22,.15,130); } },
  rod:     { label:'막대',   desc:'검은 긴 막대', color:0x2b2b36, qty:2, thick:0.09, outline:function(){ return capsulePts(.7,.12); } },
  triangle:{ label:'삼각형', desc:'초록 삼각형', color:0x3fae7a, qty:2, thick:0.09, outline:function(){ return [[-.2,-.18],[-.2,.18],[.24,0]]; } },
  drop:    { label:'물방울', desc:'빨간 물방울', color:0xe5484d, qty:2, thick:0.09, outline:dropPts },
  dot_S:   { label:'작은 점',desc:'작은 검은 점', color:0x2b2b36, qty:3, thick:0.09, outline:function(){ return circlePts(.09,10); } },
  dot_M:   { label:'중간 점',desc:'중간 크기 검은 점', color:0x2b2b36, qty:2, thick:0.09, outline:function(){ return circlePts(.14,12); } },
  dot_L:   { label:'큰 점',  desc:'큰 검은 점', color:0x2b2b36, qty:1, thick:0.09, outline:function(){ return circlePts(.2,14); } },
  disc:    { label:'원판',   desc:'회청색 둥근 원판', color:0x7f8cb0, qty:2, thick:0.07, outline:function(){ return circlePts(.26,16); } }
};
function starPts(R,r){ var a=[],i; for(i=0;i<10;i++){ var t=-PI/2+i*PI/5, rr=i%2?r:R; a.push([Math.cos(t)*rr,-Math.sin(t)*rr]); } return a; }
function heartPts(k){ var a=[],i,n=20; for(i=0;i<n;i++){ var t=i/n*TAU; a.push([k*16*Math.pow(Math.sin(t),3)/16, k*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16]); } return a; }
function leafPts(){ var a=[],i,n=8; for(i=0;i<=n;i++){ var t=i/n; a.push([-.3+.6*t, Math.sin(t*PI)*.14]); } for(i=n-1;i>0;i--){ var t2=i/n; a.push([-.3+.6*t2, -Math.sin(t2*PI)*.14]); } return a; }
PARTS.star={label:'별',desc:'노란 별',color:0xffc83d,qty:2,thick:.08,price:25,outline:function(){ return starPts(.26,.11); }};
PARTS.heart={label:'하트',desc:'분홍 하트',color:0xff6f91,qty:2,thick:.08,price:30,outline:function(){ return heartPts(.3); }};
PARTS.leaf={label:'잎',desc:'초록 잎사귀',color:0x5fbf6f,qty:2,thick:.07,price:30,outline:leafPts};
PARTS.crescent={label:'초승달',desc:'노란 초승달',color:0xffe27a,qty:1,thick:.08,price:40,outline:function(){ return arcPts(.3,.14,220); }};
PARTS.button={label:'단추',desc:'갈색 네모 단추',color:0x6b4a3a,qty:3,thick:.08,price:20,outline:function(){ return [[-.1,-.1],[.1,-.1],[.1,.1],[-.1,.1]]; }};
PARTS.branch={label:'나뭇가지',desc:'갈색 긴 나뭇가지',color:0x8a6a56,qty:2,thick:.09,price:45,outline:function(){ return capsulePts(1.3,.1); }};
PARTS.bow={label:'나비넥타이',desc:'빨간 나비넥타이',color:0xe5484d,qty:1,thick:.09,price:60,outline:function(){ return [[-.3,-.17],[-.3,.17],[-.04,.04],[.04,.04],[.3,.17],[.3,-.17],[.04,-.04],[-.04,-.04]]; }};
PARTS.tophat={label:'모자',desc:'검은 높은 모자',color:0x2b2b36,qty:1,thick:.1,price:80,outline:function(){ return [[-.34,-.06],[.34,-.06],[.34,.04],[.2,.04],[.2,.42],[-.2,.42],[-.2,.04],[-.34,.04]]; }};

/* 뾰족한 모서리를 둥글게: 각 꼭짓점을 반지름 r 안쪽에서 2차 베지어로 깎는다 */
function roundPoly(pts,r,segs){
  var n=pts.length, out=[], i, k;
  for(i=0;i<n;i++){
    var p=pts[i], a=pts[(i+n-1)%n], b=pts[(i+1)%n];
    var da=Math.hypot(a[0]-p[0],a[1]-p[1]), db=Math.hypot(b[0]-p[0],b[1]-p[1]);
    if(da<1e-6||db<1e-6){ out.push(p); continue; }
    var d=Math.min(r,da*.45,db*.45), A=[p[0]+(a[0]-p[0])/da*d,p[1]+(a[1]-p[1])/da*d], B=[p[0]+(b[0]-p[0])/db*d,p[1]+(b[1]-p[1])/db*d];
    for(k=0;k<=segs;k++){ var t=k/segs,u=1-t; out.push([u*u*A[0]+2*u*t*p[0]+t*t*B[0], u*u*A[1]+2*u*t*p[1]+t*t*B[1]]); }
  }
  return out;
}
function softenPart(type,r){ var f=PARTS[type].outline; PARTS[type].outline=function(){ return roundPoly(f(),r,3); }; }
[['carrot',.12],['arc',.03],['rod',.0],['triangle',.07],['drop',.05],['star',.035],['heart',.03],['leaf',.04],['crescent',.035],['button',.04],['bow',.045],['tophat',.035]].forEach(function(a){ if(a[1]) softenPart(a[0],a[1]); });
var BASE_PARTS = ['carrot','arc','rod','triangle','drop','dot_S','dot_M','dot_L','disc'];
var SHOP_PARTS = ['button','leaf','star','heart','crescent','branch','bow','tophat'];
var TRAY_ORDER = BASE_PARTS.concat(SHOP_PARTS);
var SAVE_KEY='snowman_workshop_v1', owned={};
function loadSave(){ try{ var d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); if(d){ state.coins=d.coins|0; owned=d.owned||{}; } }catch(e){} }
function saveGame(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify({coins:state.coins,owned:owned})); }catch(e){} }
function isOwned(t){ return BASE_PARTS.indexOf(t)>=0 || state.free || !!owned[t]; }

function hex(n){ return '#'+('000000'+n.toString(16)).slice(-6); }
function pathD(type){
  return PARTS[type].outline().map(function(p,i){ return (i?'L':'M')+(p[0]*100).toFixed(1)+' '+(-p[1]*100).toFixed(1); }).join('')+'Z';
}
var _pfid=0;
function partSvgGroup(type, step){
  var pts=PARTS[type].outline(), d=pathD(type), id='pc'+(_pfid++), col=hex(PARTS[type].color), x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  pts.forEach(function(p){ var x=p[0]*100,y=-p[1]*100; x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y); });
  var mx=(x0+x1)/2,my=(y0+y1)/2;
  return '<g transform="rotate('+(-step*45)+')"><clipPath id="'+id+'"><path d="'+d+'"/></clipPath>'+
    '<path d="'+d+'" fill="'+col+'" stroke="rgba(40,30,60,.2)" stroke-width="1.6" stroke-linejoin="round"/>'+
    '<g clip-path="url(#'+id+')"><path d="M'+x0+' '+y0+'H'+x1+'L'+x0+' '+y1+'Z" fill="#fff" opacity=".3"/>'+
    '<path d="M'+x0+' '+y0+'H'+mx+'L'+x0+' '+my+'Z" fill="#fff" opacity=".18"/>'+
    '<path d="M'+x1+' '+y0+'V'+y1+'H'+x0+'Z" fill="#2a1f4a" opacity=".14"/></g></g>';
}
function trayIconSvg(type){
  var pts=PARTS[type].outline(), minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
  pts.forEach(function(p){ minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);miny=Math.min(miny,p[1]);maxy=Math.max(maxy,p[1]); });
  var w=(maxx-minx)*100, h=(maxy-miny)*100, s=Math.max(w,h), cx=(minx+maxx)*50, cy=-(miny+maxy)*50, pad=s*0.12+4, half=s/2+pad;
  return '<svg viewBox="'+(cx-half*1.2).toFixed(1)+' '+(cy-half).toFixed(1)+' '+(half*2.4).toFixed(1)+' '+(half*2).toFixed(1)+'">'+partSvgGroup(type,0)+'</svg>';
}

