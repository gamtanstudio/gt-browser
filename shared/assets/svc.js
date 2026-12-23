/* ===== JW 봉사 공용 (GT 홈 · JW 봉사 앱이 같이 씀) — 여기만 고치면 둘 다 바뀜 ===== */
if(typeof ls!=="function"){window.ls=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}}
/* ---------- 봉사 도구 ----------
   · 9가지 주제 = 「사람들을 사랑하십시오」 부록 가 "우리가 사람들에게 알려 주고 싶은 진리"
     (문장은 wol.jw.org에서 그대로 불러와 저장 — 한국어/中文)
   · 새 전도지(2025) · 동영상 = jw.org "전도할 때 사용해 보세요" 목록을 그대로 불러옴
   · 자료: jw.org 문서 번호(docid) — 같은 번호로 한국어(KO)·중국어 간체(CHS) 둘 다 열림          */
var LANG = ls("svcLang") || "ko";
var WT = {ko:"KO", zh:"CHS"};
var BK = {1:["창세기","创世记"],2:["탈출기","出埃及记"],5:["신명기","申命记"],18:["욥기","约伯记"],
  19:["시편","诗篇"],20:["잠언","箴言"],21:["전도서","传道书"],23:["이사야","以赛亚书"],24:["예레미야","耶利米书"],
  27:["다니엘","但以理书"],33:["미가","弥迦书"],39:["말라기","玛拉基书"],40:["마태복음","马太福音"],41:["마가복음","马可福音"],
  42:["누가복음","路加福音"],43:["요한복음","约翰福音"],44:["사도행전","使徒行传"],45:["로마서","罗马书"],
  46:["고린도 전서","哥林多前书"],49:["에베소서","以弗所书"],51:["골로새서","歌罗西书"],52:["데살로니가 전서","帖撒罗尼迦前书"],
  55:["디모데 후서","提摩太后书"],58:["히브리서","希伯来书"],59:["야고보서","雅各书"],60:["베드로 전서","彼得前书"],
  61:["베드로 후서","彼得后书"],62:["요한 1서","约翰一书"],66:["계시록","启示录"]};

/* 부록 가 34가지 진리의 성구 (순서대로) — [책, 장, 시작절, 끝절] */
var TV = [
 [[40,24,3,8],[42,21,10,11],[55,3,1,5]], [[19,104,5],[21,1,4]], [[23,35,1,2],[66,11,18]], [[23,33,24],[23,35,5,6]], [[19,37,29],[40,5,5]],
 [[49,5,33],[51,3,19]], [[49,5,33],[51,3,18]], [[39,2,16],[40,19,4,9],[58,13,4]], [[20,1,8,9],[49,6,1,3]],
 [[19,83,18],[24,10,10]], [[55,3,16,17],[61,1,20,21]], [[5,10,17],[44,10,34,35]], [[19,46,1],[19,145,18,19]],
 [[19,62,8],[19,65,2],[60,5,7]], [[40,6,7,13],[42,11,1,4]], [[40,7,7,8],[52,5,17]],
 [[40,6,14,34],[40,7,12]], [[40,24,3,14],[42,21,10,11]], [[40,16,16],[43,3,16],[62,4,15]], [[43,14,28],[46,11,3]],
 [[27,2,44],[27,7,13,14],[40,6,9,10],[66,11,15]], [[19,2,7,9],[27,2,44]], [[19,37,10,11],[19,46,9],[23,65,21,23]],
 [[5,32,4],[59,1,13]], [[42,4,5,6],[62,5,19]], [[19,34,17,19],[23,41,10,13]], [[23,65,17],[66,21,3,4]],
 [[21,9,5],[43,11,11,14]], [[19,146,4],[21,9,6,10]], [[18,14,13,15],[43,5,28,29],[44,24,15]], [[66,21,3,4],[23,25,8]],
 [[24,7,11],[40,7,13,23]], [[23,29,13],[33,3,11],[41,7,6,8]], [[33,4,3],[43,13,34,35]]
];

