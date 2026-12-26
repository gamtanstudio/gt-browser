/* ===== 연구·집회 (GT 홈 · JW 봉사 앱 · 아이패드 웹 공용) =====
   원고는 GT 뮤직 서버(jw_scripts 표)에 저장 — 로그인한 본인만 읽고 쓰기
   쓰기는 Claude에게 부탁, 연습·실전은 여기서                                   */
(function(){
var SU="https://ysinqyoymtqvkqvfhlzx.supabase.co", SK="sb_publishable_AfgbAjXv8JCbFdDj0d4E_w_n7_Re0rL";
var KINDS=[["comment","해설"],["talk","연설"],["chair","사회"],["cbs","회중 성서 연구"],["wt","파수대"],["note","노트"],["study","개인 연구"],["card","이야기 카드"]];
function kname(k){for(var i=0;i<KINDS.length;i++)if(KINDS[i][0]===k)return KINDS[i][1];return k}
function $(id){return document.getElementById(id)}
function E(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function L(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}

/* ---------- 스타일 ---------- */
var css=`
.st-sheet{position:fixed;inset:0;background:#0E1116;z-index:7;display:none;flex-direction:column;padding:calc(16px + env(safe-area-inset-top)) 16px 12px;color:#F1F3F5}
.st-sheet.on{display:flex}
.st-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.st-top h3{margin:0;font-size:21px;flex:1}
.st-x{font-size:26px;color:#9AA3AE;padding:4px 12px}
.st-body{flex:1;overflow-y:auto;padding-bottom:20px}
.st-sec{font-size:13px;color:#9AA3AE;letter-spacing:1px;margin:16px 2px 8px}
.st-row{display:flex;gap:8px;flex-wrap:wrap}
.st-btn{padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);font-size:15px;color:#F1F3F5}
.st-btn:active{background:rgba(255,255,255,.15)}
.st-btn.y{background:rgba(242,184,75,.14);border-color:rgba(242,184,75,.35)}
.st-btn.b{background:rgba(125,179,255,.14);border-color:rgba(125,179,255,.35)}
.st-btn.r{background:rgba(255,110,110,.14);border-color:rgba(255,110,110,.35)}
.st-wk{display:flex;align-items:center;gap:8px;font-size:16px}
.st-wk b{flex:1;text-align:center}
.st-item{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);margin-bottom:8px}
.st-item .k{font-size:11px;padding:3px 8px;border-radius:8px;background:rgba(242,184,75,.18);color:#F2B84B;white-space:nowrap}
.st-item .t{flex:1;font-size:16px;line-height:1.35}
.st-item .d{font-size:12px;color:#9AA3AE;white-space:nowrap}
.st-in{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:#151a21;color:#F1F3F5;font-size:16px;font-family:inherit;user-select:text;-webkit-user-select:text}
.st-ta{min-height:46vh;line-height:1.6;resize:vertical}
.st-item .ok{color:#7BD88F;font-size:16px;width:18px;text-align:center}
.st-prog{font-size:14px;color:#F2B84B;margin:2px 2px 10px}
.st-msg{font-size:14px;color:#9AA3AE;margin:8px 2px}
.st-msg.err{color:#FF9A9A}
.st-lb{font-size:13px;color:#9AA3AE;margin:14px 2px 6px}
.st-met{padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);margin-bottom:10px}
.st-met:active{background:rgba(255,255,255,.12)}
.st-met .h{display:flex;align-items:center;gap:8px}
.st-met .h b{flex:1;font-size:17px;word-break:break-word}
.st-met .due{font-size:12px;padding:3px 9px;border-radius:10px;background:rgba(242,184,75,.18);color:#F2B84B;font-weight:700;white-space:nowrap}
.st-met .w{font-size:13px;color:#9AA3AE;margin-top:4px}
.st-met .t{font-size:15px;line-height:1.55;margin-top:8px;white-space:pre-wrap;word-break:break-word}
.st-met .n{font-size:14px;color:#F2B84B;margin-top:10px;padding-top:9px;border-top:1px solid rgba(255,255,255,.08);word-break:break-word}
.st-fld{padding:14px 16px 4px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);margin-bottom:14px}
.st-fld .h{display:flex;align-items:center;gap:8px;padding-bottom:12px}
.st-fld .h b{font-size:15px;color:#F2B84B}
.st-fld .h .wk{font-size:12px;padding:3px 9px;border-radius:10px;background:rgba(255,255,255,.1);font-weight:700}
.st-fld .h .ed{margin-left:auto;font-size:14px;padding:8px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.14);color:#C9D0D9}
.st-fld .r{display:flex;gap:14px;padding:14px 0;border-top:1px solid rgba(255,255,255,.08)}
.st-fld .k{width:44px;font-size:13px;color:#9AA3AE;padding-top:5px}
.st-fld .v{flex:1;min-width:0;font-size:20px;font-weight:700;line-height:1.35;word-break:break-word}
.st-fld .s{font-size:14px;color:#9AA3AE;font-weight:400;margin-top:3px}
.st-big{min-height:58px;display:flex;align-items:center;justify-content:center;border-radius:16px;font-size:17px;font-weight:700;margin-bottom:12px}
.st-big.z{background:#7DB3FF;color:#0B1626}
.st-big.f{background:rgba(242,184,75,.14);border:1px solid rgba(242,184,75,.4);color:#F2B84B}
.st-asg{padding:14px 16px 4px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);margin-bottom:10px}
.st-asg .h{display:flex;align-items:center;gap:8px;padding-bottom:10px}
.st-asg .h b{display:block;font-size:17px}
.st-asg .h .m{font-size:13px;color:#9AA3AE;margin-top:2px}
.st-asg .h .wk{margin-left:auto;font-size:12px;padding:3px 9px;border-radius:10px;background:rgba(255,255,255,.1);font-weight:700;white-space:nowrap}
.st-asg .r{display:flex;align-items:flex-start;gap:10px;padding:11px 0;border-top:1px solid rgba(255,255,255,.08)}
.st-asg .w{font-size:13px;padding:3px 10px;border-radius:10px;font-weight:700;white-space:nowrap;background:rgba(242,184,75,.18);color:#F2B84B}
.st-asg .w.j{background:rgba(125,179,255,.18);color:#9CC3FF}
.st-asg .j1{flex:1;min-width:0;font-size:15.5px;line-height:1.45;word-break:break-word}
.st-asg .j2{font-size:13px;color:#9AA3AE;margin-top:2px}
/* 프롬프터 */
.pr{position:fixed;inset:0;background:#000;z-index:9;display:none;flex-direction:column;color:#f5f5f5}
.pr.on{display:flex}
.pr-bar{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:#111;flex-wrap:wrap}
.pr-bar .st-btn{padding:8px 12px;font-size:14px}
.pr-time{font-size:26px;font-variant-numeric:tabular-nums;min-width:86px;text-align:center;font-weight:600}
.pr-time.warn{color:#F2B84B}.pr-time.over{color:#FF6B6B}
.pr-txt{flex:1;overflow-y:auto;padding:24px 22px 60vh;line-height:1.75;white-space:pre-wrap;word-break:break-word;font-family:"Noto Sans SC","Noto Sans KR",sans-serif;user-select:none}
.pr-txt .ref{color:#9cc3ff;text-decoration:underline}
.pr-txt.ruby{line-height:2.5}
.pr-txt ruby{ruby-position:over}
.pr-txt rt{font-size:.42em;color:#F2B84B;font-family:sans-serif;letter-spacing:0;user-select:none}
.st-toast{position:fixed;left:50%;top:calc(18px + env(safe-area-inset-top));transform:translateX(-50%);background:#2b3340;color:#fff;font-size:16px;padding:10px 18px;border-radius:12px;z-index:11;display:none;box-shadow:0 6px 20px rgba(0,0,0,.5)}
.pr-pop{position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:#F2B84B;color:#1a1300;font-size:26px;padding:10px 20px;border-radius:14px;z-index:10;display:none;font-family:"Noto Sans SC",sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.5)}
`;
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- 화면 틀 ---------- */
var sheet=E("div","st-sheet");sheet.id="stSheet";
sheet.innerHTML='<div class="st-top"><h3 id="stTitle">연구·집회</h3><div class="st-x" id="stX">✕</div></div><div class="st-body" id="stBody"></div>';
document.body.appendChild(sheet);
var pr=E("div","pr");pr.id="prView";
pr.innerHTML='<div class="pr-bar">'+
 '<div class="st-btn" id="prClose">✕</div>'+
 '<div class="pr-time" id="prTime">0:00</div>'+
 '<div class="st-btn y" id="prGo">▶ 시작</div>'+
 '<div class="st-btn" id="prReset">↺</div>'+
 '<div class="st-btn" id="prScroll">⇣ 자동 넘김 끔</div>'+
 '<div class="st-btn" id="prRuby">拼 병음</div>'+
 '<div class="st-btn" id="prMinus">가-</div><div class="st-btn" id="prPlus">가+</div>'+
 '</div><div class="pr-txt" id="prTxt"></div>';
document.body.appendChild(pr);
var pop=E("div","pr-pop");pop.id="prPop";document.body.appendChild(pop);
var toastEl=E("div","st-toast");document.body.appendChild(toastEl);var toastT=null;
function toast(t){toastEl.textContent=t;toastEl.style.display="block";clearTimeout(toastT);toastT=setTimeout(function(){toastEl.style.display="none"},2600)}
$("stX").onclick=closeStudy;

/* 첫 화면에 버튼 하나 */
function addEntry(){
  if(document.querySelector(".mini"))return;   /* KL 새 화면은 아래 줄에 「연구 · 집회」가 있음 */
  var h=document.querySelector(".svh");if(!h||$("stEntry"))return;
  var b=E("div","pill","📖 연구·집회");b.id="stEntry";b.style.cursor="pointer";
  b.onclick=openStudy;
  var seg=h.querySelector(".seg");h.insertBefore(b,seg);
}
addEntry();

/* ---------- 서버(로그인) ---------- */
var S={tok:L("jw_tok"),ref:L("jw_ref"),exp:+L("jw_exp")||0,email:L("jw_email")||""};
function saveTok(j){S.tok=j.access_token;S.ref=j.refresh_token;S.exp=Date.now()+(j.expires_in||3600)*1000-60000;L("jw_tok",S.tok);L("jw_ref",S.ref);L("jw_exp",String(S.exp))}
function logout(){S.tok=S.ref=null;S.exp=0;L("jw_tok",null);L("jw_ref",null);L("jw_exp",null);L("jw_cache",null);L("jw_synced",null)}
function req(method,path,body,auth,cb){
  var x=new XMLHttpRequest();x.open(method,SU+path);x.timeout=20000;
  x.setRequestHeader("apikey",SK);x.setRequestHeader("Content-Type","application/json");
  if(auth)x.setRequestHeader("Authorization","Bearer "+S.tok);
  if(method==="POST"||method==="PATCH")x.setRequestHeader("Prefer","return=representation");
  x.onload=function(){var j=null;try{j=JSON.parse(x.responseText)}catch(e){}cb(x.status,j)};
  x.onerror=x.ontimeout=function(){cb(0,null)};
  x.send(body?JSON.stringify(body):null);
}
function withTok(cb){
  if(!S.ref){cb(false);return}
  if(S.tok&&Date.now()<S.exp){cb(true);return}
  req("POST","/auth/v1/token?grant_type=refresh_token",{refresh_token:S.ref},false,function(s,j){
    if(s===200&&j&&j.access_token){saveTok(j);cb(true)}else if(s===0){cb(true)}else{logout();cb(false)}
  });
}
/* ---------- 기계에 저장 (인터넷 없을 때) ---------- */
function cacheGet(){try{var c=JSON.parse(L("jw_cache")||"[]");return Array.isArray(c)?c:[]}catch(e){return []}}
function cacheSet(rows){try{L("jw_cache",JSON.stringify(rows))}catch(e){}}
function cacheUpsert(rows){
  if(!rows||!rows.length)return;var c=cacheGet(),m={};c.forEach(function(r,i){m[r.id]=i});
  rows.forEach(function(r){if(!r||!r.id)return;if(m[r.id]!=null){var o=c[m[r.id]];for(var k in r)o[k]=r[k]}else c.push(r)});
  cacheSet(c);
}
function cacheRemove(id){cacheSet(cacheGet().filter(function(r){return r.id!==id}))}
function offlineRows(path){
  var c=cacheGet(),m;
  if((m=path.match(/id=eq\.([^&]+)/)))return c.filter(function(r){return r.id===m[1]});
  if(path.indexOf("kind=eq.study")>=0)return c.filter(function(r){return r.kind==="study"}).sort(function(a,b){return (b.meet_date||"").localeCompare(a.meet_date||"")});
  if(path.indexOf("kind=eq.card")>=0)return c.filter(function(r){return r.kind==="card"}).sort(function(a,b){return (b.created_at||"").localeCompare(a.created_at||"")});
  return c.filter(function(r){return r.kind!=="study"&&r.kind!=="card"}).sort(function(a,b){return (b.updated_at||"").localeCompare(a.updated_at||"")});
}
var offNote=0;
function syncAll(force){
  if(!S.ref)return;var last=+L("jw_synced")||0;
  if(!force&&Date.now()-last<60000)return;
  api("GET","jw_scripts?select=*&order=updated_at.desc&limit=1000",null,function(s,j){
    if(s===200&&Array.isArray(j)&&!j.__off){cacheSet(j);L("jw_synced",String(Date.now()))}
  });
}
function api(method,path,body,cb){
  var orig=cb;
  cb=function(s,j){
    if(path.indexOf("jw_scripts")===0){
      if(method==="GET"){
        if(s===0){
          var rows=offlineRows(path);rows.__off=true;
          if(Date.now()-offNote>30000){offNote=Date.now();toast("인터넷이 없어 기계에 저장된 원고를 보여 드려요")}
          orig(200,rows);return;
        }
        if(s===200&&Array.isArray(j)&&path.indexOf("select=*")>=0)cacheUpsert(j);
      }else if(s>=200&&s<300){
        var dm=path.match(/id=eq\.([^&]+)/);
        if(method==="DELETE"&&dm)cacheRemove(dm[1]);else if(Array.isArray(j))cacheUpsert(j);
      }else if(s===0){
        orig(0,null);toast("인터넷이 없어 저장할 수 없어요");return;
      }
    }
    orig(s,j);
  };
  withTok(function(ok){
    if(!ok){cb(401,null);return}
    req(method,"/rest/v1/"+path,body,true,function(s,j){
      if(s===401){S.exp=0;withTok(function(ok2){if(!ok2){cb(401,null);return}req(method,"/rest/v1/"+path,body,true,cb)})}
      else cb(s,j);
    });
  });
}

/* ---------- 주(週) 계산 ---------- */
var wkOff=0;
function weekStart(off){
  var d=new Date();d.setHours(0,0,0,0);var day=d.getDay();
  var diff=(day===0?1:1-day); /* 일요일이면 다음 주 월요일 */
  d.setDate(d.getDate()+diff+off*7);return d;
}
function isoWeek(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);var y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return [t.getUTCFullYear(),Math.ceil(((t-y)/864e5+1)/7)]}
function md(d){return (d.getMonth()+1)+"/"+d.getDate()}
function weekLabel(){var a=weekStart(wkOff),b=new Date(a);b.setDate(a.getDate()+6);return md(a)+"~"+md(b)}
function jwlMeet(zh){var d=weekStart(wkOff);return "jwlibrary:///finder?wtlocale="+(zh?"CHS":"KO")+"&alias=meetings&date="+d.getFullYear()+("0"+(d.getMonth()+1)).slice(-2)+("0"+d.getDate()).slice(-2)}
var IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
/* 아이폰·아이패드: jwlibrary:// 의 집회 주소가 안 열려서 jw.org 주소로 (JW Library가 받거나, 그 주 집회 웹 화면이 열림) */
function openMeet(zh){if(IOS&&window.WEB){window.open(jwlMeet(zh).replace("jwlibrary:///finder","https://www.jw.org/finder"),"_blank");return}GT.openJW(jwlMeet(zh),wolMeet(zh))}
function wolMeet(zh){var w=isoWeek(weekStart(wkOff));return zh?"https://wol.jw.org/cmn-Hans/wol/meetings/r23/lp-chs/"+w[0]+"/"+w[1]:"https://wol.jw.org/ko/wol/meetings/r8/lp-ko/"+w[0]+"/"+w[1]}

/* ---------- Claude에게 부탁 ---------- */
var ASK=[
 ["주중 집회 해설","이번 주({w}) 주중 집회 해설 예전처럼 써 줘. 경전 보석·연구 답·회중 성서 연구 답까지 빠짐없이.","comment"],
 ["10분 연설","이번 주({w}) 주중 집회 「上帝话语的宝藏」 10분 연설 원고 써 줘. 참고 자료 지정 항 모두 반영해서.","talk"],
 ["주중 집회 사회","이번 주({w}) 주중 집회 사회 원고 써 줘.","chair"],
 ["회중 성서 연구 사회","이번 주({w}) 회중 성서 연구 사회 원고 써 줘. 쉬운 중국어 질문과 보충 질문, 답이 안 나올 때 내가 말할 답까지.","cbs"],
 ["파수대 연구","이번 주({w}) 파수대 연구 기사 항별 답 써 줘. 20초 안에 말할 길이로, 복습 질문 답까지.","wt"],
 ["오늘 묵상","오늘 묵상","note"]
];
var STUDY_ASK=["오늘 개인 연구","오늘({d}) 개인 연구 한 장 만들어 줘. 30분 분량, 한국어로. 자료는 jw.org·wol.jw.org에서 확인한 것만 쓰고 출처 주소를 붙여 줘. 성구는 신세계역 표현 그대로, 책 이름은 줄이지 말고.\n\n두 줄기로 해 줘. (가) 이번 주 주중 집회 성경 읽기 범위에서 한 장면 깊게 보기. (나) 요일 과정: 월·목 성서 인물(한 사람을 3회로), 화 연대기(창조부터 시대순), 수·토 「예수—길, 진리, 생명」 한 장씩, 금 사람들이 자주 묻는 주제, 일 주간 복습. 지난번에 어디까지 했는지 모르면 나한테 먼저 물어봐 줘.\n\n순서: 맨 첫 줄은 제목 한 줄. 바로 다음에 세 줄을 꼭 넣어 줘 — 「핵심 성구: 책 이름 장:절」, 「요점: 두 문장 이내」, 「생각해 볼 점: 질문 하나」. ① 먼저 떠올리기(지난 내용 질문 2개) ② 주중 집회 범위 깊게 보기(읽을 구절 + 찾아볼 질문 + 놓치기 쉬운 점 2가지) ③ 오늘의 과정(읽을 장 + 찾아볼 질문, 왜·어떻게로 풀고, 끝에 누가·언제·어디서·핵심 네 줄 정리) ④ 카드 3장(회중 1, 봉사 1, 양치는 방문 1) ⑤ 예수의 본 ⑥ 내 말로 설명하기(세 문장) + 적용 질문 + 기도 제목 ⑦ 퀴즈 3문제(오늘 것, 지난주 것, 더 오래된 것). 답은 맨 아래 \"답:\"으로 시작하는 한 줄에 모아 줘.\n\n카드 3장은 꼭 이 모양으로, 카드 사이에 빈 줄을 넣어 써 줘:\n🗂 상황: (회중 안에서 겪는 상황 — 집회, 형제 자매, 가족 숭배)\n이야기: (대화에서 바로 꺼낼 30초 이야기)\n성구: (책 장:절)\n\n🚪 봉사: (봉사에서 만나는 상황 — 집집 방문, 전시대, 중국 사람과의 대화, 봉사 모임 사회)\n이야기: (그 자리에서 바로 꺼낼 30초 말)\n성구: (책 장:절)\n\n💛 방문: (양치는 방문에서 만날 형제 자매 — 예: 지친 형제, 아픈 자매, 집회에 뜸해진 가족)\n격려: (성경과 파수대 등 우리 출판물로 나눌 격려 3~4문장)\n성구: (책 장:절)\n출처: (wol.jw.org 주소)\n\n나에게 맞춰 줘: 어려운 말은 쉽게 풀고, 이미 아는 내용보다 새로 알게 되는 점을 넣어 줘. 예는 사진관 말고, 공부 안에서는 회중의 일로, 카드에서는 회중·봉사·양치는 방문의 일로 들어 줘. 공부 방법은 먼저 떠올리기, 간격 두고 복습, 질문하며 읽기, 왜·어떻게로 풀기, 내 말로 설명하기를 써 줘.","study"
];
function ymd(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function askClaude(a){
  var q=a[1].replace("{w}",weekLabel());
  copyText(q);
  var today=a[2]==="note"||a[2]==="study";
  q=q.replace("{d}",md(new Date()));
  L("st_ask",JSON.stringify({k:a[2],d:today?ymd(new Date()):ymd(weekStart(wkOff)),at:Date.now()}));
  var u="https://claude.ai/new?q="+encodeURIComponent(q);
  if(window.GT&&GT.openClaude)GT.openClaude(u);else if(window.GT&&GT.openExt)GT.openExt(u);else window.open(u,"_blank");
}
function copyText(s){
  var old=function(){var t=E("textarea");t.value=s;document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(e){}t.remove()};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).catch(old);return}}catch(e){}
  old();
}

