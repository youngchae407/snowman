'use strict';
/* ---------------------------------------------------------------
   아이콘 모음 (이모지 대신)
   - 게임 파츠와 같은 규칙: 파스텔 면 + 옅은 외곽선 + 둥근 모서리
   - 모두 32x32 SVG. 쓰는 법: ic('coin') → HTML 문자열
   - 손님 얼굴(avatarSvg)과 표정 배지(moodBadge)도 여기서 그려요.
     assets/<key>_<mood>.png 가 있으면 그 이미지가 우선돼요.
---------------------------------------------------------------- */
var INK='#4a4660', LINE='rgba(74,70,96,.38)';
function _s(fill,stroke,sw){ return 'fill="'+fill+'" stroke="'+(stroke||LINE)+'" stroke-width="'+(sw||1.6)+'" stroke-linejoin="round" stroke-linecap="round"'; }
function _l(stroke,sw){ return 'fill="none" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round" stroke-linecap="round"'; }
function _starPts(cx,cy,R,r){ var a=[],i; for(i=0;i<10;i++){ var t=-PI/2+i*PI/5, rr=i%2?r:R; a.push((cx+Math.cos(t)*rr).toFixed(2)+','+(cy+Math.sin(t)*rr).toFixed(2)); } return a.join(' '); }
function _face(bg,eyes,mouth){ return '<circle cx="16" cy="16" r="14" '+_s(bg)+'/>'+eyes+mouth; }