/* 9가지 주제 — 새 전도지(2025) + 관련 동영상 + 예전 자료 */
var TOPICS = [
 {n:["미래","未来"], tr:{d:"1102024301",k:["영원히 즐겁게 사는 것이 가능합니까?","你想永远活下去吗？"]}, vids:[],
  it:[{t:"t",k:"예전 전도지 · 우리의 미래는 어떻게 될까요?",d:"1102012770"},
      {t:"a",k:"파수대 2020 제1호 · 우리의 미래에 관한 진리",d:"2020006"},
      {t:"a",k:"파수대 2021 제3호 · 더 나은 미래",d:"2021163"},
      {t:"a",k:"파수대 2019 제3호 · 미래에 있을 행복한 삶을 누리려면",d:"2019169"},
      {t:"a",k:"깨어라 2018 제1호 · 행복의 비결 희망",d:"102018021"}]},
 {n:["가정","家庭"], tr:{d:"1102024303",k:["가족이 어떻게 더 행복해질 수 있습니까?","怎样让你的家庭更快乐？"]}, vids:["pub-t-famv_1_VIDEO","pub-imv_2_VIDEO"], it:[]},
 {n:["하느님","上帝"], tr:{d:"1102024305",k:["참하느님은 어떤 분입니까?","有那么多神，谁才是真的？"]}, vids:["pub-t-godv_1_VIDEO","pub-lffv_41_VIDEO","pub-lffv_42_VIDEO"],
  it:[{t:"a",k:"파수대 2019 제1호 · 하느님의 이름은 무엇인가?",d:"2019005"},
      {t:"a",k:"깨어라 2017 제6호 · 하느님의 이름",d:"102017211"},
      {t:"a",k:"성경 부록 가 · 히브리어 성경에 나오는 하느님의 이름",d:"1001070204"}]},
 {n:["기도","祷告"], tr:{d:"1102024307",k:["기도하면 정말 듣는 분이 있습니까?","祈祷有用吗？"]}, vids:[], it:[]},
 {n:["예수","耶稣"], tr:{d:"1102024309",k:["예수의 말씀이 지금도 도움이 됩니까?","耶稣教的道理对你有帮助吗？"]}, vids:["docid-502016800_1_VIDEO"], it:[]},
 {n:["하느님의 왕국","上帝的王国"], tr:{d:"1102024311",k:["하느님의 나라가 어떻게 문제들을 해결할 것입니까?","上帝的王国能让我们永远安居乐业"]}, vids:[],
  it:[{t:"t",k:"예전 전도지 · 하느님의 나라는 무엇일까요?",d:"1102014810"},
      {t:"a",k:"하느님의 왕국이란 무엇입니까?",d:"502012120"},
      {t:"a",k:"하느님의 왕국은 어떤 일을 이룰 것입니까?",d:"502012121"},
      {t:"a",k:"파수대 2020 제2호 · 하느님의 나라의 왕은 누구입니까?",d:"2020086"}]},
 {n:["고난","苦难"], tr:{d:"1102024313",k:["슬픔과 고통 없이 살 수 있습니까?","没有烦恼、没有痛苦，可能吗？"]}, vids:["pub-t-sfrv_1_VIDEO"],
  it:[{t:"t",k:"예전 전도지 · 고난 없이 살 수 있을 때가 과연 올까요?",d:"1102013410"},
      {t:"v",k:"자연재해는 하느님이 일으키시는 것입니까?",d:"1102020421"},
      {t:"a",k:"우리가 겪는 고난에 대한 책임이 하느님에게 있습니까?",d:"502012504"},
      {t:"a",k:"파수대 2018 제3호 · 하느님은 머지않아 모든 고난을 없애실 것입니다",d:"2018171"}]},
 {n:["죽음","死亡"], tr:{d:"1102024315",k:["사망한 가족이나 친구를 다시 만날 수 있습니까?","去世的亲友还能活过来吗？"]}, vids:["pub-imv_4_VIDEO","docid-501100047_1_VIDEO"],
  it:[{t:"t",k:"예전 전도지 · 죽은 사람이 과연 다시 살 수 있을까요?",d:"1102013500"},
      {t:"v",k:"죽은 사람은 어떤 상태에 있습니까?",d:"502017858"},
      {t:"s",k:"「행복한 삶」 29과 · 사람이 죽으면 어떻게 됩니까?",d:"1102021229"},
      {t:"a",k:"사람이 죽으면 어떻게 됩니까?",d:"502013274"},
      {t:"a",k:"파수대 2019 제3호 · 인류의 적인 죽음이 사라질 것이다",d:"2019168"}]},
 {n:["종교","宗教"], tr:{d:"1102024317",k:["모든 종교가 참종교입니까?","信什么都没关系吗？"]}, vids:[], it:[]}
];

/* 한 번 눌러 바로 */
var QUICK = [
 {k:["동영상 보여 주기","播放视频"], n:["전도할 때 사용해 보세요","与传道有关的影片"], go:function(){openVideos()}},
 {k:["새 전도지","新传单"], n:["9가지 전도지 모아 보기","9份传单"], go:function(){openTracts()}},
 {k:["성경 공부","圣经课程"], n:["「행복한 삶」 1과","《永远享受美好的生命》第1课"], go:function(){openItemJWL({d:"1102021201"})}},
 {k:["새로 나온 동영상","最新视频"], n:["jw.org 최신 동영상","jw.org 最新影片"], go:function(){openVideos("LatestVideos")}},
 {k:["성경 · 한국어","圣经 · 韩语"], n:["JW Library에서 한국어 성경","用 JW Library 打开韩语圣经"], go:function(){openBibleApp("ko")}},
 {k:["圣经 · 中文","圣经 · 中文"], n:["JW Library에서 중국어 성경","用 JW Library 打开中文圣经"], go:function(){openBibleApp("zh")}}
];

