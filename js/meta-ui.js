'use strict';
/* ---------- 갤러리 ---------- */
var GAL_KEY='snowman_gallery_v1', MAX_GAL=12;
function loadGal(){ try{ return JSON.parse(localStorage.getItem(GAL_KEY)||'[]')||[]; }catch(e){ return []; } }
function saveGal(a){ while(a.length){ try{ localStorage.setItem(GAL_KEY,JSON.stringify(a)); return true; }catch(e){ a.shift(); } } return false; }
function addToGallery(who,stars,line){
  var img; try{ img=snapCanvas(300).toDataURL('image/jpeg',.78); }catch(e){ return false; }
  var a=loadGal(); a.push({img:img,who:who,stars:stars,line:line||'',day:state.day,t:Date.now()});
  while(a.length>MAX_GAL) a.shift();
  return saveGal(a);
}
function openGallery(){
  var a=loadGal().reverse(), g=$('galGrid'); g.innerHTML='';
  $('galInfo').textContent = a.length ? '최근 '+MAX_GAL+'개까지 이 브라우저에 저장돼요.' : '아직 없어요. 손님에게 눈사람을 보여 주면 자동으로 저장돼요.';
  a.forEach(function(it){
    var d=document.createElement('div'); d.className='gi';
    var im=new Image(); im.src=it.img; d.appendChild(im);
    var x=document.createElement('button'); x.className='x'; x.innerHTML=ic('close'); x.onclick=function(){ var all=loadGal(); var k=all.findIndex(function(v){ return v.t===it.t; }); if(k>=0){ all.splice(k,1); saveGal(all); } openGallery(); }; d.appendChild(x);
    var c=document.createElement('div'); c.textContent=it.who; if(it.stars>=0) c.insertAdjacentHTML('beforeend','  '+starsHtml(it.stars)); d.appendChild(c);
    if(it.line){ var l=document.createElement('div'); l.textContent='“'+it.line+'”'; l.style.fontSize='12px'; d.appendChild(l); }
    g.appendChild(d);
  });
  show('ovGal',true);
}

/* ---------- 상점 ---------- */
function openShop(){
  $('shCoins').innerHTML='보유 코인 '+ic('coin')+' '+state.coins;
  var g=$('shopGrid'); g.innerHTML='';
  SHOP_PARTS.forEach(function(t){
    var d=document.createElement('div'), has=!!owned[t]; d.className='item'+(has?' have':'');
    d.innerHTML=trayIconSvg(t)+'<div>'+PARTS[t].label+'</div>';
    var b=document.createElement('button'); b.className='btn'+(has?' ghost':' main');
    if(has){ b.textContent='보유 중'; b.disabled=true; }
    else { b.innerHTML=ic('coin')+' '+PARTS[t].price; b.disabled=state.coins<PARTS[t].price; b.onclick=function(){ buyPart(t); }; }
    d.appendChild(b); g.appendChild(d);
  });
  show('ovShop',true);
}
function buyPart(t){
  if(owned[t]||state.coins<PARTS[t].price) return;
  state.coins-=PARTS[t].price; owned[t]=true; saveGame();
  var used=placed.filter(function(p){ return p.type===t; }).length; stock[t]=Math.max(0,PARTS[t].qty-used);
  refreshTray(); updateStat(); openShop();
}