var ICON_DEFS={
  coin:'<circle cx="16" cy="16" r="12.5" '+_s('#ffc83d')+'/>'+
       '<circle cx="16" cy="16" r="8.6" '+_s('#ffe27a','rgba(176,112,0,.32)',1.4)+'/>'+
       '<polygon points="'+_starPts(16,16.5,4.7,2)+'" '+_s('#ffc83d','rgba(176,112,0,.35)',1)+'/>',
  shop:'<path d="M11.5 14V9.6a4.5 4.5 0 0 1 9 0V14" '+_l('rgba(74,70,96,.5)',2.4)+'/>'+
       '<path d="M5.8 11.5h20.4l-1.5 14.6a2.6 2.6 0 0 1-2.6 2.3H9.9a2.6 2.6 0 0 1-2.6-2.3z" '+_s('#ffa985')+'/>'+
       '<circle cx="16" cy="19.6" r="3" '+_s('#fff','rgba(74,70,96,.25)',1.2)+'/>',
  gallery:'<clipPath id="ic-gal"><rect x="7" y="9.5" width="18" height="13" rx="2.4"/></clipPath>'+
       '<rect x="3.5" y="6" width="25" height="20" rx="4.5" '+_s('#fff4ea')+'/>'+
       '<rect x="7" y="9.5" width="18" height="13" rx="2.4" '+_s('#b9d6ff','rgba(74,70,96,.25)',1.2)+'/>'+
       '<path clip-path="url(#ic-gal)" d="M6 23v-4.1c3-2.6 5.4-2.4 8.2-.5 3 2 5.4 1.2 11.8-1.6V23z" fill="#fff"/>'+
       '<circle cx="21.8" cy="13.8" r="2.2" fill="#ffc83d"/>',
  book:'<path d="M3.5 8.6v17.8c4.4-1.2 8.8-.8 12.5 1.4 3.7-2.2 8.1-2.6 12.5-1.4V8.6" '+_s('#7ab8ff')+'/>'+
       '<path d="M5.6 7.2c3.9-.8 7.6-.4 10.4 1.4v16.8c-2.8-1.6-6.5-2-10.4-1.2z" '+_s('#fff')+'/>'+
       '<path d="M26.4 7.2c-3.9-.8-7.6-.4-10.4 1.4v16.8c2.8-1.6 6.5-2 10.4-1.2z" '+_s('#fff4ea')+'/>'+
       '<path d="M8.6 12.2h4.2M8.6 15.6h4.2M19.2 12.2h4.2M19.2 15.6h4.2" '+_l('#ff8f6b',1.9)+'/>',
  snowman:'<circle cx="16" cy="21.6" r="7.4" '+_s('#fff')+'/><circle cx="16" cy="10.4" r="5.4" '+_s('#fff')+'/>'+
       '<polygon points="16.6,10.6 23.4,11.8 16.6,13.2" '+_s('#ff8f2d','rgba(120,60,0,.35)',1.2)+'/>'+
       '<circle cx="14" cy="8.8" r="1" fill="#2b2b36"/><circle cx="17.6" cy="8.8" r="1" fill="#2b2b36"/>'+
       '<circle cx="16" cy="19.4" r="1" fill="#6b4a3a"/><circle cx="16" cy="22.6" r="1" fill="#6b4a3a"/>',
  up:'<path d="M16 4.6l10.2 10.8h-6.4v11.8h-7.6V15.4H5.8z" '+_s('#7ab8ff')+'/>',
  trash:'<path d="M13 8.8V7.2a1.7 1.7 0 0 1 1.7-1.7h2.6A1.7 1.7 0 0 1 19 7.2v1.6" '+_l('rgba(74,70,96,.5)',2)+'/>'+
       '<rect x="6.5" y="8.6" width="19" height="3.8" rx="1.9" '+_s('#b9c0d9')+'/>'+
       '<path d="M8.6 13.6h14.8l-1.1 12.4a2.4 2.4 0 0 1-2.4 2.2h-7.8a2.4 2.4 0 0 1-2.4-2.2z" '+_s('#dfe6f5')+'/>'+
       '<path d="M13 17v7M19 17v7" '+_l('rgba(74,70,96,.32)',1.8)+'/>',
  magnet:'<path d="M6.8 5.4h6.4v10.6a2.8 2.8 0 0 0 5.6 0V5.4h6.4v10.6a9.2 9.2 0 0 1-18.4 0z" '+_s('#ff6f91')+'/>'+
       '<path d="M6.8 5.4h6.4v5.2H6.8zM18.8 5.4h6.4v5.2h-6.4z" '+_s('#eaf3ff','rgba(74,70,96,.3)',1.3)+'/>',
  roll:'<circle cx="16" cy="16" r="5.6" '+_s('#fff')+'/>'+
       '<path d="M24.8 11.2A10.2 10.2 0 0 0 8 9.6" '+_l(INK,2.6)+'/>'+
       '<polygon points="6,12.1 10.65,11.74 5.35,7.46" fill="'+INK+'" stroke="'+INK+'" stroke-width="1.4" stroke-linejoin="round"/>'+
       '<path d="M7.2 20.8A10.2 10.2 0 0 0 24 22.4" '+_l(INK,2.6)+'/>'+
       '<polygon points="26,19.9 21.35,20.26 26.65,24.54" fill="'+INK+'" stroke="'+INK+'" stroke-width="1.4" stroke-linejoin="round"/>',
  bell:'<path d="M16 4.6a1.9 1.9 0 0 1 1.9 1.9v.7c3.2.8 5.4 3.6 5.4 7v3.7l2.3 3.3H6.4l2.3-3.3v-3.7c0-3.4 2.2-6.2 5.4-7v-.7A1.9 1.9 0 0 1 16 4.6z" '+_s('#ffc83d')+'/>'+
       '<path d="M12.6 24.4a3.4 3.4 0 0 0 6.8 0z" '+_s('#ff8f6b')+'/>',
  camera:'<path d="M10.4 9.4l1.5-3h8.2l1.5 3z" '+_s('#7ab8ff')+'/>'+
       '<rect x="3.8" y="9" width="24.4" height="16.4" rx="4.6" '+_s('#eaf3ff')+'/>'+
       '<circle cx="16" cy="17.2" r="5.8" '+_s('#7ab8ff')+'/><circle cx="16" cy="17.2" r="2.8" fill="#fff"/>'+
       '<circle cx="24.2" cy="12.9" r="1.4" fill="#ff8f6b"/>',
  bulb:'<path d="M16 4.4a8.1 8.1 0 0 0-4.7 14.7c.9.7 1.4 1.5 1.4 2.5v.8h6.6v-.8c0-1 .5-1.8 1.4-2.5A8.1 8.1 0 0 0 16 4.4z" '+_s('#ffe27a')+'/>'+
       '<rect x="12.6" y="22.6" width="6.8" height="3.8" rx="1.9" '+_s('#b9c0d9')+'/>'+
       '<path d="M12.4 11.2a4.2 4.2 0 0 1 2.4-2.6" '+_l('#fff',1.8)+'/>',
  close:'<path d="M9.4 9.4l13.2 13.2M22.6 9.4L9.4 22.6" '+_l(INK,3.4)+'/>',
  star:'<polygon points="'+_starPts(16,16.8,13,6)+'" '+_s('#ffc83d','rgba(176,104,0,.4)')+'/>',
  starOff:'<polygon points="'+_starPts(16,16.8,13,6)+'" '+_s('#ece6f4','rgba(74,70,96,.22)')+'/>',
  mood_happy:_face('#ffe27a','<path d="M9.8 14.6q2.2-3 4.4 0M17.8 14.6q2.2-3 4.4 0" '+_l(INK,2)+'/>','<path d="M10.6 19.2q5.4 6 10.8 0" '+_l(INK,2.2)+'/>'),
  mood_neutral:_face('#e3e9f7','<circle cx="12" cy="14.4" r="1.8" fill="#2b2b36"/><circle cx="20" cy="14.4" r="1.8" fill="#2b2b36"/>','<path d="M12 21h8" '+_l(INK,2.2)+'/>'),
  mood_upset:_face('#c9d3f3','<circle cx="12" cy="15" r="1.8" fill="#2b2b36"/><circle cx="20" cy="15" r="1.8" fill="#2b2b36"/><path d="M9 12.8l5-2M23 12.8l-5-2" '+_l(INK,1.8)+'/>','<path d="M11 23q5-5 10 0" '+_l(INK,2.2)+'/>')
};
(function(){
  var out='<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true">';
  Object.keys(ICON_DEFS).forEach(function(k){ out+='<symbol id="i-'+k+'" viewBox="0 0 32 32">'+ICON_DEFS[k]+'</symbol>'; });
  document.body.insertAdjacentHTML('afterbegin',out+'</svg>');
})();
function ic(name,cls){ return '<svg class="ic'+(cls?' '+cls:'')+'" aria-hidden="true"><use href="#i-'+name+'"/></svg>'; }
function starsHtml(n,total){ var s='',i; total=total||3; for(i=0;i<total;i++) s+=ic(i<n?'star':'starOff','st'); return '<span role="img" aria-label="별 '+n+'개">'+s+'</span>'; }
function moodBadge(mood){ return ic('mood_'+(ICON_DEFS['mood_'+mood]?mood:'neutral')); }