function docUrl(d){return "https://www.jw.org/finder?wtlocale="+WT[LANG]+"&docid="+d+"&srcid=share"}
function lankUrl(l){return "https://www.jw.org/finder?srcid=share&wtlocale="+WT[LANG]+"&lank="+l}
function bcode(b,c,v){return String(b)+("00"+c).slice(-3)+("00"+v).slice(-3)}
function vLabel(x){
  var b=BK[x[0]]||["",""],zh=LANG==="zh";
  var vs=x[3]?(x[3]===x[2]+1?(zh?x[2]+","+x[3]:x[2]+", "+x[3]):x[2]+"-"+x[3]):x[2];
  return zh?b[1]+x[1]+":"+vs:b[0]+" "+x[1]+":"+vs;
}
function openBible(x){
  var code=bcode(x[0],x[1],x[2])+(x[3]?"-"+bcode(x[0],x[1],x[3]):"");
  var jwl="jwlibrary:///finder?wtlocale="+WT[LANG]+"&prefer=lang&bible="+code;
  var web="https://www.jw.org/finder?wtlocale="+WT[LANG]+"&prefer=lang&pub=nwtsty&bible="+code;
  GT.openJW(jwl,web);
}
/* jw.org 웹 기사(50…·70…)는 JW Library에 없음 → 출판물만 JW Library 버튼 */
function inJWL(it){return it.d&&!/^(50|70)/.test(it.d)}
function openItem(it){if(inJWL(it)||it.lank)openItemJWL(it);else GT.open(docUrl(it.d))}
/* 성경을 그 언어로 바로 (JW Library) */
function openBibleApp(l){var w=WT[l]||"KO";GT.openJW("jwlibrary:///finder?wtlocale="+w+"&pub=nwtsty","https://www.jw.org/finder?wtlocale="+w+"&pub=nwtsty&srcid=share")}
function openItemJWL(it){
  var jwl=it.lank?"jwlibrary:///finder?wtlocale="+WT[LANG]+"&lank="+it.lank
                 :"jwlibrary:///finder?wtlocale="+WT[LANG]+"&docid="+it.d;
  GT.openJW(jwl,it.lank?lankUrl(it.lank):docUrl(it.d));
}
var TG={t:["전도지","传单"],v:["동영상","视频"],a:["기사","文章"],s:["성경 공부","圣经课程"]};
function li(){return LANG==="zh"?1:0}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function sec(b,t){b.appendChild(el("div","sec",t))}


/* 진리 문장을 못 불러올 때(아이패드 웹 등): 부록 가를 JW Library로 열기 */
function truthRow(n,d,L){
  var row=el("div","truth");
  if(d){row.appendChild(el("div","tt"+(L?" zhf":""),d.t));return row}
  var t=el("div","tt lnk2"+(L?" zhf":""),n+". "+(window.WEB?(L?"《爱人如己》附录一 ›":"「사람들을 사랑하십시오」 부록 가 ›"):(L?"（联网后显示内容）":"(인터넷 연결 후 문장이 보여요)")));
  if(window.WEB)t.onclick=function(){openItemJWL({d:"1102023316"})};
  row.appendChild(t);return row;
}

/* ---------- 부록 가 문장 불러오기 (wol.jw.org) ---------- */
var LMD_URL={ko:"https://wol.jw.org/ko/wol/d/r8/lp-ko/1102023316",zh:"https://wol.jw.org/cmn-Hans/wol/d/r23/lp-chs/1102023316"};
var LMD={};
function lmdLoad(l,cb){
  if(window.WEB&&!ls("lmdA_"+l)){if(cb)cb();return}
  var key="lmdA_"+l,c=ls(key);
  if(c){try{LMD[l]=JSON.parse(c);if(cb)cb();return}catch(e){}}
  var x=new XMLHttpRequest();x.open("GET",LMD_URL[l]);x.timeout=20000;
  x.onload=function(){
    try{
      var d=new DOMParser().parseFromString(x.responseText,"text/html"),out=[];
      var hs=d.querySelectorAll("#article h2");
      for(var i=0;i<hs.length;i++){
        var o=hs[i].nextElementSibling;while(o&&o.tagName!=="OL")o=o.nextElementSibling;
        var arr=[];
        if(o)for(var j=0;j<o.children.length;j++){
          var t=o.children[j].textContent.replace(/\s+/g," ").trim(),k=t.lastIndexOf("—");
          var txt=k>0?t.slice(0,k).replace(/[—\s]+$/,""):t,refs=k>0?t.slice(k+1).replace(/[.。]\s*$/,""):"";
          arr.push({t:txt,r:refs.split(/[;；]/).map(function(s){return s.trim()}).filter(Boolean)});
        }
        out.push({h:hs[i].textContent.trim(),items:arr});
      }
      if(out.length<9)throw 0;
      LMD[l]=out;ls(key,JSON.stringify(out));
    }catch(e){}
    if(cb)cb();
  };
  x.onerror=x.ontimeout=function(){if(cb)cb()};
  x.send();
}

