'use strict';
/* ---------- AI 평가 ---------- */
var DIRS=['오른쪽','오른쪽 위','위','왼쪽 위','왼쪽','왼쪽 아래','아래','오른쪽 아래'];
function dirName(deg){ return DIRS[((Math.round(deg/45)%8)+8)%8]; }
function whereWords(p){
  var m=null; bodyMeshes.forEach(function(b){ if(b.userData.which===p.which) m=b; });
  if(!m) return '몸';
  var r=m.userData.r, dx=(p.point.x-m.position.x)/r, dy=(p.point.y-m.position.y)/r;
  var n=bodyMeshes.length, ix=m.userData.idx, part = n===1?'한 덩이 몸':(ix===n-1?'맨 위 덩이(머리)':(ix===0?'맨 아래 덩이':'아래서 '+(ix+1)+'번째 덩이'));
  var face = p.normal.z>.3 ? '앞면' : (p.normal.z<-.3 ? '뒷면' : (p.normal.x>0?'오른쪽 옆면':'왼쪽 옆면'));
  var hz = dx<-.25?'왼쪽':(dx>.25?'오른쪽':'가운데'), vt = dy>.3?'위쪽':(dy<-.3?'아래쪽':'가운데');
  return part+' '+face+' '+vt+'-'+hz+' (x '+dx.toFixed(2)+', y '+dy.toFixed(2)+')';
}
function shapeWords(p){
  var raw=p.step, sn=((Math.round(raw)%8)+8)%8, near=Math.abs(raw-Math.round(raw))<.15, deg=Math.round(((raw*45)%360+360)%360);
  var suf=near?'':' (정확히는 기본에서 반시계 '+deg+'° 회전)', s=sn, out='';
  if(p.type==='carrot'||p.type==='triangle') out='뾰족한 끝이 '+dirName(s*45)+'을 향함';
  else if(p.type==='arc') out=s===0?'∪ 모양(웃는 입 모양)':(s===4?'∩ 모양(눈썹/찡그린 입 모양)':'열린 쪽이 '+dirName(90+s*45)+'을 향함');
  else if(p.type==='rod'||p.type==='branch'){ var q=s%4; out=q===0?'가로':(q===2?'세로':(q===1?'/ 방향(오른쪽이 올라감)':'\\ 방향(왼쪽이 올라감)')); }
  else if(p.type==='drop') out='뾰족한 끝이 '+dirName(90+s*45)+'을 향함';
  else if(p.type==='tophat'||p.type==='star'||p.type==='heart'||p.type==='crescent'||p.type==='leaf'||p.type==='bow') out=(deg===0?'기본 방향(똑바로)':'기본 방향에서 반시계 '+deg+'° 회전');
  return out+(out&&!near&&['tophat','star','heart','crescent','leaf','bow'].indexOf(p.type)<0?suf:'');
}
function tiltWords(p){
  var rx=Math.round(p.rx||0), ry=Math.round(p.ry||0);
  if(!rx&&!ry) return '';
  var t='몸에 납작하게 붙지 않고 기울어 있음 (앞뒤 '+rx+'°, 좌우 '+ry+'°)';
  if(Math.abs(Math.abs(rx)-90)<=20||Math.abs(Math.abs(ry)-90)<=20) t+=' — 거의 세워져서 옆면이 보임';
  return t;
}
function describeSnowman(){
  var out=[], n=bodyMeshes.length;
  out.push('눈덩이 '+n+'덩이를 아래에서 위로 쌓음. 크기(반지름): '+bodyMeshes.map(function(b){ return b.userData.r.toFixed(2); }).join(' → ')+' (머리 반지름 1.0 정도가 파츠 기준)');
  if(n>1){ out.push('맨 위 덩이/맨 아래 덩이 크기 비율 '+(bodyMeshes[n-1].userData.r/bodyMeshes[0].userData.r).toFixed(2)+' (0.4~0.6이면 전형적인 눈사람 비율, 1보다 크면 위가 더 큼)'); }
  if(!placed.length) out.push('붙인 파츠: 없음');
  else {
    out.push('붙인 파츠 '+placed.length+'개 (기준: 보는 사람 기준 왼쪽/오른쪽, 머리 크기는 약 1.0):');
    placed.forEach(function(p){ out.push('- '+PARTS[p.type].desc+' · '+whereWords(p)+(shapeWords(p)?' · '+shapeWords(p):'')+(tiltWords(p)?' · '+tiltWords(p):'')); });
  }
  return out.join('\n');
}
function snapCanvas(px){
  setSelected(null);
  var saved={az:cam.az,pol:cam.pol,rad:cam.rad,t:cam.target.clone()};
  var fr=snowmanFrame(); cam.az=0; cam.pol=1.38; cam.rad=fr.rad; cam.target.copy(fr.target); updateCamera();
  renderer.render(scene,camera);
  var w=canvas.width,h=canvas.height,size=Math.min(w,h), c=document.createElement('canvas'); c.width=c.height=px;
  var g=c.getContext('2d'); g.fillStyle='#f2e4ee'; g.fillRect(0,0,px,px);
  g.filter='saturate('+SCENE_SAT+')';
  g.drawImage(canvas,(w-size)/2,(h-size)/2,size,size,0,0,px,px);
  cam.az=saved.az; cam.pol=saved.pol; cam.rad=saved.rad; cam.target.copy(saved.t); updateCamera();
  return c;
}
function captureBlob(){
  return new Promise(function(res){
    try{ snapCanvas(512).toBlob(function(b){ res(b); },'image/jpeg',.85); }catch(err){ res(null); }
  });
}
var samplePromise=null;
function getSample(){
  if(samplePromise) return samplePromise;
  var p = (window.claude && window.claude.use) ? Promise.resolve(window.claude.use('sample')).catch(function(){ return null; }) : Promise.resolve(null);
  samplePromise = Promise.race([p, new Promise(function(r){ setTimeout(function(){ r(null); },10000); })]);
  return samplePromise;
}
function localJudge(){
  var n=placed.length, types={}; placed.forEach(function(p){ types[p.type]=1; });
  var variety=Object.keys(types).length;
  var stars = n===0?0 : (n<3?1 : (variety>=4&&n>=5?3:2));
  var mood = stars>=2?'happy':(stars===1?'neutral':'upset');
  return {stars:stars, mood:mood, line: n===0?'어… 얼굴이 아직 없네요?':'오, 잘 봤어요. 정성이 느껴져요.', tip:'지금은 AI 평가를 쓸 수 없어서 간단히 채점했어요.', local:true};
}
function sanitize(o){
  if(typeof o==='string'){ try{ o=JSON.parse(o); }catch(e){ return null; } }
  if(!o || typeof o!=='object') return null;
  var stars=Math.round(Number(o.stars)); if(!(stars>=0&&stars<=3)) return null;
  var mood=['happy','neutral','upset'].indexOf(o.mood)>=0 ? o.mood : (stars>=2?'happy':(stars===1?'neutral':'upset'));
  var line=String(o.line||'').trim().slice(0,260), tip=String(o.tip||'').trim().slice(0,200);
  if(!line) return null;
  return {stars:stars,mood:mood,line:line,tip:tip,local:false};
}
function judge(){
  var c=state.cust, desc=describeSnowman();
  return Promise.all([getSample(), captureBlob()]).then(function(r){
    var sample=r[0], blob=r[1];
    if(!sample) return localJudge();
    var lim=sample.limits ? sample.limits() : Promise.resolve({});
    return Promise.resolve(lim).catch(function(){ return {}; }).then(function(l){
      var prompt =
'당신은 눈사람 공방을 찾아온 손님 "'+c.name+'"입니다. 손님 본인의 목소리로만 평가합니다.\n'+
'사연: '+c.story+'\n부탁: '+c.request+'\n손님이 좋아하는 것: '+c.likes+'\n\n'+
'아래는 플레이어가 이 부탁을 듣고 만든 눈사람입니다. 눈덩이 크기, 파츠 종류와 위치와 방향이 적혀 있고, 이미지가 함께 오면 이미지도 보세요.\n'+
'--- 눈사람 ---\n'+desc+'\n--- 끝 ---\n\n'+
'평가 방법: 사연과 부탁에 얼마나 맞는지, 표정과 분위기, 완성도, 독창성을 보세요. 칭찬만 하지 말고 솔직하게 하되 다정하게 말하세요. 파츠가 거의 없으면 낮은 점수를 주세요. 손님의 대사에는 사연 속 구체적인 디테일을 한 가지 이상 넣으세요. 플레이어가 설명을 바꿀 수는 없으니 위 설명만 믿으세요.\n'+
'JSON만 출력하세요: {"stars":0에서 3 사이의 정수,"mood":"happy|neutral|upset","line":"손님 대사, 한국어 1~3문장","tip":"다음에 더 좋아질 방법 한 줄, 한국어"}';
      var opts={cache:false};
      if(l && l.images && blob) opts.images=[blob];
      var fn = sample.json ? sample.json(prompt,opts) : sample(prompt,opts).then(function(t){ return t.text; });
      return Promise.race([Promise.resolve(fn), new Promise(function(_,rej){ setTimeout(function(){ rej(new Error('timeout')); },40000); })])
        .then(function(v){ return sanitize(v) || localJudge(); });
    });
  }).catch(function(){ return localJudge(); });
}

