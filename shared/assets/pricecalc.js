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
{id:'simple',n:'감탄 심플패밀리',s:'심플',who:'akp',base:'100,000 (성인2)',add:'성인 +50,000 · 자녀 +30,000 · 반려 +30,000',inc:'5×7 액자, 원본 30컷+'},
{id:'story',n:'감탄스토리',s:'스토리',who:'akp',base:'250,000 (성인2)',add:'성인 +100,000 · 자녀 +50,000 · 반려 +50,000',inc:'8×10 액자, 원본 100컷+ (촬영+원본 80만 상한)'},
{id:'big',n:'대가족 STORY',s:'대가족',who:'akp',base:'450,000 (4인)',add:'1인 +50,000 · 반려 +50,000',inc:'전체 원본 + 금액별 액자 (60만↓ 8×10 / 60만 11×14 / 80만 16×20 / 100만 20×24 / 120만 캔버스)'},
{id:'grow',n:'가족성장 (1년분)',s:'가족성장',who:'k',base:'150,000 (자녀1)',add:'자녀 1명 +20,000 · 백일·돌 +100,000',inc:'8×10 액자, 전체 원본'},
{id:'kids',n:'베이비&키즈 프로필',s:'키즈 프로필',who:'',base:'150,000 (1인)',add:'—',inc:'5×7 액자, 원본 50컷+'},
{id:'prof',n:'감탄 프로필',s:'프로필',who:'',base:'200,000 (1인)',add:'—',inc:'보정 2컷, 액자 없음'},
{id:'jang',n:'부모님 장수 프로필',s:'장수',who:'',base:'200,000 (1인)',add:'—',inc:'11×14 액자 (파일 없음)'},
{id:'fr',n:'우정 촬영',s:'우정',who:'ak',base:'100,000 + 1인 60,000',add:'—',inc:'1인당 5×7 액자, 전체 원본'}];
function calc(id,a,k,pet,bd,fs){
 var L=[],note='',s,t,c,i;
 if(id==='simple'){L.push(['심플패밀리 기본 (성인2)',100000]);if(a>2)L.push(['성인 '+(a-2)+'인 추가',(a-2)*50000]);if(k)L.push(['자녀 '+k+'인 추가',k*30000]);if(pet)L.push(['반려동물 '+pet,pet*30000]);}
 if(id==='story'){s=250000;L.push(['감탄스토리 기본 (성인2)',250000]);if(a>2){L.push(['성인 '+(a-2)+'인 추가',(a-2)*100000]);s+=(a-2)*100000}if(k){L.push(['자녀 '+k+'인 추가',k*50000]);s+=k*50000}if(pet){L.push(['반려동물 '+pet,pet*50000]);s+=pet*50000}if(s>800000)L.push(['80만원 상한 적용',800000-s]);}
 if(id==='big'){t=a+k;L.push(['대가족 STORY 4인 기본',450000]);if(t>4)L.push([(t-4)+'인 추가',(t-4)*50000]);if(pet)L.push(['반려동물 '+pet,pet*50000]);s=0;for(i=0;i<L.length;i++)s+=L[i][1];note='포함 액자: '+(s>=1200000?'대형 캔버스':s>=1000000?'20×24':s>=800000?'16×20':s>=600000?'11×14':'8×10');}
 if(id==='grow'){c=Math.max(1,k);L.push(['가족성장 '+(2+c)+'인 (자녀 '+c+'명) · 1년분',150000+(c-1)*20000]);if(bd)L.push(['백일·돌 회차',100000]);note='성인 2인 + 자녀 수로 계산';}
 if(id==='kids')L.push(['베이비&키즈 프로필 (1인)',150000]);
 if(id==='prof')L.push(['감탄 프로필 (1인)',200000]);
 if(id==='jang')L.push(['부모님 장수 프로필',200000]);
 if(id==='fr'){t=a+k;L.push(['우정 기본',100000]);if(t)L.push([t+'인 × 60,000',t*60000]);}
 var any=false;
 for(i=0;i<fs.length;i++){var x=null;for(var j=0;j<F.length;j++)if(F[j].id===fs[i])x=F[j];if(x&&x.p){L.push([x.n+' 추가',x.d]);any=true}}
 if(id==='big'&&any)note+=' · 대가족에 액자 추가는 실장님 확인';
 s=0;for(i=0;i<L.length;i++)s+=L[i][1];
 return {L:L,t:s,note:note};
}
var C=[['성인 5인 심플 + 20R','simple',5,0,0,['20r']],['성인 5인 스토리 + 20R','story',5,0,0,['20r']],['성인 5인 스토리 + 16R','story',5,0,0,['16r']],['4인(성인2·자녀2) 스토리 + 11R','story',2,2,0,['11r']],['4인(성인2·자녀2) 심플 + 8×10','simple',2,2,0,['810']]];