/* ---------- 동영상 (jw.org 목록 그대로) ---------- */
var MED="https://b.jw-cdn.org/apis/mediator/v1/";
function vidInfo(m){
  var im=m.images||{},pic=(im.lss&&(im.lss.lg||im.lss.md))||(im.wss&&(im.wss.lg||im.wss.md))||(im.pnr&&(im.pnr.lg||im.pnr.md))||"";
  var f=null;(m.files||[]).forEach(function(x){if(x.label==="720p"||(!f&&x.label==="480p"))f=x});
  if(!f&&m.files&&m.files.length)f=m.files[m.files.length-1];
  return {key:m.languageAgnosticNaturalKey,title:m.title,dur:m.durationFormattedMinSec,pic:pic,src:f?f.progressiveDownloadURL:""};
}
function getJSON(u,key,cb){
  var c=ls(key);
  var x=new XMLHttpRequest();x.open("GET",u);x.timeout=15000;
  x.onload=function(){try{var j=JSON.parse(x.responseText);ls(key,x.responseText);cb(j)}catch(e){cb(c?JSON.parse(c):null)}};
  x.onerror=x.ontimeout=function(){try{cb(c?JSON.parse(c):null)}catch(e){cb(null)}};
  x.send();
}
function vidCard(v){
  var e=el("div","vcard");
  var im=el("div","vimg");if(v.pic)im.style.backgroundImage="url('"+v.pic+"')";
  im.appendChild(el("span","vdur","▶ "+(v.dur||"")));
  e.appendChild(im);e.appendChild(el("div","vt"+(LANG==="zh"?" zhf":""),v.title));
  e.onclick=function(){playVideo(v)};
  return e;
}
function openVideos(cat){
  var L=li(),nw=cat==="LatestVideos";cat=cat||"VODMinistryTools";
  window._re=function(){openVideos(cat)};
  openSheet(nw?(L?"最新视频":"새로 나온 동영상"):(L?"与传道有关的影片":"전도할 때 사용해 보세요"), L?"中文 · 点一下就播放":"누르면 바로 크게 재생돼요");
  var b=document.getElementById("tb"),g=el("div","vgrid");b.appendChild(g);
  g.appendChild(el("div","hint",L?"加载中…":"불러오는 중…"));
  getJSON(MED+"categories/"+WT[LANG]+"/"+cat+"?detailed=1&clientType=www",(nw?"vodnew_":"vod_")+LANG,function(j){
    g.innerHTML="";
    if(!j||!j.category||!j.category.media){g.appendChild(el("div","hint",L?"请检查网络连接":"인터넷 연결을 확인해 주세요"));return}
    j.category.media.forEach(function(m){g.appendChild(vidCard(vidInfo(m)))});
  });
}
function topicVideos(keys,box){
  keys.forEach(function(k){
    getJSON(MED+"media-items/"+WT[LANG]+"/"+k+"?clientType=www","mi_"+LANG+"_"+k,function(j){
      var m=j&&j.media&&j.media[0];if(!m)return;
      box.style.display="";box.querySelector(".vgrid").appendChild(vidCard(vidInfo(m)));
    });
  });
}
function playVideo(v){
  if(!v.src)return;
  var p=document.getElementById("player"),vd=document.getElementById("pv");
  document.getElementById("ptitle").textContent=v.title;
  vd.src=v.src;p.classList.add("on");
  try{vd.play()}catch(e){}
}
function closePlayer(){
  var vd=document.getElementById("pv");try{vd.pause()}catch(e){}
  vd.removeAttribute("src");try{vd.load()}catch(e){}
  document.getElementById("player").classList.remove("on");
}

