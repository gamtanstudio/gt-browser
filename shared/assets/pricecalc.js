/* 감탄 가격 계산 — 한 곳에서만 고치면 커버(플립·아이패드·태블릿)와 price.html이 같이 바뀜 */
(function(){
var W=function(n){return Number(n).toLocaleString('ko-KR')};
var F=[
{id:'',n:'없음',p:0,d:0},
{id:'57',n:'5×7 (5알)',s:'5×7',in:'5×7',cm:'13×18',p:30000,d:30000},
{id:'810',n:'8×10 (8알)',s:'8×10',in:'8×10',cm:'20×25',p:50000,d:50000},
{id:'11r',n:'11R (11알)',s:'11R',in:'11×14',cm:'28×36',p:500000,d:250000},
{id:'16r',n:'16R (16알)',s:'16R',in:'16×20',cm:'41×51',p:700000,d:350000},
{id:'20r',n:'20R (20알)',s:'20R',in:'20×24',cm:'51×61',p:800000,d:400000},
{id:'20s',n:'20R 슬림',s:'20R 슬림',in:'20×24',cm:'51×61',p:800000,d:400000},
{id:'cv',n:'100×70 캔버스',s:'캔버스',in:'—',cm:'100×70',p:1200000,d:600000},
{id:'al',n:'8×11 앨범',s:'앨범',in:'8×11',cm:'20×28',p:3000000,d:3000000}];
var P=[
{id:'simple',n:'감탄 심플패밀리',s:'심플',who:'akp',bp:'100,000원',inf:['성인 2인 기준 · 60분','5×7 액자 1개 + 액자컷 보정본','원본 30컷 이상'],ad:'성인 5만 · 자녀 3만 · 반려동물 3만'},
{id:'story',n:'감탄스토리',s:'스토리',who:'akp',bp:'250,000원',inf:['성인 2인 기준 · 60분','8×10 액자 1개 + 액자컷 보정본','원본 100컷 이상','촬영+원본은 80만원까지만 (액자 추가는 별도)'],ad:'성인 10만 · 자녀 5만 · 반려동물 5만'},
{id:'big',n:'대가족 STORY',s:'대가족',who:'akp',bp:'450,000원',inf:['4인 기준 · 90분','전체 원본 + 액자컷 보정본','액자 1개 8×10 · 60만~ 11×14 · 80만~ 16×20','100만~ 20×24 · 120만~ 대형 캔버스'],ad:'1인 5만 (성인·자녀 같음) · 반려동물 5만'},
{id:'grow',n:'가족성장 프로젝트',s:'가성',who:'k',bp:'매년 150,000원',inf:['성인 2인 + 자녀 1명 · 60분','3년 동안 매년 1번 · 직계 가족만','매년 8×10 액자 1개 + 액자컷 보정본','전체 원본'],ad:'자녀 1명 2만 · 백일·돌 회차 10만'},
{id:'kids',n:'베이비&키즈 프로필',s:'키즈',who:'k',one:1,bp:'150,000원',inf:['아이 1인 기준 · 60분','5×7 액자 1개 + 보정 2장','원본 50컷 이상'],ad:'아이 1인 15만'},
{id:'prof',n:'감탄 프로필',s:'프로필',who:'a',one:1,bp:'200,000원',inf:['1인 기준 · 30분 이내','보정 파일 2장','액자 없음 · 원본 판매 안 함'],ad:'1인 20만'},
{id:'perform',n:'연주 프로필',s:'연주',who:'a',one:1,rt:1,bp:'250,000원',inf:['1인 기준','보정 파일 2장','액자 없음 · 원본 판매 안 함'],ad:'1인 25만 · 추가 보정 1장 3만'},
{id:'audition',n:'오디션 프로필',s:'오디션',who:'a',one:1,rt:1,bp:'200,000원',inf:['1인 기준','보정 파일 2장','액자 없음'],ad:'1인 20만 · 추가 보정 1장 3만'},
{id:'jang',n:'부모님 장수 프로필',s:'장수',who:'a',one:1,bp:'200,000원',inf:['1인 기준 · 30분 이내','11×14 액자 1개','원본·보정본 파일 제공 안 함'],ad:'1인 20만'},
{id:'fr',n:'우정 촬영',s:'우정',who:'a',bp:'100,000원 + 1인 60,000원',inf:['1인당 5×7 액자 1개','전체 원본'],ad:''},
{id:'id',n:'증명사진',s:'증명',who:'',bp:'30,000원부터',inf:['여권·주민증·반명함 3만 · 비자 3만5천','취업·프로필 증명 5만','예약금 없음'],ad:'종류 추가 1만 · 웹파일 5천'}];
function calc(id,a,k,pet,bd,fs,q,rt){
 var L=[],note='',s,t,c,i;
 if(id==='simple'){L.push(['심플패밀리 기본 (성인2)',100000]);if(a>2)L.push(['성인 '+(a-2)+'인 추가',(a-2)*50000]);if(k)L.push(['자녀 '+k+'인 추가',k*30000]);if(pet)L.push(['반려동물 '+pet,pet*30000]);}
 if(id==='story'){s=250000;L.push(['감탄스토리 기본 (성인2)',250000]);if(a>2){L.push(['성인 '+(a-2)+'인 추가',(a-2)*100000]);s+=(a-2)*100000}if(k){L.push(['자녀 '+k+'인 추가',k*50000]);s+=k*50000}if(pet){L.push(['반려동물 '+pet,pet*50000]);s+=pet*50000}if(s>800000)L.push(['80만원 상한 적용',800000-s]);}
 if(id==='big'){t=a+k;L.push(['대가족 STORY 4인 기본',450000]);if(t>4)L.push([(t-4)+'인 추가',(t-4)*50000]);if(pet)L.push(['반려동물 '+pet,pet*50000]);s=0;for(i=0;i<L.length;i++)s+=L[i][1];note='포함 액자: '+(s>=1200000?'대형 캔버스':s>=1000000?'20×24':s>=800000?'16×20':s>=600000?'11×14':'8×10');}
 if(id==='grow'){c=Math.max(1,k);L.push(['가족성장 '+(2+c)+'인 (자녀 '+c+'명) · 1년분',150000+(c-1)*20000]);if(bd)L.push(['백일·돌 회차',100000]);note='성인 2인 + 자녀 수로 계산';}
 var U={kids:['베이비&키즈 프로필',150000],prof:['감탄 프로필',200000],perform:['연주 프로필',250000],audition:['오디션 프로필',200000],jang:['부모님 장수 프로필',200000]}[id];
 if(U){c=Math.max(1,id==='kids'?k:a);L.push([U[0]+' '+c+'인',U[1]*c]);if(rt&&(id==='perform'||id==='audition'))L.push(['추가 보정 '+rt+'장',rt*30000]);}
 if(id==='id'){q=q||[1];for(i=0;i<ID.length;i++)if(q[i])L.push([ID[i][0]+' '+q[i],q[i]*(+ID[i][1].replace(/[^0-9]/g,''))]);}
 if(id==='fr'){t=a+k;L.push(['우정 기본',100000]);if(t)L.push([t+'인 × 60,000',t*60000]);}
 var any=false;
 for(i=0;i<fs.length;i++){var x=null;for(var j=0;j<F.length;j++)if(F[j].id===fs[i])x=F[j];if(x&&x.p){L.push([x.n+' 추가',x.d]);any=true}}
 if(id==='big'&&any)note+=' · 대가족에 액자 추가는 실장님 확인';
 s=0;for(i=0;i<L.length;i++)s+=L[i][1];
 return {L:L,t:s,note:note};
}
var C=[['성인 5인 심플 + 20R','simple',5,0,0,['20r']],['성인 5인 스토리 + 20R','story',5,0,0,['20r']],['성인 5인 스토리 + 16R','story',5,0,0,['16r']],['4인(성인2·자녀2) 스토리 + 11R','story',2,2,0,['11r']],['4인(성인2·자녀2) 심플 + 8×10','simple',2,2,0,['810']]];

/* ---------- 통화 멘트 · 증명 (price.html과 같은 내용) ---------- */
var SC=[{"t": "처음 물어볼 것", "p": ["안녕하세요, 감탄사진관입니다~", "촬영은 언제쯤 생각하고 계세요?", "몇 분이 찍으세요? 자녀분들도 같이 찍으시나요?", "자녀분들은 성인이세요, 아니면 아직 미성년이에요?", "혹시 할머님·할아버님도 같이 오세요?"], "tip": "부모님 세대까지 → 대가족 · 아이 어리고 매년 → 가족성장 · 나머지 → 심플/스토리 비교"}, {"t": "심플패밀리 — 단체 사진 한 장이 목적", "p": ["가족 단체 사진 위주로 깔끔하게 찍는 상품이에요.", "성인 두 분 기준 10만 원이고, 성인 한 분 추가하면 5만 원, 아이는 3만 원씩 추가돼요.", "5×7 액자 하나 드리고, 원본도 30컷 이상 보내 드려요."], "tip": ""}, {"t": "감탄스토리 — 다양한 모습을 남기고 싶은 분", "p": ["단체 사진만이 아니라 부부 사진, 아이들 사진, 가족끼리 웃고 노는 자연스러운 모습까지 여러 장면으로 담아 드려요.", "성인 두 분 기준 25만 원이고, 성인 추가는 10만 원, 아이는 5만 원이에요.", "8×10 액자 하나에 고화질 원본 100컷 이상 드려요.", "큰 액자를 원하시면 지금 큰 액자는 전부 50% 할인돼요."], "tip": ""}, {"t": "대가족 STORY — 부모님 세대까지 함께", "p": ["네 분 기준 45만 원이고, 한 분 추가될 때마다 5만 원이에요.", "시간은 넉넉히 1시간 반 정도 잡아 드리고, 전체 원본에 액자컷 보정까지 해 드려요.", "액자는 금액에 따라 크기가 올라가요. 인원이 많으면 큰 액자가 자동으로 포함돼요.", "옷은 한 벌 기본이고, 두 벌 가져오시면 같이 상의해서 골라 드려요."], "tip": ""}, {"t": "가족성장 프로젝트 — 아이 크는 모습을 매년", "p": ["3년 동안 매년 한 번씩 찍어서 아이 크는 모습을 남기는 프로젝트예요.", "아이 한 명 기준 매년 15만 원이고, 아이가 한 명 늘 때마다 2만 원씩 더해져요. 백일이나 돌 회차는 10만 원이 추가돼요.", "매년 8×10 액자 하나랑 전체 원본을 드려요.", "엄마, 아빠, 아이들, 직계 가족만 찍는 상품이에요.", "처음 신청은 네이버에서 '감탄삼촌 작가 전용 상품'의 가족성장 옵션으로 하시면 돼요."], "tip": ""}, {"t": "예약 안내 (마무리)", "p": ["네이버 예약에서 예약금 10만 원을 결제하시면 예약이 확정돼요.", "촬영 전날까지 취소하시면 전액 환불돼요.", "대기 공간이 따로 없어서 촬영 5분 전에 맞춰 오시면 돼요. 주차는 건물 지하 1·2층에 하시면 돼요."], "tip": ""}, {"t": "가격 듣고 놀라실 때", "p": ["저희는 찍은 사진을 한 장 한 장 직접 보정하고, 큰 액자는 공방에서 하나하나 만들어요.", "부담되시면 심플로 하시고 액자만 크게 하시는 방법도 있어요."], "tip": ""}];
var ID=[["여권 · 주민증 · 반명함", "30,000"], ["비자", "35,000"], ["취업 · 프로필 증명", "50,000"], ["종류 추가 (여권+주민증 등)", "+10,000"], ["인터넷 제출용 웹파일", "+5,000"]];
var NOTE="예약금 10만원(증명 제외) · 택배 로젠 7,000원 · 정기휴무 화·수";

/* ---------- 카드 안 계산기 ---------- */
var CSS='.pc{--pa:var(--ac,#FF8A7A);--pt:var(--tx,#F1F3F5);--pm:var(--mu,rgba(241,243,245,.6));--pb:rgba(255,255,255,.1);--pg:rgba(255,255,255,.055);color:var(--pt);user-select:none;-webkit-user-select:none}'+
'.pc .ptot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;margin-top:10px;border-radius:14px;background:var(--pk,#20232b);border:1px solid var(--pb)}'+
'.pc .bx{margin-top:10px;padding:12px 14px;border-radius:14px;background:var(--pg);border:1px solid var(--pa)}'+
'.pc .bt{display:flex;justify-content:space-between;align-items:baseline;gap:4px 10px;flex-wrap:wrap;font-size:16px;font-weight:800;margin-bottom:6px}.pc .bt b{color:var(--pa);font-size:19px;font-variant-numeric:tabular-nums}'+
'.pc .bi{font-size:15px;line-height:1.6;padding-left:12px;position:relative}.pc .bi:before{content:"";position:absolute;left:1px;top:.7em;width:4px;height:4px;border-radius:50%;background:var(--pa)}'+
'.pc .ba{font-size:14px;line-height:1.5;margin-top:7px;padding-top:7px;border-top:1px solid var(--pb)}.pc .ba i{font-style:normal;color:var(--pm);margin-right:6px}'+
'.pc .ptot b{font-size:26px;font-weight:800;letter-spacing:-1px;color:var(--pa);font-variant-numeric:tabular-nums;line-height:1.1}'+
'.pc .ptot span{font-size:13px;color:var(--pm)}'+
'.pc .pl{font-size:11px;color:var(--pm);letter-spacing:1px;margin:12px 2px 6px;font-weight:600}'+
'.pc .pchips{display:flex;flex-wrap:wrap;gap:6px}'+
'.pc .pch{padding:7px 11px;min-height:36px;border-radius:12px;background:var(--pg);border:1px solid var(--pb);font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:5px;cursor:pointer}'+
'.pc .pch i{font-style:normal;font-size:12px;color:var(--pm);font-weight:500}'+
'.pc .pch.on{background:var(--pa);border-color:transparent;color:#141414}.pc .pch.on i{color:rgba(20,20,20,.7)}'+
'.pc .pch:active{transform:scale(.96)}'+
'.pc .st{display:flex;align-items:center;gap:6px;padding:4px 4px 4px 12px;border-radius:14px;background:var(--pg);border:1px solid var(--pb);margin-bottom:6px}'+
'.pc .st span{flex:1;font-size:15px;font-weight:600}'+
'.pc .st b{width:34px;text-align:center;font-size:19px;font-variant-numeric:tabular-nums}'+
'.pc .pcg{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}.pc .pcg .pch{padding:0 2px;justify-content:center;min-height:38px;white-space:nowrap}'+
'.pc .sb{flex:none;width:42px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);font-size:22px;font-weight:500;cursor:pointer}'+
'.pc .sb:active{background:rgba(255,255,255,.2)}.pc .sb.x{opacity:.3}'+
'.pc .ln{border-radius:14px;background:var(--pg);border:1px solid var(--pb);padding:2px 12px;margin-top:12px}'+
'.pc .lr{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--pb);font-size:14px}.pc .lr:last-child{border:0}'+
'.pc .lr em{font-style:normal;font-variant-numeric:tabular-nums;white-space:nowrap}'+
'.pc .nt{font-size:12.5px;color:var(--pm);margin:8px 2px 0}'+
'.pc .rs{font-size:13px;color:var(--pm);padding:6px 8px;cursor:pointer}';
function mount(el,opt){
 opt=opt||{};
 if(!document.getElementById('pc-css')){var st=document.createElement('style');st.id='pc-css';st.textContent=CSS;document.head.appendChild(st)}
 el.classList.add('pc');
 function D(){return {p:'simple',a:2,k:0,pet:0,bd:false,f:[],q:[1,0,0,0,0],rt:0}}
 var S=D();
 try{var o=JSON.parse(localStorage.getItem('pc_state2')||'null');if(o&&o.p&&o.q)S=o}catch(e){}
 function save(){try{localStorage.setItem('pc_state2',JSON.stringify(S))}catch(e){}}
 function pr(id){for(var i=0;i<P.length;i++)if(P[i].id===id)return P[i];return P[0]}
 function stp(key,label,min){var v=S[key];return '<div class="st"><span>'+label+'</span><div class="sb'+(v<=min?' x':'')+'" data-d="'+key+'|-1|'+min+'">−</div><b>'+v+'</b><div class="sb" data-d="'+key+'|1|'+min+'">+</div></div>'}
 function draw(){
  var p=pr(S.p),w=p.who,r=calc(S.p,w.indexOf('a')>=0?S.a:0,w.indexOf('k')>=0?S.k:0,w.indexOf('p')>=0?S.pet:0,S.p==='grow'&&S.bd,S.p==='id'?[]:S.f,S.q,S.rt),h='',i;
  h+='<div class="pcg">';for(i=0;i<P.length;i++)h+='<span class="pch'+(P[i].id===S.p?' on':'')+'" data-p="'+P[i].id+'">'+P[i].s+'</span>';h+='</div>';
  h+='<div class="bx"><div class="bt"><span>'+p.n+'</span><b>'+p.bp+'</b></div>';for(i=0;i<p.inf.length;i++)h+='<div class="bi">'+p.inf[i]+'</div>';if(p.ad)h+='<div class="ba"><i>추가</i>'+p.ad+'</div>';h+='</div>';
  h+='<div class="pl">'+(S.p==='id'?'종류':'인원')+'</div>';
  if(S.p==='id')for(i=0;i<ID.length;i++)h+='<div class="st"><span>'+ID[i][0]+'</span><div class="sb'+(S.q[i]<=0?' x':'')+'" data-q="'+i+'|-1">−</div><b>'+S.q[i]+'</b><div class="sb" data-q="'+i+'|1">+</div></div>';
  if(w.indexOf('a')>=0)h+=stp('a',w==='a'?'인원':'성인',S.p==='simple'||S.p==='story'?2:p.one||S.p==='fr'?1:0);
  if(w.indexOf('k')>=0)h+=stp('k',S.p==='grow'?'자녀 (성인 2인 포함)':S.p==='kids'?'아이':'자녀',S.p==='grow'||p.one?1:0);
  if(w.indexOf('p')>=0)h+=stp('pet','반려동물',0);
  if(p.rt)h+=stp('rt','추가 보정 (장)',0);
  if(S.p==='grow')h+='<div class="pchips"><span class="pch'+(S.bd?' on':'')+'" data-b="1">백일·돌 회차 <i>+10만</i></span></div>';
  if(S.p!=='id'){h+='<div class="pl">액자 추가 (큰 액자 50% 할인가)</div><div class="pchips">';
   for(i=1;i<F.length;i++){if(!opt.all&&(F[i].id==='20s'||F[i].id==='al'))continue;h+='<span class="pch'+(S.f.indexOf(F[i].id)>=0?' on':'')+'" data-f="'+F[i].id+'">'+F[i].s+' <i>'+(F[i].d/10000)+'만</i></span>'}
   h+='</div>';}
  h+='<div class="ln">';for(i=0;i<r.L.length;i++)h+='<div class="lr"><span>'+r.L[i][0]+'</span><em>'+(r.L[i][1]<0?'−'+W(-r.L[i][1]):W(r.L[i][1]))+'</em></div>';h+='</div>';
  if(r.note)h+='<div class="nt">'+r.note+'</div>';
  h+='<div class="ptot"><span>합계</span><b>'+W(r.t)+'원</b><span class="rs" data-r="1">처음으로</span></div>';
  if(opt.on)opt.on(r);
  el.innerHTML=h;
 }
 el.addEventListener('click',function(e){
  var t=e.target.closest?e.target.closest('[data-p],[data-d],[data-f],[data-b],[data-r],[data-q]'):null;if(!t)return;
  if(t.getAttribute('data-p')){var ch=S.p!==t.getAttribute('data-p');S.p=t.getAttribute('data-p');if(ch){S.f=[];S.rt=0;if(pr(S.p).one){if(S.p==='kids')S.k=1;else S.a=1}if(S.p==='id')S.q=[1,0,0,0,0];if(S.p==='fr')S.a=Math.max(2,S.a)}if(S.p==='simple'||S.p==='story')S.a=Math.max(2,S.a);if(S.p==='grow')S.k=Math.max(1,S.k)}
  else if(t.getAttribute('data-d')){var q=t.getAttribute('data-d').split('|');S[q[0]]=Math.min(30,Math.max(+q[2],S[q[0]]+(+q[1])))}
  else if(t.getAttribute('data-f')){var f=t.getAttribute('data-f'),ix=S.f.indexOf(f);if(ix>=0)S.f.splice(ix,1);else S.f.push(f)}
  else if(t.getAttribute('data-b'))S.bd=!S.bd;
  else if(t.getAttribute('data-r'))S=D();
  else if(t.getAttribute('data-q')){var u=t.getAttribute('data-q').split('|');S.q[+u[0]]=Math.min(30,Math.max(0,S.q[+u[0]]+(+u[1])))}
  save();draw();
 });
 draw();
}
/* ---------- 카드 안: 통화 멘트 · 액자 · 상품 · 조합 · 증명 ---------- */
var XCSS='.pcx{--pa:var(--ac,#FF8A7A);--pt:var(--tx,#F1F3F5);--pm:var(--mu,rgba(241,243,245,.6));--pb:rgba(255,255,255,.1);--pg:rgba(255,255,255,.055);color:var(--pt)}'+
'.pcx .xh{font-size:16px;font-weight:800;margin:22px 2px 8px;padding-top:12px;border-top:2px solid var(--pa)}'+
'.pcx .xs{font-size:12.5px;color:var(--pm);margin:-4px 2px 8px}'+
'.pcx .xb{border-radius:14px;background:var(--pg);border:1px solid var(--pb);padding:2px 12px}'+
'.pcx .xr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--pb);font-size:14.5px}.pcx .xr:last-child{border:0}'+
'.pcx .xr .xm{font-size:12.5px;color:var(--pm);margin-top:2px}'+
'.pcx .xr b{color:var(--pa);font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}.pcx .xr s{display:block;font-size:12px;color:var(--pm);font-weight:400}'+
'.pcx .sc{border-bottom:1px solid var(--pb)}.pcx .sc:last-child{border:0}'+
'.pcx .st2{display:flex;align-items:center;gap:8px;padding:12px 0;font-size:15px;font-weight:700;cursor:pointer;min-height:44px}'+
'.pcx .st2 i{font-style:normal;margin-left:auto;color:var(--pm);font-size:13px;transition:transform .15s}'+
'.pcx .sc.on .st2{color:var(--pa)}.pcx .sc.on .st2 i{transform:rotate(180deg)}'+
'.pcx .sb2{display:none;padding:0 0 12px;font-size:15px;line-height:1.75}.pcx .sc.on .sb2{display:block}.pcx .sb2 p{margin:0 0 6px}.pcx .sb2 .tp{color:var(--pm);font-size:13.5px}'+
'.pcx .xp{padding:10px 0;border-bottom:1px solid var(--pb)}.pcx .xp:last-child{border:0}'+
'.pcx .xp .xt{display:flex;justify-content:space-between;gap:10px;font-size:15px;font-weight:700}.pcx .xp .xt b{color:var(--pa);font-weight:700;white-space:nowrap}'+
'.pcx .xp .xm{font-size:13px;color:var(--pm);margin-top:3px;line-height:1.5}'+
'.pcx .xn{font-size:12.5px;color:var(--pm);margin:12px 2px 0}';
function extras(el){
 if(!document.getElementById('pcx-css')){var st=document.createElement('style');st.id='pcx-css';st.textContent=XCSS;document.head.appendChild(st)}
 el.classList.add('pcx');
 var h='',i,j,x;
 h+='<div class="xh">통화 멘트</div><div class="xb">';
 for(i=0;i<SC.length;i++){x=SC[i];h+='<div class="sc'+(i===0?' on':'')+'"><div class="st2" data-sc="1">'+x.t+'<i>▾</i></div><div class="sb2">';for(j=0;j<x.p.length;j++)h+='<p>'+x.p[j]+'</p>';if(x.tip)h+='<p class="tp">'+x.tip+'</p>';h+='</div></div>'}
 h+='</div>';
 h+='<div class="xh">액자 크기 · 가격</div><div class="xs">큰 액자(11R 이상)는 전 상품 50% 할인 · 손님이 센티로 말하면 센티로 찾기</div><div class="xb">';
 for(i=1;i<F.length;i++){x=F[i];h+='<div class="xr"><div><div>'+x.n+'</div><div class="xm">'+(x.in!=='—'?x.in+'인치 · ':'')+x.cm+'cm</div></div><b>'+(x.p!==x.d?'<s>'+W(x.p)+'</s>':'')+W(x.d)+'</b></div>'}
 h+='</div>';
 h+='<div class="xh">자주 묻는 조합</div><div class="xb">';
 for(i=0;i<C.length;i++){x=C[i];h+='<div class="xr"><span>'+x[0]+'</span><b>'+W(calc(x[1],x[2],x[3],x[4],false,x[5]).t)+'원</b></div>'}
 h+='</div>';
 h+='<div class="xh">증명 · 여권 (1인당)</div><div class="xb">';
 for(i=0;i<ID.length;i++)h+='<div class="xr"><span>'+ID[i][0]+'</span><b>'+ID[i][1]+'</b></div>';
 h+='</div><div class="xn">'+NOTE+'</div>';
 el.innerHTML=h;
 el.addEventListener('click',function(e){var t=e.target.closest?e.target.closest('[data-sc]'):null;if(t)t.parentNode.classList.toggle('on')});
}
window.PriceCalc={F:F,P:P,C:C,SC:SC,ID:ID,NOTE:NOTE,calc:calc,W:W,mount:mount,extras:extras};
})();