/* ---------- 카드 안 계산기 ---------- */
var CSS='.pc{--pa:var(--ac,#FF8A7A);--pt:var(--tx,#F1F3F5);--pm:var(--mu,rgba(241,243,245,.6));--pb:rgba(255,255,255,.1);--pg:rgba(255,255,255,.055);color:var(--pt);user-select:none;-webkit-user-select:none}'+
'.pc .ptot{display:flex;align-items:baseline;gap:8px;padding:2px 2px 10px}'+
'.pc .ptot b{font-size:34px;font-weight:800;letter-spacing:-1px;color:var(--pa);font-variant-numeric:tabular-nums;line-height:1.1}'+
'.pc .ptot span{font-size:13px;color:var(--pm)}'+
'.pc .pl{font-size:11px;color:var(--pm);letter-spacing:1px;margin:12px 2px 6px;font-weight:600}'+
'.pc .pchips{display:flex;flex-wrap:wrap;gap:6px}'+
'.pc .pch{padding:8px 12px;min-height:36px;border-radius:12px;background:var(--pg);border:1px solid var(--pb);font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:5px;cursor:pointer}'+
'.pc .pch i{font-style:normal;font-size:12px;color:var(--pm);font-weight:500}'+
'.pc .pch.on{background:var(--pa);border-color:transparent;color:#141414}.pc .pch.on i{color:rgba(20,20,20,.7)}'+
'.pc .pch:active{transform:scale(.96)}'+
'.pc .st{display:flex;align-items:center;gap:6px;padding:4px 4px 4px 12px;border-radius:14px;background:var(--pg);border:1px solid var(--pb);margin-bottom:6px}'+
'.pc .st span{flex:1;font-size:15px;font-weight:600}'+
'.pc .st b{width:34px;text-align:center;font-size:19px;font-variant-numeric:tabular-nums}'+
'.pc .sb{width:42px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);font-size:22px;font-weight:500;cursor:pointer}'+
'.pc .sb:active{background:rgba(255,255,255,.2)}.pc .sb.x{opacity:.3}'+
'.pc .ln{border-radius:14px;background:var(--pg);border:1px solid var(--pb);padding:2px 12px;margin-top:12px}'+
'.pc .lr{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--pb);font-size:14px}.pc .lr:last-child{border:0}'+
'.pc .lr em{font-style:normal;font-variant-numeric:tabular-nums;white-space:nowrap}'+
'.pc .nt{font-size:12.5px;color:var(--pm);margin:8px 2px 0}'+
'.pc .rs{font-size:13px;color:var(--pm);padding:6px 8px;cursor:pointer}';
function mount(el){
 if(!document.getElementById('pc-css')){var st=document.createElement('style');st.id='pc-css';st.textContent=CSS;document.head.appendChild(st)}
 el.classList.add('pc');
 var S={p:'simple',a:2,k:0,pet:0,bd:false,f:[]};
 try{var o=JSON.parse(localStorage.getItem('pc_state')||'null');if(o&&o.p)S=o}catch(e){}
 function save(){try{localStorage.setItem('pc_state',JSON.stringify(S))}catch(e){}}
 function pr(id){for(var i=0;i<P.length;i++)if(P[i].id===id)return P[i];return P[0]}
 function stp(key,label,min){var v=S[key];return '<div class="st"><span>'+label+'</span><div class="sb'+(v<=min?' x':'')+'" data-d="'+key+'|-1|'+min+'">−</div><b>'+v+'</b><div class="sb" data-d="'+key+'|1|'+min+'">+</div></div>'}
 function draw(){
  var p=pr(S.p),w=p.who,r=calc(S.p,w.indexOf('a')>=0?S.a:0,w.indexOf('k')>=0?S.k:0,w.indexOf('p')>=0?S.pet:0,S.p==='grow'&&S.bd,S.f),h='',i;
  h+='<div class="ptot"><b>'+W(r.t)+'원</b><span>'+p.s+'</span></div>';
  h+='<div class="pchips">';for(i=0;i<P.length;i++)h+='<span class="pch'+(P[i].id===S.p?' on':'')+'" data-p="'+P[i].id+'">'+P[i].s+'</span>';h+='</div>';
  if(w){h+='<div class="pl">인원</div>';
   if(w.indexOf('a')>=0)h+=stp('a','성인',S.p==='simple'||S.p==='story'?2:0);
   if(w.indexOf('k')>=0)h+=stp('k',S.p==='grow'?'자녀 (성인 2인 포함)':'자녀',S.p==='grow'?1:0);
   if(w.indexOf('p')>=0)h+=stp('pet','반려동물',0);
   if(S.p==='grow')h+='<div class="pchips"><span class="pch'+(S.bd?' on':'')+'" data-b="1">백일·돌 회차 <i>+10만</i></span></div>';}
  h+='<div class="pl">액자 추가 (큰 액자 50% 할인가)</div><div class="pchips">';
  for(i=1;i<F.length;i++){if(F[i].id==='20s'||F[i].id==='al')continue;h+='<span class="pch'+(S.f.indexOf(F[i].id)>=0?' on':'')+'" data-f="'+F[i].id+'">'+F[i].s+' <i>'+(F[i].d>=10000?(F[i].d/10000)+'만':W(F[i].d))+'</i></span>'}
  h+='</div>';
  h+='<div class="ln">';for(i=0;i<r.L.length;i++)h+='<div class="lr"><span>'+r.L[i][0]+'</span><em>'+(r.L[i][1]<0?'−'+W(-r.L[i][1]):W(r.L[i][1]))+'</em></div>';h+='</div>';
  if(r.note)h+='<div class="nt">'+r.note+'</div>';
  h+='<div class="nt" style="text-align:right"><span class="rs" data-r="1">처음으로</span></div>';
  el.innerHTML=h;
 }
 el.addEventListener('click',function(e){
  var t=e.target.closest?e.target.closest('[data-p],[data-d],[data-f],[data-b],[data-r]'):null;if(!t)return;
  if(t.getAttribute('data-p')){S.p=t.getAttribute('data-p');if(S.p==='simple'||S.p==='story')S.a=Math.max(2,S.a);if(S.p==='grow')S.k=Math.max(1,S.k)}
  else if(t.getAttribute('data-d')){var q=t.getAttribute('data-d').split('|');S[q[0]]=Math.min(30,Math.max(+q[2],S[q[0]]+(+q[1])))}
  else if(t.getAttribute('data-f')){var f=t.getAttribute('data-f'),ix=S.f.indexOf(f);if(ix>=0)S.f.splice(ix,1);else S.f.push(f)}
  else if(t.getAttribute('data-b'))S.bd=!S.bd;
  else if(t.getAttribute('data-r'))S={p:'simple',a:2,k:0,pet:0,bd:false,f:[]};
  save();draw();
 });
 draw();
}
window.PriceCalc={F:F,P:P,C:C,calc:calc,W:W,mount:mount};
})();
