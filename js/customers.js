'use strict';
/* ---------- 손님과 사연 ---------- */
var CUSTOMERS = [
  {key:'kid', name:'빨간 패딩 꼬마', emoji:'🧒',
   request:'헤어진 단짝처럼 활짝 웃는 눈사람',
   story:'작년 겨울, 제일 친한 친구가 먼 동네로 이사 갔어요. 우리는 해마다 같이 눈사람을 만들었는데, 친구가 만든 눈사람은 늘 입이 귀에 걸리게 웃고 있었어요. 그 눈사람이 너무 보고 싶어요.',
   likes:'활짝 웃는 입, 반짝이는 큰 눈, 빨강이나 주황 같은 따뜻한 색 포인트'},
  {key:'grandma', name:'라일락 할머니', emoji:'👵',
   request:'먼저 떠난 영감님이 만들어 주던 다정한 눈사람',
   story:'돌아가신 영감님은 해마다 첫눈이 오면 눈사람을 만들고 제 목도리를 둘러 주곤 했어요. 코는 꼭 당근이어야 했고, 표정은 늘 조용히 웃는 얼굴이었지요.',
   likes:'조용하고 다정한 미소, 당근 코, 차분하고 단정한 얼굴'},
  {key:'earmuff', name:'이어머프 청년', emoji:'🧑',
   request:'내일 면접을 앞둔 나를 응원해 줄 든든한 눈사람',
   story:'내일이 생애 첫 면접이에요. 자꾸 손이 떨려서 잠이 안 와요. 자신감 있게 우뚝 서 있는 눈사람을 보면 마음이 놓일 것 같아요.',
   likes:'당당하고 침착한 표정, 균형 잡힌 몸, 단정하고 믿음직한 얼굴'},
  {key:'bear', name:'곰 모자 꼬마', emoji:'🐻',
   request:'우리 집 고양이를 닮은 눈사람',
   story:'우리 집 고양이 모찌가 태어나서 처음 눈을 봤는데 놀라서 소파 밑에 숨어 버렸어요. 눈사람이 모찌를 닮았으면 서로 친구가 될 수 있을지도 몰라요!',
   likes:'뾰족한 귀 느낌의 삼각형, 수염 같은 막대, 동그란 눈, 고양이다운 분위기'},
  {key:'beret', name:'베레모 언니', emoji:'👩',
   request:'엉뚱하고 예술적인 눈사람',
   story:'저는 그림 그리는 사람인데 석 달째 슬럼프예요. 평범한 건 이제 지겨워요. 규칙을 깨는 이상하고 아름다운 눈사람을 보면 영감이 번쩍 올 것 같아요.',
   likes:'예상 밖의 배치, 비대칭, 독창적인 색 조합, 눈사람 몸의 비율까지 개성 있는 것'},
  {key:'oldman', name:'콧수염 할아버지', emoji:'👴',
   request:'평생 웃지 않던 나를 웃게 만들 웃긴 눈사람',
   story:'사진관을 사십 년 했는데, 손님한테는 웃으라고 하면서 정작 저는 사진 속에서 웃은 적이 없어요. 한 번쯤은 저를 빵 터지게 하는 눈사람을 만나고 싶네요.',
   likes:'엉뚱하고 웃긴 표정, 과장된 배치, 콧수염 같은 포인트'}
];
var MOOD_EMOJI = {happy:'😄', neutral:'🙂', upset:'😞'};

function avatarInto(el, cust, mood, withBadge){
  el.innerHTML = '';
  var img = new Image(); img.alt = cust.name;
  var span = document.createElement('span'); span.textContent = cust.emoji; el.appendChild(span);
  img.onload = function(){ span.style.display='none'; el.insertBefore(img, el.firstChild); };
  img.onerror = function(){ };
  if(withBadge && mood){ var m=document.createElement('span'); m.className='mood'; m.textContent=MOOD_EMOJI[mood]; el.appendChild(m); }
  img.src = 'assets/'+cust.key+'_'+(mood||'neutral')+'.png';
}