/* ---------- 손님 얼굴 (assets 이미지가 없을 때 대신 보여요) ---------- */
function _eyes(mood){
  if(mood==='happy') return '<path d="M34.6 49q4.6-6 9.2 0M56.2 49q4.6-6 9.2 0" '+_l(INK,3.2)+'/>';
  var d='<circle cx="39.2" cy="49.5" r="3.3" fill="#2b2b36"/><circle cx="60.8" cy="49.5" r="3.3" fill="#2b2b36"/>';
  if(mood==='upset') d+='<path d="M32.5 45.5l11.5-4.2M67.5 45.5l-11.5-4.2" '+_l(INK,2.6)+'/>';
  return d;
}
function _mouth(mood,dy){
  var d= mood==='happy' ? 'M40.5 60q9.5 11 19 0' : (mood==='upset' ? 'M41.5 67q8.5-8.5 17 0' : 'M43.5 63.5q6.5 3.2 13 0');
  return '<path d="'+d+'" '+_l(INK,3.2)+' transform="translate(0 '+(dy||0)+')"/>';
}
var AVATARS={
  kid:{ skin:'#ffd9bf', body:'#e5484d',
    bodyX:'<ellipse cx="50" cy="80" rx="21" ry="7.5" '+_s('#ff7a7e')+'/><path d="M16 93h68" '+_l('rgba(0,0,0,.12)',1.6)+'/>',
    front:'<path d="M22.5 48c-2.5-24 10-33 27.5-33s30 9 27.5 33c-3-9-9-15-27.5-15S25.5 39 22.5 48z" '+_s('#3a2f3d')+'/>' },
  grandma:{ skin:'#ffe0c8', body:'#c9a8ee',
    back:'<circle cx="50" cy="14.5" r="11" '+_s('#cfc2e6')+'/><ellipse cx="50" cy="50" rx="32" ry="31" '+_s('#cfc2e6')+'/>',
    bodyX:'<path d="M37 78l13 11 13-11z" '+_s('#fff')+'/>',
    glasses:'<circle cx="39.2" cy="49.5" r="9.5" fill="rgba(255,255,255,.35)" stroke="#8a6a56" stroke-width="2.2"/><circle cx="60.8" cy="49.5" r="9.5" fill="rgba(255,255,255,.35)" stroke="#8a6a56" stroke-width="2.2"/><path d="M48.7 49.5h2.6" '+_l('#8a6a56',2.2)+'/>',
    front:'<path d="M23.5 46c0-18 12-27 26.5-27s26.5 9 26.5 27c-6-10-14-13-26.5-13s-20.5 3-26.5 13z" '+_s('#cfc2e6')+'/>' },
  earmuff:{ skin:'#ffd9bf', body:'#7ab8ff',
    front:'<path d="M22.5 48c-2-24 10-32 27.5-32s29.5 8 27.5 32c-4-8-9-14-27.5-14S26.5 40 22.5 48z" '+_s('#4a3a3a')+'/>'+
          '<path d="M19.5 50C17 14 83 14 80.5 50" '+_l('#ff8fb0',5)+'/>'+
          '<circle cx="19" cy="55" r="9.5" '+_s('#ff8fb0')+'/><circle cx="81" cy="55" r="9.5" '+_s('#ff8fb0')+'/>' },
  bear:{ skin:'#ffd9bf', body:'#ffd37a',
    back:'<circle cx="27" cy="24" r="10.5" '+_s('#9a6b4f')+'/><circle cx="27" cy="24" r="5" fill="#e7b99a"/><circle cx="73" cy="24" r="10.5" '+_s('#9a6b4f')+'/><circle cx="73" cy="24" r="5" fill="#e7b99a"/>',
    front:'<path d="M21.5 50c-2-25 11-34 28.5-34s30.5 9 28.5 34c-5-8-14-12-28.5-12s-23.5 4-28.5 12z" '+_s('#9a6b4f')+'/>' },
  beret:{ skin:'#ffe0c8', body:'#d8a0b6',
    back:'<path d="M20.5 50c-5 20 0 40 7.5 46h44c7.5-6 12.5-26 7.5-46z" '+_s('#7a4b3a')+'/>',
    front:'<path d="M24 46c3-10 10-14 22-15-8 3-14 8-17 16z" '+_s('#7a4b3a')+'/>'+
          '<circle cx="64.5" cy="15.5" r="3.6" '+_s('#a63e56')+'/>'+
          '<ellipse cx="47" cy="28" rx="29.5" ry="12.5" '+_s('#c8506b')+' transform="rotate(-9 47 28)"/>' },
  oldman:{ skin:'#f2cfb5', body:'#8a6a56', mouthDy:6,
    back:'<circle cx="21.5" cy="43" r="8.5" '+_s('#dcdce6')+'/><circle cx="78.5" cy="43" r="8.5" '+_s('#dcdce6')+'/>',
    bodyX:'<path d="M37 78l13 10 13-10z" '+_s('#f4eee6')+'/>',
    brow:'<path d="M31 40.5q6-4.5 14-1M69 40.5q-6-4.5-14-1" '+_l('#dcdce6',4.6)+'/>',
    must:'<path d="M32.5 62c6.5-6.5 12.5-5.5 17.5-1 5-4.5 11-5.5 17.5 1-3.5 9.5-13.5 7-17.5 3-4 4-14 6.5-17.5-3z" '+_s('#e8e8f0')+'/>' }
};
function avatarSvg(key,mood){
  var A=AVATARS[key]||AVATARS.kid, m=mood||'neutral';
  return '<svg viewBox="0 0 100 100" role="img" aria-label="'+key+'">'+(A.back||'')+
    '<path d="M12 100c1-15 14-23 38-23s37 8 38 23z" '+_s(A.body)+'/>'+(A.bodyX||'')+
    '<circle cx="22.5" cy="53" r="5.5" '+_s(A.skin)+'/><circle cx="77.5" cy="53" r="5.5" '+_s(A.skin)+'/>'+
    '<circle cx="50" cy="50" r="28" '+_s(A.skin)+'/>'+
    '<circle cx="31.5" cy="58" r="5" fill="#ff8fa6" opacity=".45"/><circle cx="68.5" cy="58" r="5" fill="#ff8fa6" opacity=".45"/>'+
    _eyes(m)+(A.glasses||'')+(A.brow||'')+_mouth(m,A.mouthDy)+(A.must||'')+(A.front||'')+'</svg>';
}