/* ---------- 화면 ---------- */
function setLang(l){LANG=l;ls("svcLang",l);renderSvc();lmdLoad(l);if(window._re)window._re()}
function renderSvc(){
  var L=li();
  Array.prototype.forEach.call(document.querySelectorAll(".seg div"),function(e){e.classList.toggle("on",e.getAttribute("data-l")===LANG)});
  var q=document.getElementById("quick");if(q){q.innerHTML="";
  QUICK.forEach(function(it){
    var e=el("div","qk");
    e.appendChild(el("div","k",it.k[L]+" ▶"));
    e.appendChild(el("div","n"+(L?" zhf":""),it.n[L]));
    e.onclick=it.go;q.appendChild(e);
  });}
  var g=document.getElementById("topics");g.innerHTML="";
  TOPICS.forEach(function(tp){
    var e=el("div","tp");
    e.appendChild(el("div","n",tp.n[L]));
    e.appendChild(el("div","q"+(L?" zhf":""),tp.tr.k[L]));
    e.onclick=function(){showTopic(tp)};g.appendChild(e);
  });
  var more=el("div","tp more");
  more.appendChild(el("div","n",L?"其他主题":"그 밖의 주제"));
  more.appendChild(el("div","q",OTHER.map(function(t){return t.n[L]}).join(" · ")));
  more.onclick=function(){openOther()};g.appendChild(more);
  if(typeof renderPeople==="function")renderPeople();
  var h1=document.getElementById("hPeople"),h2=document.getElementById("hTopics");
  if(h1)h1.textContent=L?"按人 · 사람별":"사람별";if(h2)h2.textContent=L?"按主题 · 주제별":"주제별";
  tabDraw();
}
/* ---------- 첫 화면: 대화 찾기(사람별 · 주제별 · 중국어 대화) ---------- */
var TAB=ls("svcTab")==="t"?"t":"p";
function tabDraw(){
  var t=document.getElementById("tabs");if(!t)return;var L=li();
  var lab={p:L?"按人":"사람별",t:L?"按主题":"주제별",z:L?"中文对话":"중국어 대화"};
  Array.prototype.forEach.call(t.children,function(e){var k=e.getAttribute("data-t");e.textContent=lab[k];e.classList.toggle("on",k===TAB)});
  var p=document.getElementById("people"),g=document.getElementById("topics");
  if(p)p.style.display=TAB==="p"?"":"none";var zb=document.getElementById("zhbig");if(zb)zb.style.display=TAB==="p"?"":"none";if(g)g.style.display=TAB==="t"?"":"none";
}
function setTab(k){
  if(k==="z"){var z=PEOPLE.filter(function(p){return p.zh})[0];if(!z)return;
    if(LANG!=="zh"){LANG="zh";ls("svcLang","zh");renderSvc();lmdLoad("zh")}showPerson(z);return}
  TAB=k;ls("svcTab",k);tabDraw();var sc=document.getElementById("finder");if(sc)sc.scrollTop=0;
}
function openShow(){
  var L=li(),b=openSheet(L?"给人看":"보여 주기","");window._re=openShow;
  var g=el("div","topics2");
  QUICK.slice(0,4).forEach(function(it){var e=el("div","tp");e.appendChild(el("div","n"+(L?" zhf":""),it.k[L]));e.appendChild(el("div","q"+(L?" zhf":""),it.n[L]));e.onclick=it.go;g.appendChild(e)});
  b.appendChild(g);
}
function openSheet(title,hint){
  document.getElementById("tt").textContent=title;
  document.getElementById("th").textContent=hint||"";
  var b=document.getElementById("tb");b.innerHTML="";b.scrollTop=0;
  document.getElementById("tsheet").classList.add("on");
  return b;
}
function itemRow(it){
  var L=li(),e=el("div","it");
  e.appendChild(el("div","tg "+it.t,TG[it.t][L]));
  e.appendChild(el("div","n"+(it.zh?" zhf":""),it.k));
  e.onclick=function(){openItem(it)};
  return e;
}
function trRow(tp){return itemRow({t:"t",k:tp.tr.k[li()],d:tp.tr.d,zh:LANG==="zh"})}
function showTopic(tp){
  window._re=function(){showTopic(tp)};
  var L=li(),idx=TOPICS.indexOf(tp);
  var b=openSheet(tp.n[L]+(L?"  ·  "+tp.n[0]:""),L?"「爱人如己」附录一 · 经文用 JW Library 打开":"「사람들을 사랑하십시오」 부록 가 · 성구는 JW Library로 열려요");
  sec(b,L?"传单 · 전도지":"새 전도지");
  b.appendChild(trRow(tp));
  var vbox=el("div");vbox.style.display="none";sec(vbox,L?"视频 · 동영상":"동영상");vbox.appendChild(el("div","vgrid"));b.appendChild(vbox);
  topicVideos(tp.vids.concat(),vbox);
  sec(b,L?"你知道吗？":"알고 계셨나요?");
  var tbox=el("div");b.appendChild(tbox);
  function fill(){
    tbox.innerHTML="";
    var start=0;for(var i=0;i<idx;i++)start+=[5,4,4,3,4,3,4,4,3][i];
    var n=[5,4,4,3,4,3,4,4,3][idx],data=LMD[LANG]&&LMD[LANG][idx];
    for(var k=0;k<n;k++){
      var vs=TV[start+k],d=data&&data.items[k],row=truthRow(start+k+1,d,L);
      var cs=el("div","vcs");
      vs.forEach(function(x,ii){
        var lab=(d&&d.r.length===vs.length)?d.r[ii]:vLabel(x);
        var c=el("div","vc"+(L?" zhf":""),lab);c.onclick=function(){openBible(x)};cs.appendChild(c);
      });
      row.appendChild(cs);tbox.appendChild(row);
    }
  }
  fill();
  if(!LMD[LANG])lmdLoad(LANG,function(){if(window._re&&document.getElementById("tsheet").classList.contains("on"))fill()});
  if(tp.it.length){sec(b,L?"更多资料 · 더 보기":"더 보여 주기");tp.it.forEach(function(it){b.appendChild(itemRow(it))})}
}
function openTracts(){
  window._re=openTracts;var L=li();
  var b=openSheet(L?"传单":"새 전도지",L?"中文 · 用 JW Library 打开":"누르면 JW Library에서 열려요");
  TOPICS.forEach(function(tp){b.appendChild(trRow(tp))});
}
function openOther(){
  window._re=openOther;var L=li();
  var b=openSheet(L?"其他主题":"그 밖의 주제","");
  var g=el("div","topics2");b.appendChild(g);
  OTHER.forEach(function(tp){
    var e=el("div","tp");e.appendChild(el("div","n",tp.n[L]));e.appendChild(el("div","q"+(L?" zhf":""),tp.ask[L]));
    e.onclick=function(){showOld(tp)};g.appendChild(e);
  });
}
function showOld(tp){
  window._re=function(){showOld(tp)};var L=li();
  var b=openSheet(tp.n[L]+(L?"  ·  "+tp.n[0]:""),L?"中文 · 经文用 JW Library 打开":"성구를 누르면 JW Library에서 바로 열려요");
  var a=el("div","ask");a.appendChild(el("div","k","이렇게 물어보세요"));a.appendChild(el("div","q"+(L?" zhf":""),tp.ask[L]));b.appendChild(a);
  sec(b,L?"经文 · 성구":"성구");
  var vc=el("div","vcs");tp.v.forEach(function(x){var c=el("div","vc"+(L?" zhf":""),vLabel(x));c.onclick=function(){openBible(x)};vc.appendChild(c)});b.appendChild(vc);
  sec(b,L?"展示 · 보여 주기":"보여 주기");tp.it.forEach(function(it){b.appendChild(itemRow(it))});
}
function closeTopic(){window._re=null;document.getElementById("tsheet").classList.remove("on")}


