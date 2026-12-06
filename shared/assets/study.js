/* ===== 연구·집회 (GT 홈 · JW 봉사 앱 · 아이패드 웹 공용) =====
   원고는 GT 뮤직 서버(jw_scripts 표)에 저장 — 로그인한 본인만 읽고 쓰기
   쓰기는 Claude에게 부탁, 연습·실전은 여기서                                   */
(function(){
var SU="https://ysinqyoymtqvkqvfhlzx.supabase.co", SK="sb_publishable_AfgbAjXv8JCbFdDj0d4E_w_n7_Re0rL";
var KINDS=[["comment","해설"],["talk","연설"],["chair","사회"],["cbs","회중 성서 연구"],["wt","파수대"],["note","개인 연구"]];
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
.st-msg{font-size:14px;color:#9AA3AE;margin:8px 2px}
.st-msg.err{color:#FF9A9A}
/* 프롬프터 */
.pr{position:fixed;inset:0;background:#000;z-index:9;display:none;flex-direction:column;color:#f5f5f5}
.pr.on{display:flex}
.pr-bar{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:#111;flex-wrap:wrap}
.pr-bar .st-btn{padding:8px 12px;font-size:14px}
.pr-time{font-size:26px;font-variant-numeric:tabular-nums;min-width:86px;text-align:center;font-weight:600}
.pr-time.warn{color:#F2B84B}.pr-time.over{color:#FF6B6B}
.pr-txt{flex:1;overflow-y:auto;padding:24px 22px 60vh;line-height:1.75;white-space:pre-wrap;word-break:break-word;font-family:"Noto Sans SC","Noto Sans KR",sans-serif;user-select:none}
.pr-txt .ref{color:#9cc3ff;text-decoration:underline}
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
 '<div class="st-btn" id="prTarget">목표 1:00</div>'+
 '<div class="st-btn" id="prScroll">⇣ 자동 넘김 끔</div>'+
 '<div class="st-btn" id="prMinus">가-</div><div class="st-btn" id="prPlus">가+</div>'+
 '</div><div class="pr-txt" id="prTxt"></div>';
document.body.appendChild(pr);
var pop=E("div","pr-pop");pop.id="prPop";document.body.appendChild(pop);
$("stX").onclick=closeStudy;

/* 첫 화면에 버튼 하나 */
function addEntry(){
  var h=document.querySelector(".svh");if(!h||$("stEntry"))return;
  var b=E("div","pill","📖 연구·집회");b.id="stEntry";b.style.cursor="pointer";
  b.onclick=openStudy;
  var seg=h.querySelector(".seg");h.insertBefore(b,seg);
}
addEntry();

/* ---------- 서버(로그인) ---------- */
var S={tok:L("jw_tok"),ref:L("jw_ref"),exp:+L("jw_exp")||0,email:L("jw_email")||""};
function saveTok(j){S.tok=j.access_token;S.ref=j.refresh_token;S.exp=Date.now()+(j.expires_in||3600)*1000-60000;L("jw_tok",S.tok);L("jw_ref",S.ref);L("jw_exp",String(S.exp))}
function logout(){S.tok=S.ref=null;S.exp=0;L("jw_tok",null);L("jw_ref",null);L("jw_exp",null)}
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
    if(s===200&&j&&j.access_token){saveTok(j);cb(true)}else if(s===0){cb(!!S.tok)}else{logout();cb(false)}
  });
}
function api(method,path,body,cb){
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
function wolMeet(zh){var w=isoWeek(weekStart(wkOff));return zh?"https://wol.jw.org/cmn-Hans/wol/meetings/r23/lp-chs/"+w[0]+"/"+w[1]:"https://wol.jw.org/ko/wol/meetings/r8/lp-ko/"+w[0]+"/"+w[1]}

/* ---------- Claude에게 부탁 ---------- */
var ASK=[
 ["주중 집회 해설","이번 주({w}) 주중 집회 해설 예전처럼 써 줘. 경전 보석·연구 답·회중 성서 연구 답까지 빠짐없이."],
 ["10분 연설","이번 주({w}) 주중 집회 「上帝话语的宝藏」 10분 연설 원고 써 줘. 참고 자료 지정 항 모두 반영해서."],
 ["주중 집회 사회","이번 주({w}) 주중 집회 사회 원고 써 줘."],
 ["회중 성서 연구 사회","이번 주({w}) 회중 성서 연구 사회 원고 써 줘. 쉬운 중국어 질문과 보충 질문, 답이 안 나올 때 내가 말할 답까지."],
 ["파수대 연구","이번 주({w}) 파수대 연구 기사 항별 답 써 줘. 20초 안에 말할 길이로, 복습 질문 답까지."],
 ["오늘 묵상","오늘 묵상"]
];
function askClaude(t){
  var q=t.replace("{w}",weekLabel());
  copyText(q);
  var u="https://claude.ai/new?q="+encodeURIComponent(q);
  if(window.GT&&GT.openExt)GT.openExt(u);else window.open(u,"_blank");
}
function copyText(s){
  try{if(navigator.clipboard){navigator.clipboard.writeText(s);return}}catch(e){}
  var t=E("textarea");t.value=s;document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(e){}t.remove();
}

/* ---------- 화면들 ---------- */
var list=[];
function openStudy(){sheet.classList.add("on");showHome()}
function closeStudy(){sheet.classList.remove("on")}
window.closeStudy=closeStudy;
function top(t,back){$("stTitle").textContent=t;$("stX").textContent=back?"‹":"✕";$("stX").onclick=back||closeStudy}
function showHome(){
  top("연구·집회");var b=$("stBody");b.innerHTML="";
  b.appendChild(E("div","st-sec","이번 주 집회"));
  var wk=E("div","st-wk");var p=E("div","st-btn","◀"),n=E("div","st-btn","▶"),lb=E("b",null,weekLabel());
  p.onclick=function(){wkOff--;showHome()};n.onclick=function(){wkOff++;showHome()};
  wk.appendChild(p);wk.appendChild(lb);wk.appendChild(n);b.appendChild(wk);
  var r=E("div","st-row");r.style.marginTop="8px";
  var a1=E("div","st-btn b","집회 교재 (한국어)");a1.onclick=function(){GT.open(wolMeet(false))};
  var a2=E("div","st-btn b","聚会资料 (中文)");a2.onclick=function(){GT.open(wolMeet(true))};
  var a3=E("div","st-btn","JW Library 열기");a3.onclick=function(){GT.openJW("jwlibrary:///",wolMeet(false))};
  r.appendChild(a1);r.appendChild(a2);r.appendChild(a3);b.appendChild(r);

  b.appendChild(E("div","st-sec","Claude에게 부탁"));
  var r2=E("div","st-row");
  ASK.forEach(function(a){var x=E("div","st-btn y",a[0]);x.onclick=function(){askClaude(a[1])};r2.appendChild(x)});
  b.appendChild(r2);

  b.appendChild(E("div","st-sec","내 원고함"));
  var box=E("div");b.appendChild(box);
  if(!S.ref){loginBox(box);return}
  var r3=E("div","st-row");r3.style.marginBottom="10px";
  var nw=E("div","st-btn y","＋ 새 원고");nw.onclick=function(){editScript(null)};
  r3.appendChild(nw);box.appendChild(r3);
  var lst=E("div");box.appendChild(lst);lst.appendChild(E("div","st-msg","불러오는 중…"));
  api("GET","jw_scripts?select=id,kind,title,meet_date,updated_at&order=updated_at.desc&limit=200",null,function(s,j){
    lst.innerHTML="";
    if(s===401){logout();showHome();return}
    if(s!==200||!j){lst.appendChild(E("div","st-msg err","인터넷 연결을 확인해 주세요"));return}
    list=j;if(!j.length)lst.appendChild(E("div","st-msg","아직 저장한 원고가 없어요"));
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
      if(s===200&&j&&j.access_token){saveTok(j);S.email=em.value.trim();L("jw_email",S.email);showHome()}
      else{msg.className="st-msg err";msg.textContent=(j&&(j.error_description||j.msg))||"로그인이 안 됐어요"}
    });
  };
  su.onclick=function(){
    msg.className="st-msg";msg.textContent="가입 중…";
    req("POST","/auth/v1/signup",{email:em.value.trim(),password:pw.value},false,function(s,j){
      if(j&&j.access_token){saveTok(j);S.email=em.value.trim();L("jw_email",S.email);showHome();return}
      if(s===200){msg.textContent="메일함에서 확인 메일의 링크를 한 번 누른 뒤, 여기서 로그인해 주세요."}
      else{msg.className="st-msg err";msg.textContent=(j&&(j.msg||j.error_description))||"가입이 안 됐어요"}
    });
  };
}
function openScript(id){
  top("원고",showHome);var b=$("stBody");b.innerHTML="";b.appendChild(E("div","st-msg","불러오는 중…"));
  api("GET","jw_scripts?select=*&id=eq."+id,null,function(s,j){
    if(s!==200||!j||!j[0]){b.innerHTML="";b.appendChild(E("div","st-msg err","불러오지 못했어요"));return}
    var it=j[0];b.innerHTML="";
    var h=E("div",null);h.style.fontSize="20px";h.style.fontWeight="600";h.textContent=it.title||"(제목 없음)";b.appendChild(h);
    b.appendChild(E("div","st-msg",kname(it.kind)+(it.meet_date?"  ·  "+it.meet_date:"")+"  ·  "+countInfo(it.body)));
    var r=E("div","st-row");r.style.margin="10px 0";
    var p1=E("div","st-btn y","▶ 연습"),p2=E("div","st-btn r","● 실전"),p3=E("div","st-btn","✏️ 고치기"),p4=E("div","st-btn","📋 복사");
    p1.onclick=function(){openPrompter(it,false)};p2.onclick=function(){openPrompter(it,true)};
    p3.onclick=function(){editScript(it)};p4.onclick=function(){copyText(it.body);p4.textContent="복사됨"};
    [p1,p2,p3,p4].forEach(function(x){r.appendChild(x)});b.appendChild(r);
    var t=E("div","pr-txt");t.style.cssText="padding:12px 4px 40px;line-height:1.7;font-size:17px";renderText(t,it.body);b.appendChild(t);
  });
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
  if(!hit)return;var bc=code(hit[0],c,v1)+(v2?"-"+code(hit[0],c,v2):"");
  GT.openJW("jwlibrary:///finder?wtlocale="+hit[1]+"&prefer=lang&bible="+bc,"https://www.jw.org/finder?wtlocale="+hit[1]+"&prefer=lang&pub=nwtsty&bible="+bc);
}
function renderText(el,s){
  el.innerHTML="";s=s||"";var last=0,m;refRe.lastIndex=0;
  while((m=refRe.exec(s))){
    if(m.index>last)el.appendChild(document.createTextNode(s.slice(last,m.index)));
    var a=E("span","ref",m[0]);(function(m){a.onclick=function(ev){ev.stopPropagation();openRef(m[1],+m[2],+m[3],m[4]?+m[4]:0)}})(m);
    el.appendChild(a);last=m.index+m[0].length;
  }
  if(last<s.length)el.appendChild(document.createTextNode(s.slice(last)));
}

/* ---------- 병음 (한자 누르면) ---------- */
var pyLoading=false;
function loadPY(cb){if(window.PY){cb();return}if(pyLoading)return;pyLoading=true;var sc=E("script");sc.src="pinyin.js";sc.onload=function(){cb()};document.head.appendChild(sc)}
function caretAt(x,y){
  if(document.caretRangeFromPoint){var r=document.caretRangeFromPoint(x,y);return r?[r.startContainer,r.startOffset]:null}
  if(document.caretPositionFromPoint){var p=document.caretPositionFromPoint(x,y);return p?[p.offsetNode,p.offset]:null}
  return null;
}
var popT=null;
function showPY(ev){
  var c=caretAt(ev.clientX,ev.clientY);if(!c||c[0].nodeType!==3)return;
  var t=c[0].textContent,i=c[1];
  /* 누른 자리 글자(커서가 글자 오른쪽에 잡히는 경우 보정) */
  var cand=[i,i-1];var at=-1;for(var k=0;k<cand.length;k++){if(/[一-鿿]/.test(t.charAt(cand[k]))){at=cand[k];break}}
  if(at<0)return;
  loadPY(function(){
    var ch=t.charAt(at),out=ch+"  "+(PY[ch]||"?");
    /* 주변 단어가 사전에 있으면 단어 읽기 */
    for(var len=4;len>=2;len--)for(var st=at-len+1;st<=at;st++){
      if(st<0)continue;var w=t.substr(st,len);if(w.length===len&&window.PYW&&PYW[w]){out=w+"  "+PYW[w];len=0;break}
    }
    pop.textContent=out;pop.style.display="block";clearTimeout(popT);popT=setTimeout(function(){pop.style.display="none"},2500);
  });
}

/* ---------- 프롬프터 (연습·실전) ---------- */
var P={t:0,run:false,tm:null,target:60,scroll:0,size:+L("pr_size")||26,raf:null,last:0};
var TARGETS=[25,60,180,300,600,900,1800];
function fmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function tick(){
  var el=$("prTime");el.textContent=fmt(P.t);
  el.className="pr-time"+(P.t>P.target?" over":P.t>P.target-10?" warn":"");
}
function openPrompter(it,live){
  pr.classList.add("on");var tx=$("prTxt");tx.style.fontSize=P.size+"px";renderText(tx,it.body);tx.scrollTop=0;
  P.t=0;P.run=false;tick();$("prGo").textContent="▶ 시작";
  P.target=it.kind==="talk"?600:it.kind==="comment"||it.kind==="wt"?25:it.kind==="cbs"?1800:300;
  $("prTarget").textContent="목표 "+fmt(P.target);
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
  function step(ts){if(!P.run)return;if(P.last&&P.scroll)tx.scrollTop+=P.scroll*(ts-P.last)/1000;P.last=ts;P.raf=requestAnimationFrame(step)}
  P.raf=requestAnimationFrame(step);
}
$("prClose").onclick=closePrompter;
$("prGo").onclick=function(){if(P.run)stopRun();else startRun()};
$("prReset").onclick=function(){stopRun();P.t=0;tick();$("prTxt").scrollTop=0};
$("prTarget").onclick=function(){var i=TARGETS.indexOf(P.target);P.target=TARGETS[(i+1)%TARGETS.length];this.textContent="목표 "+fmt(P.target);tick()};
$("prScroll").onclick=function(){var v=[0,15,25,40,60];var i=v.indexOf(P.scroll);P.scroll=v[(i+1)%v.length];this.textContent=P.scroll?"⇣ 자동 넘김 "+["","느리게","보통","빠르게","아주 빠르게"][v.indexOf(P.scroll)]:"⇣ 자동 넘김 끔"};
$("prMinus").onclick=function(){P.size=Math.max(16,P.size-2);L("pr_size",String(P.size));$("prTxt").style.fontSize=P.size+"px"};
$("prPlus").onclick=function(){P.size=Math.min(60,P.size+2);L("pr_size",String(P.size));$("prTxt").style.fontSize=P.size+"px"};
var wl=null;
function keepAwake(on){
  if(window.GT&&GT.keepAwake){try{GT.keepAwake(!!on)}catch(e){}return}
  try{if(on&&navigator.wakeLock)navigator.wakeLock.request("screen").then(function(w){wl=w}).catch(function(){});else if(wl){wl.release();wl=null}}catch(e){}
}

/* 뒤로/홈 버튼 */
window.studyBack=function(){
  if(pr.classList.contains("on")){closePrompter();return true}
  if(sheet.classList.contains("on")){
    if($("stX").textContent==="‹"){$("stX").onclick();return true}
    closeStudy();return true;
  }
  return false;
};
window.openStudy=openStudy;
})();
