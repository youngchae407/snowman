'use strict';
/* ---------- 게임 흐름 ---------- */
function $(id){ return document.getElementById(id); }
function show(id,on){ $(id).classList.toggle('show',on); }
function shuffle(a){ var d=a.slice(),i; for(i=d.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=d[i]; d[i]=d[j]; d[j]=t; } return d; }
function updateStat(){ $('bShopH').style.display=state.free?'none':''; $('coins').textContent=state.coins; $('dayinfo').textContent = state.free ? '자유 모드' : 'Day '+state.day+' · '+Math.min(state.orderNo,3)+'/3'; }
function showUi(){
  var m=state.mode;
  $('hud').style.display = (m==='title'||m==='day') ? 'none' : 'flex';
  $('shopUi').style.display = (m==='story' && state.arrived) ? 'flex' : 'none';
  $('cust').style.display = (state.free||m==='story') ? 'none' : 'flex';
  $('rollBar').style.display = m==='roll' ? 'flex' : 'none';
  $('bottom').style.display = (m==='play'||m==='free') ? 'flex' : 'none';
  $('bSubmit').style.display = state.free ? 'none' : '';
  $('bPhoto').style.display = state.free ? '' : 'none';
  var hint=$('hint');
  if(m==='roll'){ hint.textContent='바닥을 끌어서 눈덩이를 굴려 키워요'; hint.style.display='block'; }
  else if(m==='play'||m==='free'){ hint.textContent='파츠를 끌어 꽂고 · 점선 원 안을 끌면 위치 이동 · 오른쪽 패널로 회전 · 빈 곳을 끌면 카메라 회전'; hint.style.display='block'; }
  else hint.style.display='none';
}
function startRoll(){
  inShop(false); resetSnowman(); setSelected(null);
  state.mode='roll'; cam.az=0; camTo(0,1.12,19,new THREE.Vector3(0,1,2),.8);
  spawnBall(); showUi();
}
function startDay(){
  state.free=false; refreshTray(); state.orderNo=0; state.daySum={stars:0,coins:0,n:0}; state.deck=shuffle(CUSTOMERS);
  nextCustomer();
}
function nextCustomer(){
  resetSnowman();
  state.orderNo++; state.cust=state.deck.pop();
  state.mode='story'; state.arrived=false;
  var c=state.cust;
  avatarInto($('custAv'),c,'neutral',false);
  $('custName').textContent=c.name; $('custReq').textContent='부탁: '+c.request;
  avatarInto($('stAv'),c,'neutral',false);
  $('stName').textContent=c.name; $('stReq').textContent='부탁: '+c.request; $('stStory').textContent=c.story;
  show('ovResult',false); updateStat(); showUi();
  enterShop(c);
}
function startFree(){
  state.free=true; resetStock(); refreshTray(); show('ovTitle',false); updateStat(); startRoll();
}
function submitOrder(){
  if(state.mode!=='play') return;
  state.mode='judging'; showUi(); setSelected(null);
  show('ovJudge',true);
  var c=state.cust;
  judge().then(function(res){
    show('ovJudge',false);
    var earn=res.stars*10; state.coins+=earn; saveGame(); var savedG=addToGallery(c.name,res.stars,res.line); state.daySum.stars+=res.stars; state.daySum.coins+=earn; state.daySum.n++;
    $('rStars').innerHTML=starsHtml(res.stars);
    avatarInto($('rAv'),c,res.mood,true);
    $('rLine').textContent=res.line;
    var tipEl=$('rTip'); tipEl.innerHTML=res.tip?ic('bulb')+' ':''; tipEl.appendChild(document.createTextNode((res.tip||'')+(res.local?'':'  ·  AI 손님 평가')));
    $('rCoins').innerHTML='코인 +'+earn+(savedG?'  ·  '+ic('gallery')+' 내 눈사람에 저장됨':'');
    $('bNext').textContent = state.orderNo>=3 ? '오늘 정산 보기' : '다음 손님';
    state.mode='result'; updateStat(); show('ovResult',true);
  });
}
function afterResult(){
  show('ovResult',false);
  if(state.orderNo>=3){
    state.mode='day'; showUi();
    $('dTitle').textContent='Day '+state.day+' 장사 끝!';
    $('dText').innerHTML='오늘 받은 별 '+state.daySum.stars+'개 / 9개<br>오늘 번 코인 '+ic('coin')+' '+state.daySum.coins+'<br>가진 코인 '+ic('coin')+' '+state.coins;
    show('ovDay',true);
  } else nextCustomer();
}
function toTitle(){ if(person){ shopGroup.remove(person.grp); person=null; } inShop(false); $('shopUi').style.display='none'; cam.target.set(0,3,0); cam.rad=17; state.mode='title'; resetSnowman(); show('ovResult',false); show('ovDay',false); show('ovStory',false); show('ovJudge',false); show('ovTitle',true); showUi(); camTo(0,1.38,17,new THREE.Vector3(0,3,0),.6); }

$('bGalT').onclick=openGallery; $('bGalD').onclick=openGallery; $('bGalH').onclick=openGallery; $('bGalClose').onclick=function(){ show('ovGal',false); };
$('bPhoto').onclick=function(){ if(state.mode==='free'){ var ok=addToGallery('자유 작품',-1,''); $('hint').innerHTML=ok?ic('camera')+' 갤러리에 저장했어요!':'저장 공간이 부족해요'; setTimeout(showUi,1800); } };
$('bShopT').onclick=openShop; $('bShopD').onclick=openShop; $('bShopH').onclick=openShop; $('bShopClose').onclick=function(){ show('ovShop',false); };
$('bStart').onclick=function(){ show('ovTitle',false); state.day=1; startDay(); };
$('bFree').onclick=startFree;
$('bStoryGo').onclick=function(){ show('ovStory',false); };
$('bStory').onclick=function(){ if(state.cust){ show('ovStory',true); } };
$('bNext').onclick=afterResult;
$('bNextDay').onclick=function(){ show('ovDay',false); state.day++; startDay(); };
$('bToTitle').onclick=toTitle;
$('bMenu').onclick=toTitle; $('bMenu2').onclick=toTitle;
$('bSubmit').onclick=submitOrder;
$('bFix').onclick=fixBall; $('bDone').onclick=doneRolling;
$('bRedo').onclick=startRoll;
$('bDel').onclick=removeSelected;
$('bSnap').onclick=function(){ snapOn=!snapOn; this.innerHTML=ic('magnet')+'45° 맞춤: '+(snapOn?'켬':'끔'); if(snapOn&&selected){ selected.step=Math.round(selected.step)%8; selected.rx=Math.round((selected.rx||0)/45)*45; selected.ry=Math.round((selected.ry||0)/45)*45; repose(selected); } syncPose(); };
$('bClear').onclick=clearParts;