var OTHER = [
 {n:["부활","复活"], ask:["부활이란 무엇입니까?","什么是复活？"], v:[[43,5,28,29],[44,24,15]],
  it:[{t:"a",k:"부활이란 무엇입니까?",d:"502014163"},
      {t:"a",k:"파수대 2016 제3호 · 죽은 사람이 다시 살아날 것입니다!",d:"2016088"},
      {t:"a",k:"파수대 2014년 11월 · 예수께서 실제로 사람을 부활시키셨습니까?",d:"2014808"}]},
 {n:["세상의 통치자","世界的统治者"], ask:["누가 이 세상을 실제로 지배하고 있을까요?","控制世界的其实是谁？"], v:[[62,5,19],[43,12,31]],
  it:[{t:"t",k:"전도지 · 누가 이 세상을 실제로 지배하고 있을까요?",d:"1102013400"},
      {t:"a",k:"파수대 2014년 5월 · 누가 이 세상을 실제로 통치하고 있습니까?",d:"2014327"},
      {t:"a",k:"파수대 2011년 9월 · 이 세상 배후의 통치자",d:"2011643"}]},
 {n:["지옥","地狱"], ask:["지옥이 실제로 있습니까?","阴间是什么？关于阴间圣经怎么说？"], v:[[21,9,5],[21,9,10],[45,6,23]],
  it:[{t:"a",k:"지옥이 실제로 있습니까?",d:"502013345"},
      {t:"a",k:"어떤 사람들이 지옥에 갑니까?",d:"502013346"},
      {t:"a",k:"불못이란 무엇입니까?",d:"502014162"},
      {t:"a",k:"파수대 2009년 11월 · 오류 2: 악인은 지옥에서 고통을 당한다",d:"2009802"}]},
 {n:["하늘과 땅","天上和地上"], ask:["누가 하늘에 갑니까?","谁会到天上去？"], v:[[19,37,29],[19,115,16],[40,5,5]],
  it:[{t:"a",k:"누가 하늘에 갑니까?",d:"502016215"},
      {t:"a",k:"파수대 2013년 11월 · 누가 하늘에 가며, 왜 갑니까?",d:"2013810"},
      {t:"a",k:"깨어라 2016 제1호 · 하늘이란 무엇입니까?",d:"102016006"},
      {t:"a",k:"지구는 언젠가 멸망될 것입니까?",d:"502018126"}]},
 {n:["삼위일체","三位一体"], ask:["하느님은 삼위일체입니까?","上帝是个三位一体的神吗？"], v:[[43,14,28],[43,17,3],[5,6,4]],
  it:[{t:"a",k:"하느님은 삼위일체입니까?",d:"502012486"},
      {t:"a",k:"파수대 2009년 4월 · 예수는 하느님인가?",d:"2009250"},
      {t:"a",k:"파수대 2009년 11월 · 오류 4: 하느님은 삼위일체이다",d:"2009804"},
      {t:"a",k:"깨어라 2013년 8월 · 삼위일체를 믿어야 하는가?",d:"102013286"}]},
 {n:["고문 기둥","苦刑柱"], ask:["예수는 십자가에 달려 죽으셨습니까?","耶稣是死在十字架上吗？"], v:[[44,5,30]],
  it:[{t:"a",k:"예수는 십자가에 달려 죽으셨습니까?",d:"502013284"},
      {t:"a",k:"여호와의 증인은 숭배에서 왜 십자가를 사용하지 않습니까?",d:"502013309"},
      {t:"a",k:"깨어라 2017 제2호 · 성경의 견해",d:"102017051"},
      {t:"a",k:"파수대 2011년 3월 · 예수께서는 실제로 어떻게 처형되셨는가?",d:"2011170"}]},
 {n:["수혈","输血"], ask:["성경은 수혈에 대해 무엇이라고 말합니까?","关于输血，圣经怎么说？"], v:[[44,15,28,29],[1,9,4]],
  it:[{t:"a",k:"성경은 수혈에 대해 무엇이라고 말합니까?",d:"502013147"},
      {t:"a",k:"여호와의 증인은 왜 수혈을 받지 않습니까?",d:"502013211"},
      {t:"a",k:"깨어라 2012년 9월 · 수혈 대체 치료",d:"102012331"},
      {t:"a",k:"수혈에 대한 의사들의 최신 견해",d:"502014134"}]},
 {n:["크리스마스","圣诞节"], ask:["성경에서는 크리스마스에 대해 무엇이라고 말합니까?","关于圣诞节，圣经怎么说？"], v:[[43,4,23,24]],
  it:[{t:"a",k:"성경에서는 크리스마스에 대해 무엇이라고 말합니까?",d:"502013126"},
      {t:"a",k:"예수께서는 언제 태어나셨습니까?",d:"502013124"},
      {t:"a",k:"여호와의 증인이 크리스마스를 지키지 않는 이유",d:"502013149"},
      {t:"a",k:"파수대 2015년 12월 · 크리스마스 관습에 무슨 문제가 있습니까?",d:"2015890"}]},
 {n:["전쟁","战争"], ask:["여호와의 증인이 전쟁에 참여하지 않는 이유는 무엇입니까?","为什么耶和华见证人不参战？"], v:[[19,46,9],[23,2,4]],
  it:[{t:"a",k:"여호와의 증인이 전쟁에 참여하지 않는 이유",d:"502013257"},
      {t:"a",k:"깨어라 · 성경의 견해 – 전쟁",d:"102017167"},
      {t:"a",k:"전쟁에 대한 하느님의 생각 – 우리 시대",d:"2015807"}]},
 {n:["과학과 성경","科学与圣经"], ask:["성경은 과학적으로 정확합니까?","圣经与科学一致吗？"], v:[[18,26,7],[23,40,22]],
  it:[{t:"a",k:"성경은 과학적으로 정확합니까?",d:"502014236"},
      {t:"a",k:"파수대 2018 제1호 · 성경은 시대에 뒤처지는가, 앞서는가?",d:"2018029"},
      {t:"a",k:"깨어라 2007년 11월 · 과학적 정확성",d:"102007406"}]},
 {n:["계시록","启示录"], ask:["계시록은 어떤 책입니까?","启示录——有什么含意？"], v:[[66,1,1]],
  it:[{t:"a",k:"계시록은 어떤 책입니까?",d:"502014129"},
      {t:"a",k:"묵시록의 네 기사",d:"2017086"},
      {t:"a",k:"666의 뜻",d:"502014147"},
      {t:"a",k:"큰 바빌론",d:"502015210"}]},
 {n:["방문하는 이유","为什么传道"], ask:["여호와의 증인이 집집을 방문하는 이유는 무엇입니까?","为什么耶和华见证人要挨家挨户地传道？"], v:[[40,24,14],[40,28,19,20]],
  it:[{t:"a",k:"여호와의 증인이 집집을 방문하는 이유",d:"502012464"},
      {t:"a",k:"이미 종교를 갖고 있는 사람들을 방문하는 이유",d:"502012465"},
      {t:"a",k:"'관심이 없다'고 말한 사람들을 왜 다시 찾아갑니까?",d:"502016230"},
      {t:"a",k:"사람들에게 종교를 바꾸라고 압력을 가합니까?",d:"502015167"}]}
];


