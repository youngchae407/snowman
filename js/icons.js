'use strict';
/* ---------------------------------------------------------------
   아이콘 모음 (이모지 대신)
   - 게임 파츠와 같은 규칙: 파스텔 면 + 옅은 외곽선 + 둥근 모서리
   - 모두 32x32 SVG. 쓰는 법: ic('coin') → HTML 문자열
   - 손님 얼굴(avatarSvg)과 표정 배지(moodBadge)도 여기서 그려요.
     assets/<key>_<mood>.png 가 있으면 그 이미지가 우선돼요.
---------------------------------------------------------------- */
var INK='#4a4660', LINE='rgba(74,70,96,.24)';
function _s(fill,stroke,sw){ return 'fill="'+fill+'" stroke="'+(stroke||LINE)+'" stroke-width="'+(sw||1.3)+'" stroke-linejoin="round" stroke-linecap="round"'; }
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

/* ---------- 손님 얼굴 (새 캐릭터 시트 스타일: 달걀형 얼굴 + 목 + 면 음영, 눈·코만) ---------- */
var _avId=0;
function _fc(c,a){ return '<path d="'+c+'" fill="'+a+'"/>'; }
/* 면 음영: 왼쪽 위는 밝게, 오른쪽 아래는 어둡게 (클립 안에서만) */
function _shade(id,d,w){ return '<clipPath id="'+id+'"><path d="'+d+'"/></clipPath><g clip-path="url(#'+id+')"><path d="M0 0H62L0 62z" fill="#fff" opacity="'+(w||.2)+'"/><path d="M100 100V52L48 100z" fill="#2a1f4a" opacity=".13"/></g>'; }
function _sh(fill,d,w){ var id='av'+(_avId++); return '<path d="'+d+'" fill="'+fill+'" stroke="rgba(40,30,60,.16)" stroke-width="1.2" stroke-linejoin="round"/>'+_shade(id,d,w); }
function _eyes(mood){
  if(mood==='happy') return '<path d="M34.6 50q4.2-5.5 8.4 0M57 50q4.2-5.5 8.4 0" '+_l('#2b2733',3)+'/>';
  var d='<ellipse cx="39" cy="50" rx="3.1" ry="4" fill="#2b2733"/><ellipse cx="61" cy="50" rx="3.1" ry="4" fill="#2b2733"/>';
  if(mood==='upset') d='<ellipse cx="39" cy="51.5" rx="3.1" ry="3.8" fill="#2b2733"/><ellipse cx="61" cy="51.5" rx="3.1" ry="3.8" fill="#2b2733"/><path d="M32 45l11-3.6M68 45l-11-3.6" '+_l('#2b2733',2.6)+'/>';
  return d;
}
var HEAD_D='M50 20c15 0 24 12 24 27 0 17-9 30-24 30S26 64 26 47c0-15 9-27 24-27z';
var AVATARS={
  kid:{ skin:'#ffc19a', body:'#ee4f5a', trim:'#f8eae2',
    bodyX:'', back:'',
    front:_fc('M26 44c-1-17 9-30 24-30s25 13 24 30c-6-7-13-10-24-10S32 37 26 44z','#ee4f5a')+'<rect x="22" y="36" width="56" height="9" rx="4.5" fill="#f8eae2"/><circle cx="50" cy="12" r="7" fill="#f2efef"/><path d="M26 47c-3 4-2 9 1 11 0-4 0-8-1-11zM74 47c3 4 2 9-1 11 0-4 0-8 1-11z" fill="#754637"/>' },
  grandma:{ skin:'#f3a98d', body:'#a98ae0', trim:'#ffe9df',
    back:'<circle cx="50" cy="12" r="9" fill="#bab2dc"/>',
    front:'<path d="M25 52c-3-20 8-34 25-34s28 14 25 34c-2-12-6-19-13-24-5 5-9 7-12 7s-7-2-12-7c-7 5-11 12-13 24z" fill="#bab2dc"/><circle cx="26" cy="62" r="5.5" fill="#bab2dc"/><circle cx="74" cy="62" r="5.5" fill="#bab2dc"/>' },
  earmuff:{ skin:'#d9a67f', body:'#3d57a0', trim:'#faefd8',
    front:'<path d="M27 46c-2-18 7-27 23-27s25 9 23 27c-5-8-12-11-23-11S32 38 27 46z" fill="#2f2c3a"/><path d="M24 52C21 12 79 12 76 52" '+_l('#2a2630',2.4)+'/><rect x="15" y="44" width="11" height="22" rx="5.5" fill="#ff9a45"/><rect x="74" y="44" width="11" height="22" rx="5.5" fill="#ff9a45"/>', noEars:true },
  bear:{ skin:'#ffc49c', body:'#c27f48', trim:'#fff0d5',
    back:'<circle cx="28" cy="24" r="10" fill="#a8683a"/><circle cx="28" cy="25" r="5" fill="#fff0d5"/><circle cx="72" cy="24" r="10" fill="#a8683a"/><circle cx="72" cy="25" r="5" fill="#fff0d5"/><path d="M19 60c-3-24 8-42 31-42s34 18 31 42z" fill="#a8683a"/>',
    front:'<path d="M31 42c4-6 12-8 19-8s15 2 19 8c-5-2-12-3-19-3s-14 1-19 3z" fill="#67402e"/>' },
  beret:{ skin:'#bf8560', body:'#5c92e0', trim:'#ffffff',
    back:'<path d="M23 50c-3 18 0 36 5 44h44c5-8 8-26 5-44z" fill="#2b2733"/>',
    front:'<path d="M27 40c3-9 12-12 23-12s20 3 23 12c-8-3-15-4-23-4s-15 1-23 4z" fill="#2b2733"/><ellipse cx="53" cy="23" rx="26" ry="9.5" fill="#e0486a" transform="rotate(-9 53 23)"/><circle cx="68" cy="15" r="3" fill="#e0486a"/>' },
  oldman:{ skin:'#c99872', body:'#8a6a4a', trim:'#ffffff', mouthDy:0,
    back:'<circle cx="24" cy="38" r="7" fill="#f6f2ee" stroke="rgba(40,30,60,.16)" stroke-width="1.2"/><circle cx="22" cy="49" r="6" fill="#f6f2ee" stroke="rgba(40,30,60,.16)" stroke-width="1.2"/><circle cx="76" cy="38" r="7" fill="#f6f2ee" stroke="rgba(40,30,60,.16)" stroke-width="1.2"/><circle cx="78" cy="49" r="6" fill="#f6f2ee" stroke="rgba(40,30,60,.16)" stroke-width="1.2"/>',
    bodyX:'<path d="M42 78l8 6 8-6-8-3z" fill="#d64346"/>',
    must:'<path d="M30 63c6-7 13-6 20-1 7-5 14-6 20 1-3 9-14 8-20 3-6 5-17 6-20-3z" fill="#f6f2ee" stroke="rgba(40,30,60,.14)" stroke-width="1"/>', hair0:true }
};
function avatarSvg(key,mood){
  var A=AVATARS[key]||AVATARS.kid, m=mood||'neutral', ears=A.noEars?'':'<ellipse cx="25.5" cy="52" rx="4.5" ry="6.5" fill="'+A.skin+'"/><ellipse cx="74.5" cy="52" rx="4.5" ry="6.5" fill="'+A.skin+'"/>';
  var body='M14 100c1-14 13-21 36-21s35 7 36 21z';
  return '<svg viewBox="0 0 100 100" role="img" aria-label="'+key+'">'+(A.back||'')+
    _sh(A.body,body,.2)+(A.bodyX||'')+
    '<path d="M43 70h14v12H43z" fill="'+A.skin+'"/>'+
    ears+_sh(A.skin,HEAD_D,.22)+
    '<ellipse cx="50" cy="58" rx="3.6" ry="3" fill="rgba(80,40,30,.28)"/>'+
    '<circle cx="32" cy="59" r="4.5" fill="#ff8fa6" opacity=".3"/><circle cx="68" cy="59" r="4.5" fill="#ff8fa6" opacity=".3"/>'+
    _eyes(m)+(A.must||'')+(A.front||'')+'</svg>';
}