/* ---------- 화면들 ---------- */
var list=[];
function openStudy(){sheet.classList.add("on");showHome()}
function closeStudy(){sheet.classList.remove("on");try{if(window.klBack)window.klBack()}catch(e){}}
window.closeStudy=closeStudy;
window.openTodayStudy=function(){
  sheet.classList.add("on");
  if(!S.ref){showHome();return}
  api("GET","jw_scripts?select=id&kind=eq.study&meet_date=lte."+ymd(new Date())+"&order=meet_date.desc&limit=1",null,function(s,j){
    if(s===200&&j&&j[0])openScript(j[0].id,showStudy);else showStudy();
  });
};
function top(t,back){$("stTitle").textContent=t;$("stX").textContent=back?"‹":"✕";$("stX").onclick=back||closeStudy}
function showHome(){
  afterLogin=null;syncAll();
  top("연구·집회");var b=$("stBody");b.innerHTML="";
  var r0=E("div","st-row");
  var s1=E("div","st-btn y","📖 개인 연구");
  s1.onclick=function(){if(!S.ref){toast("로그인이 필요해요");return}showStudy()};
  r0.appendChild(s1);drawerBtns(showHome).forEach(function(x){r0.appendChild(x)});b.appendChild(r0);
  b.appendChild(E("div","st-sec","이번 주 집회"));
  var wk=E("div","st-wk");var p=E("div","st-btn","◀"),n=E("div","st-btn","▶"),lb=E("b",null,weekLabel());
  p.onclick=function(){wkOff--;showHome()};n.onclick=function(){wkOff++;showHome()};
  wk.appendChild(p);wk.appendChild(lb);wk.appendChild(n);b.appendChild(wk);
  var r=E("div","st-row");r.style.marginTop="8px";
  var a1=E("div","st-btn b","집회 교재 (한국어)");a1.onclick=function(){openMeet(false)};
  var a2=E("div","st-btn b","聚会资料 (中文)");a2.onclick=function(){openMeet(true)};
  var a3=E("div","st-btn","JW Library 열기");a3.onclick=function(){GT.openJW("jwlibrary:///",wolMeet(false))};
  r.appendChild(a1);r.appendChild(a2);r.appendChild(a3);b.appendChild(r);

  b.appendChild(E("div","st-sec","Claude에게 부탁"));
  var r2=E("div","st-row");
  ASK.forEach(function(a){var x=E("div","st-btn y",a[0]);x.onclick=function(){askClaude(a)};r2.appendChild(x)});
  b.appendChild(r2);

  b.appendChild(E("div","st-sec","내 원고함"));
  var box=E("div");b.appendChild(box);
  if(!S.ref){loginBox(box);return}
  var r3=E("div","st-row");r3.style.marginBottom="10px";
  var nw=E("div","st-btn y","＋ 새 원고");nw.onclick=function(){editScript(null)};
  var cp=E("div","st-btn b","📋 복사한 원고 저장");cp.onclick=saveFromClip;
  r3.appendChild(nw);r3.appendChild(cp);box.appendChild(r3);
  var lst=E("div");box.appendChild(lst);lst.appendChild(E("div","st-msg","불러오는 중…"));
  api("GET","jw_scripts?select=id,kind,title,tag,meet_date,updated_at&kind=not.in.(study,card)&order=updated_at.desc&limit=200",null,function(s,j){
    lst.innerHTML="";
    if(s===401){logout();showHome();return}
    if(s!==200||!j){lst.appendChild(E("div","st-msg err","인터넷 연결을 확인해 주세요"));return}
    j=j.filter(function(it){return it.tag!==MET&&it.tag!==ASG&&it.tag!==FLD});list=j;if(!j.length)lst.appendChild(E("div","st-msg","아직 저장한 원고가 없어요"));
    j.forEach(function(it){
      var e=E("div","st-item");e.appendChild(E("div","k",kname(it.kind)));e.appendChild(E("div","t",it.title||"(제목 없음)"));
      e.appendChild(E("div","d",it.meet_date?it.meet_date.slice(5).replace("-","/"):""));
      e.onclick=function(){openScript(it.id)};lst.appendChild(e);
    });
  });
  var lo=E("div","st-msg",S.email+"  ·  로그아웃");lo.style.marginTop="20px";lo.onclick=function(){logout();showHome()};box.appendChild(lo);
}
function loginBox(box){
  var em=E("input","st-in");em.type="email";em.placeholder="이메일";em.value=S.email;em.autocomplete="username";
  var pw=E("input","st-in");pw.type="password";pw.placeholder="비밀번호 (6자 이상)";pw.style.marginTop="8px";pw.autocomplete="current-password";
  var msg=E("div","st-msg");
  var r=E("div","st-row");r.style.marginTop="10px";
  var li=E("div","st-btn y","로그인"),su=E("div","st-btn","처음이면 가입");
  r.appendChild(li);r.appendChild(su);
  [em,pw,r,msg].forEach(function(x){box.appendChild(x)});
  li.onclick=function(){
    msg.className="st-msg";msg.textContent="로그인 중…";
    req("POST","/auth/v1/token?grant_type=password",{email:em.value.trim(),password:pw.value},false,function(s,j){
      if(s===200&&j&&j.access_token){saveTok(j);S.email=em.value.trim();L("jw_email",S.email);if(!flushPending())(afterLogin||showHome)()}
      else{msg.className="st-msg err";msg.textContent=(j&&(j.error_description||j.msg))||"로그인이 안 됐어요"}
    });
  };
  su.onclick=function(){
    msg.className="st-msg";msg.textContent="가입 중…";
    req("POST","/auth/v1/signup",{email:em.value.trim(),password:pw.value},false,function(s,j){
      if(j&&j.access_token){saveTok(j);S.email=em.value.trim();L("jw_email",S.email);(afterLogin||showHome)();return}
      if(s===200){msg.textContent="메일함에서 확인 메일의 링크를 한 번 누른 뒤, 여기서 로그인해 주세요."}
      else{msg.className="st-msg err";msg.textContent=(j&&(j.msg||j.error_description))||"가입이 안 됐어요"}
    });
  };
}
function openScript(id,back){
  back=back||showHome;
  top("원고",back);var b=$("stBody");b.innerHTML="";b.appendChild(E("div","st-msg","불러오는 중…"));
  api("GET","jw_scripts?select=*&id=eq."+id,null,function(s,j){
    if(s!==200||!j||!j[0]){b.innerHTML="";b.appendChild(E("div","st-msg err","불러오지 못했어요"));return}
    var it=j[0];b.innerHTML="";
    if(it.kind==="study")top("개인 연구",back===showHome?showStudy:back);
    else if(it.kind==="card")top("이야기 카드",back===showHome?function(){showCards(showHome)}:back);
    var h=E("div",null);h.style.fontSize="20px";h.style.fontWeight="600";h.textContent=it.title||"(제목 없음)";b.appendChild(h);
    b.appendChild(E("div","st-msg",kname(it.kind)+(it.meet_date?"  ·  "+it.meet_date:"")+"  ·  "+countInfo(it.body)));
    var r=E("div","st-row");r.style.margin="10px 0";
    var p1=E("div","st-btn y","▶ 연습"),p2=E("div","st-btn r","● 실전"),p3=E("div","st-btn","✏️ 고치기"),p4=E("div","st-btn","📋 복사");
    p1.onclick=function(){openPrompter(it,false)};p2.onclick=function(){openPrompter(it,true)};
    p3.onclick=function(){editScript(it)};p4.onclick=function(){copyText(it.body);p4.textContent="복사됨"};
    if(it.kind==="study"){
      var dn=E("div","st-btn"+(it.done?" y":""),it.done?"✓ 공부 끝":"공부 끝");
      dn.onclick=function(){var v=!it.done;api("PATCH","jw_scripts?id=eq."+it.id,{done:v},function(s2){if(s2>=200&&s2<300){it.done=v;dn.textContent=v?"✓ 공부 끝":"공부 끝";dn.className="st-btn"+(v?" y":"")}else toast("저장이 안 됐어요")})};
      [dn,p3,p4].forEach(function(x){r.appendChild(x)});
    }else if(it.kind==="card"){[p1,p3,p4].forEach(function(x){r.appendChild(x)})}
    else [p1,p2,p3,p4].forEach(function(x){r.appendChild(x)});
    b.appendChild(r);
    var t=E("div","pr-txt");t.style.cssText="padding:12px 4px 40px;line-height:1.7;font-size:17px";
    var bd=it.body||"",ans="",am=it.kind==="study"?bd.match(/\n답\s*[:：][\s\S]*$/):null;
    if(am){ans=am[0].replace(/^\n/,"");bd=bd.slice(0,am.index)}
    renderText(t,bd);b.appendChild(t);
    if(ans){
      t.style.paddingBottom="10px";
      var ab=E("div","st-btn","답 보기"),av=E("div","pr-txt");av.style.cssText="padding:10px 4px 40px;line-height:1.7;font-size:17px;display:none";
      renderText(av,ans);ab.style.display="inline-block";
      ab.onclick=function(){var on=av.style.display==="none";av.style.display=on?"block":"none";ab.textContent=on?"답 가리기":"답 보기"};
      b.appendChild(ab);b.appendChild(av);
    }
  });
}
/* ---------- 개인 연구 ---------- */
function progress(j){
  var done={};j.forEach(function(x){if(x.done&&x.meet_date)done[x.meet_date]=1});
  var t=new Date();t.setHours(0,0,0,0);var mon=new Date(t);mon.setDate(t.getDate()-((t.getDay()+6)%7));
  var wk=0;for(var i=0;i<7;i++){var d=new Date(mon);d.setDate(mon.getDate()+i);if(done[ymd(d)])wk++}
  var st=0,c=new Date(t);if(!done[ymd(c)])c.setDate(c.getDate()-1);
  while(done[ymd(c)]){st++;c.setDate(c.getDate()-1)}
  return "이번 주 "+wk+"/7  ·  연속 "+st+"일";
}
function showStudy(){
  top("개인 연구",showHome);var b=$("stBody");b.innerHTML="";
  var pg=E("div","st-prog","");b.appendChild(pg);
  var r=E("div","st-row");r.style.marginBottom="12px";
  drawerBtns(showStudy).forEach(function(x){r.appendChild(x)});b.appendChild(r);
  var ra=E("div","st-row");ra.style.marginBottom="12px";
  var c3=E("div","st-btn b","📋 붙여넣기"),c2=E("div","st-btn y","Claude에게 받기");
  c2.onclick=function(){askClaude(STUDY_ASK)};
  c3.onclick=function(){saveFromClip({k:"study",d:ymd(new Date())})};
  ra.appendChild(c3);ra.appendChild(c2);b.appendChild(ra);
  var lst=E("div");b.appendChild(lst);lst.appendChild(E("div","st-msg","불러오는 중…"));
  api("GET","jw_scripts?select=id,title,meet_date,done&kind=eq.study&order=meet_date.desc&limit=120",null,function(s,j){
    lst.innerHTML="";
    if(s===401){logout();showHome();return}
    if(s!==200||!j){lst.appendChild(E("div","st-msg err","인터넷 연결을 확인해 주세요"));return}
    pg.textContent=progress(j);
    var today=ymd(new Date());
    if(!j.length||j[0].meet_date!==today)lst.appendChild(E("div","st-msg","오늘 공부가 아직 없어요"));
    j.forEach(function(it){
      var e=E("div","st-item");e.appendChild(E("div","ok",it.done?"✓":""));
      e.appendChild(E("div","t",it.title||"(제목 없음)"));
      e.appendChild(E("div","d",it.meet_date===today?"오늘":it.meet_date?it.meet_date.slice(5).replace("-","/"):""));
      if(it.meet_date===today)e.style.borderColor="rgba(242,184,75,.5)";
      e.onclick=function(){openScript(it.id,showStudy)};lst.appendChild(e);
    });
  });
}
/* ---------- 만난 분 메모 (봉사에서 만난 분) — jw_scripts: kind=note, tag=met, 로그인한 본인만 ---------- */
var MET="met",ASG="asg",FLD="fld",afterLogin=null,metF=null;
function metData(it){var o=null;try{o=JSON.parse(it.body||"")}catch(e){}if(!o||typeof o!=="object")o={t:it.body||""};return {p:o.p||"",t:o.t||"",n:o.n||"",d:o.d||"",h:o.h||""}}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return ymd(d)}
function p2(n){return ("0"+n).slice(-2)}
/* 재방 — 날짜 · 시간 · 성함 · 어디 · 무엇을 이야기했는지 */
function metWhen(it){var d=metData(it);if(d.d)return {d:d.d,h:d.h};var c=new Date(it.created_at||it.updated_at||Date.now());return {d:ymd(c),h:p2(c.getHours())+":"+p2(c.getMinutes())}}
function openMet(){sheet.classList.add("on");showMet()}
function showMet(){
  afterLogin=null;top("재방");var b=$("stBody");b.innerHTML="";
  if(!S.ref){afterLogin=showMet;loginBox(b);return}
  var r=E("div","st-row");r.style.marginBottom="12px";
  var nw=E("div","st-btn y","＋ 새로 적기");nw.onclick=function(){editMet(null)};
  r.appendChild(nw);b.appendChild(r);
  var lst=E("div");b.appendChild(lst);lst.appendChild(E("div","st-msg","불러오는 중…"));
  api("GET","jw_scripts?select=*&kind=eq.note&tag=eq."+MET+"&order=updated_at.desc&limit=500",null,function(s,j){
    if(s===401){logout();showMet();return}
    lst.innerHTML="";
    if(s!==200||!j){lst.appendChild(E("div","st-msg err","인터넷 연결을 확인해 주세요"));return}
    j=j.filter(function(it){return it.kind==="note"&&it.tag===MET});
    j.forEach(function(it){var w=metWhen(it);it._k=w.d+" "+w.h;it._w=w});
    j.sort(function(a,c){return c._k.localeCompare(a._k)});
    if(!j.length)lst.appendChild(E("div","st-msg","아직 적은 것이 없어요"));
    j.forEach(function(it){
      var d=metData(it),e=E("div","st-met"),h=E("div","h");
      h.appendChild(E("b",null,it.title||"(이름 없음)"));
      h.appendChild(E("span","due",it._w.d.slice(5).replace("-","/")+(it._w.h?" "+it._w.h:"")));e.appendChild(h);
      if(d.p)e.appendChild(E("div","w",d.p));
      if(d.t)e.appendChild(E("div","t",d.t));
      if(d.n)e.appendChild(E("div","n","다음에: "+d.n));
      e.onclick=function(){editMet(it)};lst.appendChild(e);
    });
  });
}
function editMet(it){
  top(it?"고치기":"새로 적기",showMet);var b=$("stBody");b.innerHTML="";var d=it?metData(it):{p:"",t:"",n:"",d:"",h:""};
  var w=it?metWhen(it):(function(){var c=new Date();return {d:ymd(c),h:p2(c.getHours())+":"+p2(c.getMinutes())}})();
  function fld(lb,el,box){(box||b).appendChild(E("div","st-lb",lb));(box||b).appendChild(el);return el}
  var rw=E("div");rw.style.cssText="display:flex;gap:10px";
  var c1=E("div"),c2=E("div");c1.style.cssText="flex:1.25;min-width:0";c2.style.cssText="flex:1;min-width:0";rw.appendChild(c1);rw.appendChild(c2);b.appendChild(rw);
  var dt=fld("날짜",E("input","st-in"),c1);dt.type="date";dt.value=w.d;
  var tm=fld("시간",E("input","st-in"),c2);tm.type="time";tm.value=w.h;
  var who=fld("성함",E("input","st-in"));who.value=it?(it.title==="(이름 없음)"?"":(it.title||"")):"";
  var pl=fld("어디",E("input","st-in"));pl.value=d.p;
  var tk=fld("무엇을 이야기했는지",E("textarea","st-in"));tk.style.minHeight="150px";tk.style.lineHeight="1.6";tk.value=d.t;
  var msg=E("div","st-msg"),r2=E("div","st-row");r2.style.marginTop="18px";
  var sv=E("div","st-btn y","저장");r2.appendChild(sv);
  if(it){var dl=E("div","st-btn r","삭제");r2.appendChild(dl);
    dl.onclick=function(){if(!confirm("이 글을 지울까요? 되돌릴 수 없어요."))return;
      api("DELETE","jw_scripts?id=eq."+it.id,null,function(s){if(s>=200&&s<300)showMet();else{msg.className="st-msg err";msg.textContent="지우지 못했어요"}})}}
  b.appendChild(r2);b.appendChild(msg);
  sv.onclick=function(){
    var p=pl.value.trim(),n2=who.value.trim(),t=tk.value.trim();
    if(!p&&!n2&&!t){msg.className="st-msg err";msg.textContent="적은 내용이 없어요";return}
    var body={title:n2||"(이름 없음)",kind:"note",tag:MET,meet_date:null,body:JSON.stringify({p:p,t:t,n:d.n,d:dt.value||w.d,h:tm.value||""}),updated_at:new Date().toISOString()};
    msg.className="st-msg";msg.textContent="저장 중…";
    var cb=function(s,j){if(s>=200&&s<300){showMet()}else{msg.className="st-msg err";msg.textContent=s===0?"인터넷 연결을 확인해 주세요 (글은 그대로 있어요)":"저장이 안 됐어요"}};
    if(it)api("PATCH","jw_scripts?id=eq."+it.id,body,cb);else api("POST","jw_scripts",body,cb);
  };
}
/* ---------- 임명 (집회 임명: 시영·주연) — jw_scripts: kind=note, tag=asg; 넣는 건 Claude가 jwAsgSave로 ---------- */
var asgF="all",asgPast=false,DOW=["일","월","화","수","목","금","토"];
function asgData(it){var o=null;try{o=JSON.parse(it.body||"")}catch(e){}if(!o||typeof o!=="object")o={};return {w:o.w||"",m:o.m||"",s:o.s||""}}
function asgDate(d){var p=d.split("-"),x=new Date(+p[0],+p[1]-1,+p[2]);return (+p[1])+"월 "+(+p[2])+"일 "+DOW[x.getDay()]+"요일"}
function openAsg(){sheet.classList.add("on");asgPast=false;showAsg()}
function showAsg(){
  afterLogin=null;top("임명");var b=$("stBody");b.innerHTML="";
  if(!S.ref){afterLogin=showAsg;loginBox(b);return}
  var r=E("div","st-row");r.style.marginBottom="12px";
  var nw=E("div","st-btn y","＋ 새 임명");nw.onclick=function(){editAsg(null)};r.appendChild(nw);
  var fs=[["all","전체"],["시영","시영"],["주연","주연"]].map(function(f){var x=E("div","st-btn",f[1]);x.onclick=function(){asgF=f[0];draw()};r.appendChild(x);return x});
  b.appendChild(r);
  var lst=E("div");b.appendChild(lst);lst.appendChild(E("div","st-msg","불러오는 중…"));
  var rows=[];
  function draw(){
    fs.forEach(function(x,i){x.className="st-btn"+(["all","시영","주연"][i]===asgF?" b":"")});
    lst.innerHTML="";var today=ymd(new Date()),wk=addDays(6);
    var v=rows.filter(function(it){return asgF==="all"||asgData(it).w===asgF});
    var up=v.filter(function(it){return it.meet_date>=today}),past=v.filter(function(it){return it.meet_date<today}).reverse();
    if(!up.length)lst.appendChild(E("div","st-msg","앞으로 잡힌 임명이 없어요"));
    function group(list){
      var by={},ks=[];list.forEach(function(it){if(!by[it.meet_date]){by[it.meet_date]=[];ks.push(it.meet_date)}by[it.meet_date].push(it)});
      ks.forEach(function(d){
        var c=E("div","st-asg"),h=E("div","h"),l=E("div");
        l.appendChild(E("b",null,asgDate(d)));var m=asgData(by[d][0]).m;if(m)l.appendChild(E("div","m",m));h.appendChild(l);
        if(d>=today&&d<=wk)h.appendChild(E("span","wk",d===today?"오늘":"이번 주"));c.appendChild(h);
        by[d].forEach(function(it){
          var a=asgData(it),rw=E("div","r"),j=E("div","j1",it.title||"");
          rw.appendChild(E("span","w"+(a.w==="주연"?" j":""),a.w||"?"));if(a.s)j.appendChild(E("div","j2",a.s));rw.appendChild(j);
          rw.onclick=function(){editAsg(it)};
          c.appendChild(rw);
        });
        lst.appendChild(c);
      });
    }
    group(up);
    if(past.length){var t=E("div","st-msg",asgPast?"지난 임명 접기":"지난 임명 보기");t.style.padding="6px 2px";t.onclick=function(){asgPast=!asgPast;draw()};lst.appendChild(t);if(asgPast)group(past)}
  }
  api("GET","jw_scripts?select=*&kind=eq.note&tag=eq."+ASG+"&order=meet_date.asc&limit=500",null,function(s,j){
    if(s===401){logout();showAsg();return}
    if(s!==200||!j){lst.innerHTML="";lst.appendChild(E("div","st-msg err","인터넷 연결을 확인해 주세요"));return}
    rows=j.filter(function(it){return it.kind==="note"&&it.tag===ASG&&it.meet_date});
    rows.sort(function(a,c){return a.meet_date.localeCompare(c.meet_date)||(a.created_at||"").localeCompare(c.created_at||"")});
    draw();
  });
}
function editAsg(it){
  top(it?"임명 고치기":"새 임명",showAsg);var b=$("stBody");b.innerHTML="";var a=it?asgData(it):{w:asgF==="주연"?"주연":"시영",m:"",s:""};
  function fld(lb,el){b.appendChild(E("div","st-lb",lb));b.appendChild(el);return el}
  function pick(lb,opts,cur,on){b.appendChild(E("div","st-lb",lb));var rw=E("div","st-row"),bs=opts.map(function(o){var x=E("div","st-btn",o);x.onclick=function(){cur=o;mk();on&&on(o)};rw.appendChild(x);return x});
    function mk(){bs.forEach(function(x,i){x.className="st-btn"+(opts[i]===cur?" y":"")})}mk();b.appendChild(rw);return {get:function(){return cur},set:function(v){cur=v;mk()}}}
  function mOf(d){var p=d.split("-"),g=new Date(+p[0],+p[1]-1,+p[2]).getDay();return g===0||g===6?"주말 집회":"주중 집회"}
  var dt=fld("날짜",E("input","st-in"));dt.type="date";dt.value=it?it.meet_date:ymd(new Date());
  var who=pick("누구",["시영","주연"],a.w||"시영");
  var touched=!!(it&&a.m),mk=pick("집회",["주중 집회","주말 집회"],a.m||mOf(dt.value),function(){touched=true});
  dt.onchange=function(){if(!touched&&dt.value)mk.set(mOf(dt.value))};
  var job=fld("맡은 일",E("input","st-in"));job.value=it?(it.title||""):"";
  var sub=fld("보조",E("input","st-in"));sub.value=(a.s||"").replace(/^보조:\s*/,"");
  var msg=E("div","st-msg"),r2=E("div","st-row");r2.style.marginTop="18px";
  var sv=E("div","st-btn y","저장");r2.appendChild(sv);
  if(it){var dl=E("div","st-btn r","삭제");r2.appendChild(dl);
    dl.onclick=function(){if(!confirm("이 임명을 지울까요? 되돌릴 수 없어요."))return;
      api("DELETE","jw_scripts?id=eq."+it.id,null,function(s){if(s>=200&&s<300)showAsg();else{msg.className="st-msg err";msg.textContent="지우지 못했어요"}})}}
  b.appendChild(r2);b.appendChild(msg);
  sv.onclick=function(){
    var t=job.value.trim(),sb=sub.value.trim();
    if(!dt.value||!t){msg.className="st-msg err";msg.textContent="날짜와 맡은 일을 적어 주세요";return}
    var body={title:t,kind:"note",tag:ASG,meet_date:dt.value,body:JSON.stringify({w:who.get(),m:mk.get(),s:sb?"보조: "+sb:""}),updated_at:new Date().toISOString()};
    msg.className="st-msg";msg.textContent="저장 중…";
    var cb=function(s){if(s>=200&&s<300){asgF="all";showAsg()}else{msg.className="st-msg err";msg.textContent=s===0?"인터넷 연결을 확인해 주세요 (글은 그대로 있어요)":"저장이 안 됐어요"}};
    if(it)api("PATCH","jw_scripts?id=eq."+it.id,body,cb);else api("POST","jw_scripts",body,cb);
  };
}
/* Claude가 임명을 넣을 때: jwAsgSave([{d:"2026-12-23",w:"시영",m:"주중 집회",t:"성경 낭독",s:"보조: …"}],cb) — 같은 날·사람·과제는 건너뜀 */
window.jwAsgSave=function(list,cb){
  api("GET","jw_scripts?select=*&kind=eq.note&tag=eq."+ASG+"&limit=1000",null,function(s,j){
    if(s!==200||!j||j.__off){cb&&cb({ok:false,status:s});return}
    var have={};j.forEach(function(it){if(it.tag===ASG)have[it.meet_date+"|"+asgData(it).w+"|"+it.title]=1});
    var now=new Date().toISOString(),add=list.filter(function(x){return x&&x.d&&x.t&&!have[x.d+"|"+(x.w||"")+"|"+x.t]}).map(function(x){
      return {title:x.t,kind:"note",tag:ASG,meet_date:x.d,body:JSON.stringify({w:x.w||"",m:x.m||"",s:x.s||""}),updated_at:now}});
    if(!add.length){cb&&cb({ok:true,added:0,skipped:list.length});return}
    api("POST","jw_scripts",add,function(s2,j2){cb&&cb({ok:s2>=200&&s2<300,status:s2,added:(j2&&j2.length)||0,skipped:list.length-add.length})});
  });
};
/* ---------- 필드 (봉사 나가기 전 요약) — jw_scripts: kind=note, tag=fld; 날짜 있는 줄=그날 내용, 날짜 없는 줄=줌 기본 링크 ---------- */
function fldData(it){var o=null;try{o=JSON.parse(it.body||"")}catch(e){}if(!o||typeof o!=="object")o={};return {t:o.t||"",l:o.l||"",p:o.p||"",a:o.a||"",z:o.z||""}}
function fldGo(u){u=(u||"").trim();if(!/^https?:\/\//i.test(u)){toast("링크를 확인해 주세요");return}if(window.GT&&GT.openExt)GT.openExt(u);else if(window.GT&&GT.open)GT.open(u);else window.open(u,"_blank")}
function fldLoad(cb){
  api("GET","jw_scripts?select=*&kind=eq.note&tag=eq."+FLD+"&order=meet_date.asc&limit=300",null,function(s,j){
    if(s===401){cb(401);return}
    if(s!==200||!j){cb(s||0);return}
    j=j.filter(function(it){return it.kind==="note"&&it.tag===FLD});
    cb(200,j.filter(function(it){return it.meet_date}).sort(function(a,c){return a.meet_date.localeCompare(c.meet_date)}),j.filter(function(it){return !it.meet_date})[0]||null);
  });
}
function openFld(){sheet.classList.add("on");showFld()}
function showFld(){
  afterLogin=null;top("필드");var b=$("stBody");b.innerHTML="";
  if(!S.ref){afterLogin=showFld;loginBox(b);return}
  b.appendChild(E("div","st-msg","불러오는 중…"));
  fldLoad(function(s,days,zrow){
    if(s===401){logout();showFld();return}
    b.innerHTML="";
    if(s!==200){b.appendChild(E("div","st-msg err","인터넷 연결을 확인해 주세요"));return}
    var today=ymd(new Date()),it=days.filter(function(x){return x.meet_date===today})[0]||null;
    var nx=it?null:days.filter(function(x){return x.meet_date>today})[0]||null,d=it?fldData(it):null;
    var zoom=(d&&d.z)||(zrow?fldData(zrow).z:"");
    var c=E("div","st-fld"),h=E("div","h");h.appendChild(E("b",null,asgDate(today)));h.appendChild(E("span","wk","오늘"));
    var ed=E("span","ed","고치기");ed.onclick=function(){editFld(it,today,zrow)};h.appendChild(ed);c.appendChild(h);
    function row(k,v,sub){var r=E("div","r");r.appendChild(E("div","k",k));var x=E("div","v",v||"–");if(sub)x.appendChild(E("div","s",sub));r.appendChild(x);c.appendChild(r)}
    if(d){row("시간",d.t,d.l?"인도자 "+d.l:"");row("짝",d.p);row("구역",d.a)}
    else c.appendChild(E("div","st-msg","오늘 내용은 아직 없어요"));
    b.appendChild(c);
    var z=E("div","st-big z",zoom?"줌 참여":"줌 링크 넣기");z.onclick=function(){if(zoom)fldGo(zoom);else editFld(it,today,zrow)};b.appendChild(z);
    var f=E("div","st-big f","Field Map 열기");f.onclick=function(){fldGo("https://chinese-territory-app.vercel.app/")};b.appendChild(f);
    if(nx){var n=fldData(nx),m=E("div","st-msg","다음: "+asgDate(nx.meet_date)+(n.t?" · "+n.t:"")+(n.p?" · "+n.p:"")+(n.a?" · "+n.a:""));m.style.cssText="margin-top:16px;line-height:1.5";m.onclick=function(){editFld(nx,nx.meet_date,zrow)};b.appendChild(m)}
  });
}
function editFld(it,date,zrow){
  top("필드 고치기",showFld);var b=$("stBody");b.innerHTML="";
  var zdef=zrow?fldData(zrow).z:"",all=null;
  function fld(lb,id){b.appendChild(E("div","st-lb",lb));var el=E("input","st-in");el.id=id;el.setAttribute("aria-label",lb);b.appendChild(el);return el}
  var dt=fld("날짜","fldDate");dt.type="date";dt.value=date;
  var tm=fld("시간","fldTime"),ld=fld("인도자","fldLeader"),pt=fld("짝","fldPartner"),ar=fld("구역","fldArea"),zm=fld("줌 링크","fldZoom");zm.inputMode="url";
  b.appendChild(E("div","st-lb","이 줌 링크는"));
  var only=false,zr=E("div","st-row"),zb=["계속 쓰기","이 날만"].map(function(o,i){var x=E("div","st-btn",o);x.onclick=function(){only=!!i;mk()};zr.appendChild(x);return x});
  function mk(){zb.forEach(function(x,i){x.className="st-btn"+((i===1)===only?" y":"")})}b.appendChild(zr);
  function fill(row){it=row||null;var a=row?fldData(row):{t:"",l:"",p:"",a:"",z:""};tm.value=a.t;ld.value=a.l;pt.value=a.p;ar.value=a.a;zm.value=a.z||zdef;only=!!a.z;mk()}
  fill(it);
  dt.onchange=function(){if(!dt.value)return;var go=function(){var r=all.filter(function(x){return x.meet_date===dt.value})[0]||null;if(r)fill(r);else{it=null;zm.value=zdef;only=false;mk()}};
    if(all)go();else fldLoad(function(s,days){if(s===200){all=days;go()}})};
  var msg=E("div","st-msg"),r2=E("div","st-row");r2.style.marginTop="18px";
  var sv=E("div","st-btn y","저장");sv.id="fldSave";r2.appendChild(sv);
  var dl=E("div","st-btn r","삭제");r2.appendChild(dl);
  dl.onclick=function(){if(!it){showFld();return}if(!confirm("이 날 내용을 지울까요? 되돌릴 수 없어요."))return;
    api("DELETE","jw_scripts?id=eq."+it.id,null,function(s){if(s>=200&&s<300)showFld();else{msg.className="st-msg err";msg.textContent="지우지 못했어요"}})};
  b.appendChild(r2);b.appendChild(msg);
  sv.onclick=function(){
    var z=zm.value.trim(),now=new Date().toISOString();
    if(!dt.value){msg.className="st-msg err";msg.textContent="날짜를 골라 주세요";return}
    if(z&&!/^https?:\/\//i.test(z)){msg.className="st-msg err";msg.textContent="줌 링크는 https:// 로 시작해야 해요";return}
    var body={title:"필드",kind:"note",tag:FLD,meet_date:dt.value,body:JSON.stringify({t:tm.value.trim(),l:ld.value.trim(),p:pt.value.trim(),a:ar.value.trim(),z:only&&z!==zdef?z:""}),updated_at:now};
    msg.className="st-msg";msg.textContent="저장 중…";
    var bad=function(s){msg.className="st-msg err";msg.textContent=s===0?"인터넷 연결을 확인해 주세요 (글은 그대로 있어요)":"저장이 안 됐어요"};
    var day=function(){var cb=function(s){if(s>=200&&s<300)showFld();else bad(s)};
      if(it)api("PATCH","jw_scripts?id=eq."+it.id,body,cb);
      else fldLoad(function(s,days){var ex=s===200?days.filter(function(x){return x.meet_date===dt.value})[0]:null;
        if(s!==200)bad(s===401?401:0);else if(ex)api("PATCH","jw_scripts?id=eq."+ex.id,body,cb);else api("POST","jw_scripts",body,cb)})};
    if(!only&&z!==zdef){var zb2={title:"줌 기본 링크",kind:"note",tag:FLD,meet_date:null,body:JSON.stringify({z:z}),updated_at:now};
      var zc=function(s){if(s>=200&&s<300)day();else bad(s)};
      if(zrow)api("PATCH","jw_scripts?id=eq."+zrow.id,zb2,zc);else api("POST","jw_scripts",zb2,zc);
    }else day();
  };
}
/* 옛 첫 화면(파이어 태블릿 GT 홈): 「사람별」 제목 줄 오른쪽에 버튼 (필드 · 임명 · 재방) — KL 새 화면에는 그림 버튼이 있어 안 붙음 */
function addMetEntry(){
  var h=$("hPeople");if(!h||$("metEntry"))return;
  h.style.display="flex";h.style.alignItems="center";
  var box=E("span");box.id="metEntry";box.style.cssText="margin-left:auto;display:flex;gap:6px;letter-spacing:0";
  [["필드",openFld],["임명",openAsg],["재방",openMet]].forEach(function(p){
    var x=E("span",null,p[0]);
    x.style.cssText="font-size:14px;padding:7px 12px;border-radius:18px;background:rgba(242,184,75,.14);border:1px solid rgba(242,184,75,.35);color:#F2B84B;cursor:pointer;white-space:nowrap";
    x.onclick=function(ev){ev.stopPropagation();p[1]()};box.appendChild(x);
  });
  h.appendChild(box);
}
(function(){var rs=window.renderSvc;if(typeof rs==="function")window.renderSvc=function(){var v=rs.apply(this,arguments);addMetEntry();return v}})();
addMetEntry();
/* KL 서재 「오늘 읽을 것」 카드 — 오늘 개인 연구의 요점과 그 안의 이야기 카드 */
function klLine(t,re){var m=re.exec(t);return m?m[1].trim():""}
function klSum(it){
  var t=it.body||"",today=ymd(new Date()),lab="핵심 성구";
  var ref=klLine(t,/^[ \t>*#-]*핵심\s*성구\s*[:：·]\s*(.+)$/m),pt=klLine(t,/^[ \t>*#-]*(?:오늘의\s*)?요점\s*[:：·]\s*(.+)$/m),q=klLine(t,/^[ \t>*#-]*생각해\s*볼\s*점\s*[:：·]\s*(.+)$/m);
  if(!ref){var rd=klLine(t,/^[ \t>*#-]*읽을\s*구절\s*[:：·]\s*([^(（\n]+)/m);if(rd){ref=rd;lab="읽을 구절"}}
  if(!ref){var m=/[가-힣]{2,}(?: [가-힣]{1,3}서)? \d{1,3}:\d{1,3}(?:[-–]\d{1,3})?/.exec(t);if(m)ref=m[0]}
  if(!q)q=klLine(t,/^[ \t>*#-]*찾아볼\s*질문\s*[:：·]\s*(.+)$/m);
  if(!pt){var ls=t.split(/\n+/);for(var i=0;i<ls.length;i++){var x=ls[i].replace(/^[\s>*#\-·•]+/,"").trim();
    if(x.length>=40&&x!==it.title&&!/^([①-⑳]|🗂|🚪|💛|📌|Q\d|\d+[.)]|먼저 떠올리기|읽을 구절|찾아볼 질문|답을 보지|퀴즈|출처|http)/.test(x)&&!/[?？]$/.test(x)&&!/분\)$/.test(x)){pt=x;break}}}
  if(pt.length>150)pt=pt.slice(0,148)+"…";
  return {k:"s"+it.id,tag:it.meet_date===today?"오늘 개인 연구":"개인 연구 · "+(it.meet_date||"").slice(5).replace("-","/"),col:"#6C8CFF",t:it.title||"(제목 없음)",r:ref?lab+" · "+ref:"",b:pt,q:q?"생각해 볼 점 · "+q:"",id:it.id};
}
var KLTAG={"봉사":["봉사 카드","#8FE3A9"],"양치":["양치는 방문","#FFD27A"]};
function klCard(c){var g=KLTAG[c.tag]||["이야기 카드","#FF8AE2"],b=(c.body||"").replace(/^📌\s*/,"");return {k:"c"+c.id,tag:g[0],col:g[1],t:c.title||"",r:"",b:b.length>220?b.slice(0,218)+"…":b,q:"",id:c.id}}
window.klToday=function(cb){
  if(!S.ref){cb([],"login");return}
  api("GET","jw_scripts?select=*&kind=eq.study&meet_date=lte."+ymd(new Date())+"&order=meet_date.desc&limit=1",null,function(s,j){
    if(s===401){cb([],"login");return}
    if(s!==200||!j){cb([],"off");return}
    var it=j[0];if(!it){cb([],"none");return}
    var out=[klSum(it)];
    try{extractCards(it.body||"").slice(0,4).forEach(function(c,i){out.push({k:"c"+it.id+"_"+i,tag:"이야기 카드",col:"#FF8AE2",t:c.title,r:"",b:c.body.length>220?c.body.slice(0,218)+"…":c.body,q:"",id:it.id})})}catch(e){}
    if(!it.meet_date){cb(out,"");return}
    api("GET","jw_scripts?select=*&kind=eq.card&meet_date=eq."+it.meet_date+"&order=created_at.desc&limit=8",null,function(s2,c){
      if(s2===200&&c)c.filter(function(x){return x.kind==="card"&&x.meet_date===it.meet_date}).slice(0,6).forEach(function(x){out.push(klCard(x))});
      cb(out,"");
    });
  });
};
/* KL 서재 액자 아래 쪽지: 앞으로 잡힌 임명 (시영·주연) */
window.klAsg=function(cb){
  if(!S.ref){cb([]);return}
  api("GET","jw_scripts?select=*&kind=eq.note&tag=eq."+ASG+"&meet_date=gte."+ymd(new Date())+"&order=meet_date.asc&limit=40",null,function(s,j){
    if(s!==200||!j){cb(null);return}
    var today=ymd(new Date());
    cb(j.filter(function(it){return it.kind==="note"&&it.tag===ASG&&it.meet_date&&it.meet_date>=today})
      .sort(function(a,c){return a.meet_date.localeCompare(c.meet_date)||(a.created_at||"").localeCompare(c.created_at||"")})
      .map(function(it){var a=asgData(it);return {d:it.meet_date,w:a.w||"",m:a.m||"",t:it.title||"",s:a.s||""}}));
  });
};
window.klAsgOpen=function(){
  try{document.getElementById("room").classList.add("off")}catch(e){}
  window._kl=1;openAsg();
};
window.klOpen=function(id){
  try{document.getElementById("room").classList.add("off")}catch(e){}
  window._kl=1;sheet.classList.add("on");openScript(id,closeStudy);
};
/* ---------- 창문 글 (KL 서재 · 두 사람 대화) ---------- */
var KR=null,klNt=0;
function klMe(){try{var p=S.tok.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");while(p.length%4)p+="=";return JSON.parse(atob(p)).sub||""}catch(e){return ""}}
function klNotify(){
  if(!KR||Date.now()-klNt<20000)return;var me=klMe();
  KR.forEach(function(r){
    if(r.member===me||!r.topic)return;klNt=Date.now();
    try{var x=new XMLHttpRequest();x.open("POST","https://ntfy.sh/");x.send(JSON.stringify({topic:r.topic,title:"KL",message:"창문에 새 글이 있어요",click:r.click||undefined}))}catch(e){}
  });
}
window.klChat={
  on:function(){if(!S.ref)KR=null;return !!S.ref},
  me:klMe,
  room:function(cb){
    if(KR){cb(KR);return}
    api("GET","kl_room?select=member,name,topic,click",null,function(s,j){
      if(s===200&&Array.isArray(j)){if(j.length)KR=j;cb(j)}else cb(null);
    });
  },
  list:function(cb){api("GET","kl_chat?select=id,created_at,sender,body,read_at&order=id.desc&limit=60",null,function(s,j){cb(s,s===200&&Array.isArray(j)?j.reverse():null)})},
  send:function(t,cb){api("POST","kl_chat",{body:t},function(s,j){var ok=s>=200&&s<300;cb(ok);if(ok)klNotify()})},
  read:function(){var me=klMe();if(!me)return;api("PATCH","kl_chat?sender=neq."+me+"&read_at=is.null",{read_at:new Date().toISOString()},function(){})}
};
window.openMet=openMet;window.openAsg=openAsg;window.openFld=openFld;window.openStudy=openStudy;
var DRAWERS={meet:["🗂 이야기 서랍","회중"],svc:["🚪 봉사 서랍","봉사"],shep:["💛 양치는 방문","양치"]};
function cardCat(it){var t=it.tag||"";return t==="봉사"?"svc":t==="양치"?"shep":"meet"}
function drawerBtns(back){return ["meet","svc","shep"].map(function(c){var x=E("div","st-btn",DRAWERS[c][0]);x.onclick=function(){if(!S.ref){toast("로그인이 필요해요");return}showCards(back,c)};return x})}
function showCards(back,cat){
  cat=cat||"meet";
  top(DRAWERS[cat][0].slice(2).trim(),back||showHome);var b=$("stBody");b.innerHTML="";
  var q=E("input","st-in");q.placeholder="🔍";q.style.marginBottom="10px";b.appendChild(q);
  var lst=E("div");b.appendChild(lst);lst.appendChild(E("div","st-msg","불러오는 중…"));
  var all=[];
  function draw(){
    lst.innerHTML="";var k=q.value.trim();
    var v=all.filter(function(x){return cardCat(x)===cat&&(!k||(x.title+" "+x.body).indexOf(k)>=0)});
    if(!v.length)lst.appendChild(E("div","st-msg",all.length?"찾는 카드가 없어요":"아직 카드가 없어요"));
    v.forEach(function(it){
      var e=E("div","st-item");e.appendChild(E("div","t",it.title||"(제목 없음)"));
      e.appendChild(E("div","d",it.meet_date?it.meet_date.slice(5).replace("-","/"):""));
      e.onclick=function(){openScript(it.id,function(){showCards(back,cat)})};lst.appendChild(e);
    });
  }
  q.oninput=draw;
  api("GET","jw_scripts?select=id,title,body,tag,meet_date&kind=eq.card&order=created_at.desc&limit=500",null,function(s,j){
    if(s===401){logout();showHome();return}
    if(s!==200||!j){lst.innerHTML="";lst.appendChild(E("div","st-msg err","인터넷 연결을 확인해 주세요"));return}
    all=j;draw();
  });
}
/* 공부 글에서 이야기 카드 꺼내기 */
function extractCards(t){
  var out=[],re=/(🗂|🚪|💛)\s*(?:상황|봉사|방문)\s*[:：]\s*([^\n]+)\n([\s\S]*?)(?=\n\s*\n|\n\s*(?:🗂|🚪|💛)|$)/g,m;
  var TAG={"🗂":"회중","🚪":"봉사","💛":"양치"};
  while((m=re.exec(t))){var ti=m[2].trim(),bd=m[3].trim();if(ti&&bd)out.push({title:ti.slice(0,120),body:bd,tag:TAG[m[1]]})}
  return out;
}
function countInfo(s){s=s||"";var zh=(s.match(/[一-鿿]/g)||[]).length,ko=(s.match(/[가-힣]/g)||[]).length;return zh?"한자 "+zh+"자":"한글 "+ko+"자"}
function editScript(it){
  top(it?"원고 고치기":"새 원고",it?function(){openScript(it.id)}:showHome);
  var b=$("stBody");b.innerHTML="";
  var ti=E("input","st-in");ti.placeholder="제목";ti.value=it?it.title:"";
  var r=E("div","st-row");r.style.margin="8px 0";
  var ks=E("select","st-in");ks.style.flex="1";KINDS.forEach(function(k){var o=E("option",null,k[1]);o.value=k[0];ks.appendChild(o)});ks.value=it?it.kind:"comment";
  var dt=E("input","st-in");dt.type="date";dt.style.flex="1";
  var ws=weekStart(wkOff);dt.value=it&&it.meet_date?it.meet_date:ws.getFullYear()+"-"+("0"+(ws.getMonth()+1)).slice(-2)+"-"+("0"+ws.getDate()).slice(-2);
  r.appendChild(ks);r.appendChild(dt);
  var ta=E("textarea","st-in st-ta");ta.value=it?it.body:"";
  var msg=E("div","st-msg");
  var r2=E("div","st-row");r2.style.marginTop="10px";
  var sv=E("div","st-btn y","저장");r2.appendChild(sv);
  if(it){var dl=E("div","st-btn r","삭제");r2.appendChild(dl);
    dl.onclick=function(){if(!confirm("이 원고를 지울까요? 되돌릴 수 없어요."))return;
      api("DELETE","jw_scripts?id=eq."+it.id,null,function(s){if(s>=200&&s<300)showHome();else{msg.className="st-msg err";msg.textContent="지우지 못했어요"}})}}
  [ti,r,ta,r2,msg].forEach(function(x){b.appendChild(x)});
  sv.onclick=function(){
    var body={title:ti.value.trim()||firstLine(ta.value),kind:ks.value,meet_date:dt.value||null,body:ta.value,updated_at:new Date().toISOString()};
    msg.className="st-msg";msg.textContent="저장 중…";
    var cb=function(s,j){if(s>=200&&s<300&&j&&j[0])openScript(j[0].id);else{msg.className="st-msg err";msg.textContent=s===0?"인터넷 연결을 확인해 주세요 (글은 그대로 있어요)":"저장이 안 됐어요"}};
    if(it)api("PATCH","jw_scripts?id=eq."+it.id,body,cb);else api("POST","jw_scripts",body,cb);
  };
}
function firstLine(s){return (s||"").split("\n").map(function(x){return x.trim()}).filter(Boolean)[0]||"원고"}

/* ---------- Claude 답변 → 원고함 (공유·복사) ---------- */
function cleanText(t){
  return String(t||"").replace(/\r\n?/g,"\n").replace(/^#{1,6}\s*/gm,"").replace(/\*\*(.+?)\*\*/g,"$1").replace(/^>\s?/gm,"").replace(/\n{3,}/g,"\n\n").trim();
}
function saveIncoming(raw,force){
  var t=cleanText(raw);if(t.length<2)return;
  if(!S.ref){L("st_pending",t);openStudy();toast("로그인하면 바로 저장돼요");return}
  var sig=t.length+":"+t.slice(0,40),last=L("st_lastsig"),lastAt=+L("st_lastat")||0;
  if(last===sig&&Date.now()-lastAt<120000){toast("이미 저장했어요");return}
  var a=null;try{a=JSON.parse(L("st_ask")||"null")}catch(e){}
  if(force)a={k:force.k,d:force.d,at:Date.now()};
  var fresh=a&&Date.now()-a.at<3*864e5;
  var body={title:firstLine(t).slice(0,60),kind:fresh?a.k:"note",meet_date:fresh?a.d:ymd(new Date()),body:t,updated_at:new Date().toISOString()};
  openStudy();toast("저장 중…");
  api("POST","jw_scripts",body,function(s,j){
    if(s>=200&&s<300&&j&&j[0]){
      L("st_lastsig",sig);L("st_lastat",String(Date.now()));
      if(body.kind==="study"){
        var cs=extractCards(t).map(function(c){return {kind:"card",title:c.title,tag:c.tag,body:c.body,meet_date:body.meet_date,updated_at:body.updated_at}});
        if(cs.length)api("POST","jw_scripts",cs,function(){});
        toast("개인 연구에 저장했어요"+(cs.length?" · 카드 "+cs.length+"장":""));openScript(j[0].id,showStudy);
      }else{toast("원고함에 저장했어요");openScript(j[0].id)}
    }
    else if(s===401){L("st_pending",t);logout();showHome();toast("다시 로그인해 주세요")}
    else toast(s===0?"인터넷 연결을 확인해 주세요":"저장이 안 됐어요");
  });
}
function flushPending(){var p=L("st_pending");if(!p)return false;L("st_pending",null);saveIncoming(p);return true}
function saveFromClip(force){
  if(force&&force.type)force=null;
  var got=function(t){t=t||"";if(cleanText(t).length<20){toast("복사한 글이 없어요. Claude 답을 먼저 복사해 주세요");return}saveIncoming(t,force)};
  if(window.GT&&GT.getClip){got(GT.getClip());return}
  if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(got,function(){toast("붙여넣기를 허용해 주세요")});return}
  toast("복사한 원고가 없어요");
}
window.studyIncoming=saveIncoming;
/* 앱을 열 때와 다시 돌아올 때 원고를 미리 받아 둠 */
setTimeout(function(){syncAll(true)},1500);
document.addEventListener("visibilitychange",function(){if(!document.hidden)setTimeout(function(){syncAll()},1500)});

/* ---------- 성구 찾기 (원고 안 → JW Library) ---------- */
var BOOKS=[
 [1,"创世记|创","창세기|창세"],[2,"出埃及记|出","탈출기|탈출"],[3,"利未记|利","레위기|레위"],[4,"民数记|民","민수기|민수"],[5,"申命记|申","신명기|신명"],
 [6,"约书亚记|书","여호수아"],[7,"士师记|士","재판관기|재판관"],[8,"路得记|得","룻기"],[9,"撒母耳记上|撒上","사무엘상|사무엘 첫째"],[10,"撒母耳记下|撒下","사무엘하|사무엘 둘째"],
 [11,"列王纪上|王上","열왕기상|열왕기 첫째"],[12,"列王纪下|王下","열왕기하|열왕기 둘째"],[13,"历代志上|代上","역대기상|역대기 첫째"],[14,"历代志下|代下","역대기하|역대기 둘째"],
 [15,"以斯拉记|拉","에스라"],[16,"尼希米记|尼","느헤미야"],[17,"以斯帖记|斯","에스더"],[18,"约伯记|伯","욥기|욥"],[19,"诗篇|诗","시편|시"],[20,"箴言|箴","잠언|잠"],
 [21,"传道书|传","전도서|전도"],[22,"雅歌|歌","솔로몬의 노래|아가"],[23,"以赛亚书|赛","이사야"],[24,"耶利米书|耶","예레미야"],[25,"耶利米哀歌|哀","애가"],
 [26,"以西结书|结","에스겔"],[27,"但以理书|但","다니엘"],[28,"何西阿书|何","호세아"],[29,"约珥书|珥","요엘"],[30,"阿摩司书|摩","아모스"],[31,"俄巴底亚书|俄","오바댜"],
 [32,"约拿书|拿","요나"],[33,"弥迦书|弥","미가"],[34,"那鸿书|鸿","나훔"],[35,"哈巴谷书|哈","하박국"],[36,"西番雅书|番","스바냐"],[37,"哈该书|该","학개"],
 [38,"撒迦利亚书|亚","스가랴"],[39,"玛拉基书|玛","말라기"],
 [40,"马太福音|太","마태복음|마태"],[41,"马可福音|可","마가복음|마가"],[42,"路加福音|路","누가복음|누가"],[43,"约翰福音|约","요한복음|요한"],[44,"使徒行传|徒","사도행전|사도"],
 [45,"罗马书|罗","로마서|로마"],[46,"哥林多前书|林前","고린도 전서"],[47,"哥林多后书|林后","고린도 후서"],[48,"加拉太书|加","갈라디아서|갈라디아"],[49,"以弗所书|弗","에베소서|에베소"],
 [50,"腓立比书|腓","빌립보서|빌립보"],[51,"歌罗西书|西","골로새서|골로새"],[52,"帖撒罗尼迦前书|帖前","데살로니가 전서"],[53,"帖撒罗尼迦后书|帖后","데살로니가 후서"],
 [54,"提摩太前书|提前","디모데 전서"],[55,"提摩太后书|提后","디모데 후서"],[56,"提多书|多","디도서|디도"],[57,"腓利门书|门","빌레몬서|빌레몬"],[58,"希伯来书|来","히브리서|히브리"],
 [59,"雅各书|雅","야고보서|야고보"],[60,"彼得前书|彼前","베드로 전서"],[61,"彼得后书|彼后","베드로 후서"],[62,"约翰一书|约一","요한 1서"],[63,"约翰二书|约二","요한 2서"],
 [64,"约翰三书|约三","요한 3서"],[65,"犹大书|犹","유다서|유다"],[66,"启示录|启","계시록|계"]
];
var BMAP={},names=[];
BOOKS.forEach(function(b){(b[1]+"|"+b[2]).split("|").forEach(function(n){BMAP[n]=[b[0],/[一-鿿]/.test(n)?"CHS":"KO"];names.push(n)})});
names.sort(function(a,b){return b.length-a.length});
var refRe=new RegExp("("+names.map(function(n){return n.replace(/ /g,"\\s?")}).join("|")+")\\s?(\\d{1,3})[:：](\\d{1,3})(?:\\s?[-–~]\\s?(\\d{1,3}))?","g");
function code(b,c,v){return String(b)+("00"+c).slice(-3)+("00"+v).slice(-3)}
function openRef(nm,c,v1,v2){
  var key=nm.replace(/\s/g,"");var hit=null;for(var k in BMAP)if(k.replace(/\s/g,"")===key){hit=BMAP[k];break}
  if(!hit)return;markExt();var bc=code(hit[0],c,v1)+(v2?"-"+code(hit[0],c,v2):"");
  GT.openJW("jwlibrary:///finder?wtlocale="+hit[1]+"&prefer=lang&bible="+bc,"https://www.jw.org/finder?wtlocale="+hit[1]+"&prefer=lang&pub=nwtsty&bible="+bc);
}
function addPlain(el,str,ruby){
  var ur=/https?:\/\/[^\s<>"'）)」]+/g,lu=0,mu;
  while((mu=ur.exec(str))){
    if(mu.index>lu)addText(el,str.slice(lu,mu.index),ruby);
    var a=E("span","ref",mu[0].replace(/^https?:\/\/(www\.)?/,"").slice(0,38)+(mu[0].length>46?"…":""));
    (function(u){a.onclick=function(ev){ev.stopPropagation();markExt();GT.open(u)}})(mu[0]);
    el.appendChild(a);lu=mu.index+mu[0].length;
  }
  if(lu<str.length)addText(el,str.slice(lu),ruby);
}
function addText(el,str,ruby){
  if(!ruby||!window.PY){el.appendChild(document.createTextNode(str));return}
  var re=/[一-鿿]+/g,last=0,m;
  while((m=re.exec(str))){
    if(m.index>last)el.appendChild(document.createTextNode(str.slice(last,m.index)));
    seg(m[0]).forEach(function(w){
      var py=wordPY(w),r=document.createElement("ruby");r.setAttribute("data-w",w);r.setAttribute("data-p",py.join(" "));
      for(var i=0;i<w.length;i++){r.appendChild(document.createTextNode(w.charAt(i)));var rt=document.createElement("rt");rt.textContent=py[i]||"";r.appendChild(rt)}
      el.appendChild(r);
    });
    last=m.index+m[0].length;
  }
  if(last<str.length)el.appendChild(document.createTextNode(str.slice(last)));
}
function renderText(el,s,ruby){
  el.innerHTML="";s=s||"";var last=0,m;refRe.lastIndex=0;
  el.classList.toggle("ruby",!!ruby);
  while((m=refRe.exec(s))){
    if(m.index>last)addPlain(el,s.slice(last,m.index),ruby);
    var a=E("span","ref");addPlain(a,m[0],ruby);(function(m){a.onclick=function(ev){ev.stopPropagation();openRef(m[1],+m[2],+m[3],m[4]?+m[4]:0)}})(m);
    el.appendChild(a);last=m.index+m[0].length;
  }
  if(last<s.length)addPlain(el,s.slice(last),ruby);
}

/* ---------- 병음 (한자 누르면) ---------- */
var pyLoading=false;
var pyQ=[];
function loadPY(cb){if(window.PY&&window.PYW){cb();return}pyQ.push(cb);if(pyLoading)return;pyLoading=true;var sc=E("script");sc.src="pinyin.js";sc.onload=function(){var q=pyQ;pyQ=[];q.forEach(function(f){f()})};sc.onerror=function(){pyLoading=false;pyQ=[]};document.head.appendChild(sc)}
function caretAt(x,y){
  if(document.caretRangeFromPoint){var r=document.caretRangeFromPoint(x,y);return r?[r.startContainer,r.startOffset]:null}
  if(document.caretPositionFromPoint){var p=document.caretPositionFromPoint(x,y);return p?[p.offsetNode,p.offset]:null}
  return null;
}
var popT=null;
var MAXW=6;
/* 한자 줄을 단어로 자르기 (긴 단어 먼저) */
function seg(run){
  var out=[],i=0;
  while(i<run.length){
    var len=Math.min(MAXW,run.length-i),w=run.charAt(i);
    for(;len>=2;len--){var c=run.substr(i,len);if(PYW[c]){w=c;break}}
    out.push(w);i+=w.length;
  }
  return out;
}
function first(ch){var v=PY[ch];return v?v.split(" / ")[0]:""}
function wordPY(w){
  var v=w.length>1&&PYW[w]?PYW[w].split(" "):null;
  if(!v||v.length!==w.length){v=[];for(var i=0;i<w.length;i++)v.push(first(w.charAt(i)))}
  return v;
}
function popShow(t){pop.textContent=t;pop.style.display="block";clearTimeout(popT);popT=setTimeout(function(){pop.style.display="none"},2500)}
function showPY(ev){
  var rb=ev.target&&ev.target.closest?ev.target.closest("ruby[data-w]"):null;
  if(rb){var w=rb.getAttribute("data-w");popShow(w+"  "+(w.length>1?rb.getAttribute("data-p"):(PY[w]||rb.getAttribute("data-p"))));return}
  var c=caretAt(ev.clientX,ev.clientY);if(!c||c[0].nodeType!==3)return;
  var t=c[0].textContent,i=c[1];
  /* 누른 자리 글자(커서가 글자 오른쪽에 잡히는 경우 보정) */
  var cand=[i,i-1];var at=-1;for(var k=0;k<cand.length;k++){if(/[一-鿿]/.test(t.charAt(cand[k]))){at=cand[k];break}}
  if(at<0)return;
  loadPY(function(){
    /* 누른 글자가 들어 있는 한자 줄을 단어로 잘라서 그 단어 */
    var s0=at,e0=at;while(s0>0&&/[一-鿿]/.test(t.charAt(s0-1)))s0--;while(e0<t.length-1&&/[一-鿿]/.test(t.charAt(e0+1)))e0++;
    var parts=seg(t.slice(s0,e0+1)),pos=s0,w=t.charAt(at);
    for(var n=0;n<parts.length;n++){if(at<pos+parts[n].length){w=parts[n];break}pos+=parts[n].length}
    popShow(w.length>1?w+"  "+wordPY(w).join(" "):w+"  "+(PY[w]||"?"));
  });
}

/* ---------- 프롬프터 (연습·실전) ---------- */
var P={t:0,run:false,tm:null,target:60,scroll:0,size:+L("pr_size")||26,raf:null,last:0,ruby:L("pr_ruby")==="1",it:null};
function rubyLabel(){$("prRuby").textContent=P.ruby?"拼 병음 켬":"拼 병음";$("prRuby").className="st-btn"+(P.ruby?" y":"")}
/* 화면 맨 위에 보이는 글자 위치(병음은 빼고 센 글자 수) */
function textNodes(el){var out=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){if(n.parentNode&&n.parentNode.tagName==="RT")continue;out.push(n)}return out}
function topAnchor(tx){
  if(tx.scrollTop<4)return -1;
  var r=tx.getBoundingClientRect(),cs=getComputedStyle(tx),c=null;
  for(var dy=6;dy<120&&!c;dy+=12){c=caretAt(r.left+parseFloat(cs.paddingLeft)+4,r.top+dy);if(c&&(c[0].nodeType!==3||(c[0].parentNode&&c[0].parentNode.tagName==="RT")))c=null}
  if(!c)return null;
  var ns=textNodes(tx),k=0;
  for(var i=0;i<ns.length;i++){if(ns[i]===c[0])return k+c[1];k+=ns[i].textContent.length}
  return null;
}
function goAnchor(tx,a){
  if(a===-1){tx.scrollTop=0;return true}
  var ns=textNodes(tx),k=0;
  for(var i=0;i<ns.length;i++){
    var L2=ns[i].textContent.length;
    if(k+L2>a){
      var rg=document.createRange(),o=a-k;rg.setStart(ns[i],o);rg.setEnd(ns[i],Math.min(o+1,L2));
      var rr=rg.getClientRects()[0]||rg.getBoundingClientRect(),tr=tx.getBoundingClientRect();
      tx.scrollTop+=rr.top-tr.top-8;return true;
    }
    k+=L2;
  }
  return false;
}
function drawPr(){
  var tx=$("prTxt"),y=tx.scrollTop,a=topAnchor(tx);
  if(P.ruby&&!window.PY){loadPY(function(){drawPr()});return}
  renderText(tx,P.it.body,P.ruby);
  if(a===null||!goAnchor(tx,a))tx.scrollTop=y;
}
var TARGETS=[25,30,60,180,300,600,900,1800];
function fmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function tick(){
  var el=$("prTime");el.textContent=fmt(P.t);
}
function openPrompter(it,live){
  pr.classList.add("on");var tx=$("prTxt");tx.style.fontSize=P.size+"px";P.it=it;tx.scrollTop=0;drawPr();tx.scrollTop=0;rubyLabel();
  P.t=0;P.run=false;tick();$("prGo").textContent="▶ 시작";
  keepAwake(true);
  if(live){P.scroll=0;$("prScroll").textContent="⇣ 자동 넘김 끔"}
  tx.onclick=showPY;
}
function closePrompter(){stopRun();keepAwake(false);pr.classList.remove("on")}
function stopRun(){P.run=false;clearInterval(P.tm);cancelAnimationFrame(P.raf);$("prGo").textContent="▶ 시작"}
function startRun(){
  P.run=true;$("prGo").textContent="⏸ 멈춤";var t0=Date.now()-P.t*1000;
  P.tm=setInterval(function(){P.t=(Date.now()-t0)/1000;tick()},250);
  P.last=0;var tx=$("prTxt");
  var frac=0;
  function step(ts){
    if(!P.run)return;
    if(P.last&&P.scroll){frac+=P.scroll*Math.min(ts-P.last,100)/1000;var n=Math.floor(frac);if(n>=1){tx.scrollTop+=n;frac-=n}}
    P.last=ts;P.raf=requestAnimationFrame(step);
  }
  P.raf=requestAnimationFrame(step);
}
$("prClose").onclick=closePrompter;
$("prRuby").onclick=function(){P.ruby=!P.ruby;L("pr_ruby",P.ruby?"1":"0");rubyLabel();drawPr()};
$("prGo").onclick=function(){if(P.run)stopRun();else startRun()};
$("prReset").onclick=function(){stopRun();P.t=0;tick()};
$("prScroll").onclick=function(){var v=[0,6,10,15,25,40,60],n=["끔","아주 느리게","더 느리게","느리게","보통","빠르게","아주 빠르게"];var i=v.indexOf(P.scroll);i=(i+1)%v.length;P.scroll=v[i];this.textContent="⇣ 자동 넘김 "+n[i]};
$("prMinus").onclick=function(){P.size=Math.max(16,P.size-2);L("pr_size",String(P.size));$("prTxt").style.fontSize=P.size+"px"};
$("prPlus").onclick=function(){P.size=Math.min(60,P.size+2);L("pr_size",String(P.size));$("prTxt").style.fontSize=P.size+"px"};
var wl=null;
function keepAwake(on){
  if(window.GT&&GT.keepAwake){try{GT.keepAwake(!!on)}catch(e){}return}
  try{if(on&&navigator.wakeLock)navigator.wakeLock.request("screen").then(function(w){wl=w}).catch(function(){});else if(wl){wl.release();wl=null}}catch(e){}
}

/* 바깥(브라우저·JW Library)에 다녀올 때는 보던 화면 그대로 */
var extOut=false,shownAt=0,extT=null;
function markExt(){extOut=true;clearTimeout(extT)}
document.addEventListener("visibilitychange",function(){
  if(!document.hidden){shownAt=Date.now();clearTimeout(extT);extT=setTimeout(function(){extOut=false},1500)}
});
/* 뒤로/홈 버튼 */
window.studyBack=function(){
  if(extOut&&(document.hidden||Date.now()-shownAt<1500)&&(pr.classList.contains("on")||sheet.classList.contains("on"))){extOut=false;return true}
  if(pr.classList.contains("on")){closePrompter();return true}
  if(sheet.classList.contains("on")){
    if($("stX").textContent==="‹"){$("stX").onclick();return true}
    closeStudy();return true;
  }
  return false;
};
window.openStudy=openStudy;
})();