/* ---------- 사람별 ----------
   문장·성구는 모두 「사람들을 사랑하십시오」 부록 가(번호), 전도지·동영상은 jw.org 그대로.
   어떤 번호를 고를지만 여기서 정함 — 바꾸고 싶으면 t:[번호] 만 고치면 됨            */
var TCOUNT=[5,4,4,3,4,3,4,4,3];
function truthPos(n){var i=n-1;for(var t=0;t<TCOUNT.length;t++){if(i<TCOUNT[t])return [t,i];i-=TCOUNT[t]}return [0,0]}
var TRK={ftr:0,fam:1,god:2,pry:3,jss:4,kng:5,sfr:6,dth:7,rlg:8};
var PEOPLE = [
 {n:["중국어 대화","中文"], zh:true, tr:["fam","ftr","pry"], t:[13,14,26,6,5],
  vids:["pub-whbs_1_VIDEO","pub-whkh_1_VIDEO","pub-wsb_2_VIDEO","pub-t-famv_1_VIDEO"], it:[{t:"s",k:"「행복한 삶」 1과 · 성경이 어떻게 도움이 됩니까?",d:"1102021201"}]},
 {n:["불교 신자","佛教徒"], tr:["god","dth"], t:[10,11,13,28,30], vids:["pub-t-godv_1_VIDEO","pub-imv_1_VIDEO"], it:[]},
 {n:["교회 다니는 사람","去教会的人"], tr:["rlg","kng"], t:[32,34,10,20,21], vids:[], it:[]},
 {n:["종교 없는 사람","没有宗教信仰的人"], tr:["jss","ftr"], t:[11,17,1,5], vids:["pub-wsb_2_VIDEO","pub-imv_1_VIDEO"], it:[]},
 {n:["어르신","老人家"], tr:["ftr","dth"], t:[4,5,30,31], vids:["pub-imv_4_VIDEO"], it:[]},
 {n:["학생·청소년","学生·青少年"], tr:["jss","fam"], t:[9,17,14,11], vids:["pub-wsb_2_VIDEO"], it:[]},
 {n:["바쁜 직장인","忙碌的上班族"], tr:["jss","fam"], t:[17,16,23], vids:["pub-wsb_2_VIDEO"], it:[]},
 {n:["가족을 잃은 사람","失去亲人的人"], tr:["dth"], t:[28,29,30,31], vids:["docid-501100047_1_VIDEO","pub-imv_4_VIDEO"], it:[]},
 {n:["아프거나 힘든 사람","生病或痛苦的人"], tr:["sfr","pry"], t:[24,26,27,13,4], vids:["pub-t-sfrv_1_VIDEO"], it:[]}
];
function renderPeople(){
  var g=document.getElementById("people");if(!g)return;var L=li();g.innerHTML="";
  PEOPLE.forEach(function(p){
    if(p.zh&&document.getElementById("tabs"))return;   /* 중국어 대화는 위 탭으로 */
    var e=el("div","pp"+(p.zh?" zhp":""));
    e.appendChild(el("div","n",p.n[L]));
    if(p.zh&&!L)e.appendChild(el("div","q zhf",p.n[1]));
    e.onclick=function(){if(p.zh&&LANG!=="zh"){LANG="zh";ls("svcLang","zh");renderSvc();lmdLoad("zh")}showPerson(p)};
    g.appendChild(e);
  });
}
function showPerson(p){
  window._re=function(){showPerson(p)};var L=li();
  /* 보여 줄 때 상대가 보는 화면 — 사람 구분 이름은 안 보이게 */
  var b=openSheet(TOPICS[TRK[p.tr[0]]].tr.k[L],"");
  sec(b,L?"传单 · 전도지":"전도지");
  p.tr.forEach(function(k){b.appendChild(trRow(TOPICS[TRK[k]]))});
  var vbox=el("div");vbox.style.display="none";sec(vbox,L?"视频 · 동영상":"동영상");vbox.appendChild(el("div","vgrid"));b.appendChild(vbox);
  topicVideos(p.vids.concat(),vbox);
  sec(b,L?"你知道吗？":"알고 계셨나요?");
  var tbox=el("div");b.appendChild(tbox);
  function fill(){
    tbox.innerHTML="";
    p.t.forEach(function(n){
      var pos=truthPos(n),d=LMD[LANG]&&LMD[LANG][pos[0]]&&LMD[LANG][pos[0]].items[pos[1]],vs=TV[n-1],row=truthRow(n,d,L);
      var cs=el("div","vcs");
      vs.forEach(function(x,ii){
        var lab=(d&&d.r.length===vs.length)?d.r[ii]:vLabel(x);
        var c=el("div","vc"+(L?" zhf":""),lab);c.onclick=function(){openBible(x)};cs.appendChild(c);
      });
      row.appendChild(cs);tbox.appendChild(row);
    });
  }
  fill();
  if(!LMD[LANG])lmdLoad(LANG,function(){if(document.getElementById("tsheet").classList.contains("on"))fill()});
  if(p.it.length){sec(b,L?"更多资料 · 더 보기":"더 보여 주기");p.it.forEach(function(it){b.appendChild(itemRow(it))})}
}
