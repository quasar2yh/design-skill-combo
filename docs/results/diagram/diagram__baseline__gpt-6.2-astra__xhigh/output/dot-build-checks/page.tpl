<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f7f8f5">
<title>주문 처리 아키텍처 · 한끼배달</title>
<style>
:root{color-scheme:light;--ink:#1e3027;--muted:#637369;--green:#22745a;--line:#d8dfd7;--paper:#f7f8f5;font-family:Arial,"Apple SD Gothic Neo","Malgun Gothic","맑은 고딕",sans-serif;color:var(--ink);background:var(--paper);font-synthesis:none}
*{box-sizing:border-box}body{margin:0}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,[role=button]:focus-visible{outline:3px solid #29785b;outline-offset:3px}button:disabled{opacity:.32;cursor:default}.symbols{position:absolute;width:0;height:0;overflow:hidden;pointer-events:none}.icon{display:inline-block;vertical-align:middle;flex-shrink:0;fill:none}.mono,.stat b,.step-no,.zoom-read,.detail-index,.kicker,.foot-key{font-family:Consolas,"SFMono-Regular","Liberation Mono",monospace;font-variant-numeric:tabular-nums}button{border:0;background:none}.shell{max-width:1800px;margin:0 auto;padding-inline:clamp(18px,3.55vw,68px)}.mast{height:64px;border-bottom:1px solid #d8dfd7;background:#fff}.mast .shell{height:100%;display:flex;align-items:center;justify-content:space-between}.identity,.mast-right,.doc-path,.print,.counts,.hero,.board-head,.head-left,.head-tools,.seg,.zoom,.guide,.guide-steps,.guide-title,.step,.section-name,.readout,.foot-note,.foot-key,.detail-controls,.detail-text,.modal-top{display:flex;align-items:center}.identity{gap:10px}.brand-icon{width:34px;height:34px;border-radius:10px;background:#247657;color:#fff;display:grid;place-items:center}.brand-name{font-size:21px;font-weight:800;letter-spacing:-1.6px}.identity .divide{height:18px;width:1px;background:var(--line);margin:0 5px}.doc-path{gap:9px;font-size:13px;color:#606d66;letter-spacing:-.35px}.doc-path .icon{color:#9ba7a0}.print{gap:8px;padding:8px 13px;border:1px solid #d6ded7;border-radius:7px;font-size:12px;font-weight:650;background:white;color:#4f6056}.print:hover,.tool:hover,.zoom button:hover{background:#f0f4ef}.hero{justify-content:space-between;gap:24px;padding:29px 0 25px}.hero h1{font-size:clamp(31px,3vw,49px);line-height:1.25;letter-spacing:-2.8px;margin:0;font-weight:780;color:#1e3025}.hero p{font-size:14px;color:#69776c;line-height:1.6;margin:9px 0 0;letter-spacing:-.3px}.counts{gap:0;flex-shrink:0}.stat{display:grid;gap:4px;padding:0 clamp(12px,1.7vw,30px);border-left:1px solid #d9ded5}.stat:first-child{border:0}.stat:last-child{padding-right:2px}.stat b{font-size:30px;line-height:1;letter-spacing:-2px;font-weight:550;color:#304d39}.stat span{color:#748074;letter-spacing:-.3px;font-size:12px}
.board{background:white;border:1px solid #cdd7ce;border-radius:14px;overflow:hidden;box-shadow:0 4px 15px #223b2406}.board-head{justify-content:space-between;flex-wrap:wrap;padding:13px 20px;gap:12px;border-bottom:1px solid var(--line)}.head-left,.head-tools{gap:16px}.section-name{gap:9px}.section-name>.icon{color:#377957}.section-name h2{margin:0;font-size:16px;font-weight:750;letter-spacing:-.8px}.seg{padding:3px;border:1px solid #dce3da;background:#f5f7f3;border-radius:8px;gap:2px}.seg button{font-size:12px;font-weight:650;color:#68766a;letter-spacing:-.2px;padding:6px 12px;border-radius:5px;white-space:nowrap}.seg button[aria-pressed=true]{color:white;background:#2d5941;box-shadow:0 1px 3px #1835221a}.seg button:not([aria-pressed=true]):hover{background:#e9eee7}.head-tools{gap:9px}.zoom{height:32px;border:1px solid #d8dfd7;border-radius:7px;overflow:hidden}.zoom button{width:31px;height:100%;padding:0;display:grid;place-items:center}.zoom .zoom-read{width:51px;font-size:12px;font-weight:650}.tool{height:32px;width:34px;border:1px solid #d8dfd7;border-radius:7px;padding:0;display:grid;place-items:center}.guide{padding:12px 20px;min-height:52px;border-bottom:1px solid #dbe2d9;gap:19px;background:#fcfdfa}.guide-title{white-space:nowrap;gap:7px;font-size:12px;font-weight:700;color:#4d6454;padding-right:17px;border-right:1px solid #dae1d9}.guide-steps{justify-content:space-between;flex:1;gap:2px}.guide-steps>.icon{color:#a9b5aa}.step{gap:6px;white-space:nowrap;font-size:12.8px;font-weight:650;letter-spacing:-.4px;padding:3px 4px;border-radius:6px}.step-no{font-size:11px;letter-spacing:0;background:#e6eee5;color:#487451;padding:4px;border-radius:4px;line-height:1;font-weight:750}.step:hover{background:#e8f0e7}.step[aria-pressed=true]{color:#1d6447;background:#e5f0e5}.step[aria-pressed=true] .step-no{background:#35784f;color:#fff}.fail-guide .guide-steps{justify-content:flex-start;gap:18px}.fail-guide .step-no{background:#f8e1d8;color:#91483c}.fail-guide .step[aria-pressed=true]{background:#fae6df;color:#923e30}.fail-guide .step[aria-pressed=true] .step-no{background:#a7503e;color:#fff}
.readout{justify-content:space-between;gap:15px;padding:12px 20px;background:#ecf4ed;border-bottom:1px solid #cddfcf}.detail-text{gap:12px;align-items:baseline}.detail-index{font-size:13px;font-weight:bold;color:#32744d}.detail-text strong{font-size:14px;white-space:nowrap}.detail-text p{margin:0;font-size:13px;color:#475c50;line-height:1.7;word-break:keep-all}.detail-controls{gap:4px}.detail-controls button{width:25px;height:26px;padding:0;display:grid;place-items:center;border-radius:4px}.detail-controls button:hover{background:#dfe9dd}.prev .icon{transform:rotate(180deg)}.board[data-mode=fail] .readout{background:#fcf1ec;border-color:#e9cfc5}.board[data-mode=fail] .detail-index{color:#a75440}
.viewport{overflow:auto;overscroll-behavior-x:contain;background-color:#fcfdfa;background-image:radial-gradient(#b5c3b58c .72px,transparent .88px);background-size:13px 13px;scrollbar-color:#bdcabb #edf2eb;position:relative}.drawing{width:100%;min-width:1050px}.drawing>svg{display:block;width:100%;height:auto;overflow:visible;font-family:Arial,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}.item{transition:opacity .15s ease}.item.muted{opacity:.21}.item.suppressed{opacity:.08}.component{cursor:pointer}.component:hover .frame,.component:focus-visible .frame{stroke:#498464;stroke-width:2.4px}.component[data-key^=t]:hover .frame,.component[data-key^=t]:focus-visible .frame{stroke:#8a62af}.component[data-key=f2]:hover .frame{stroke:#b36755}.component:focus{outline:none}.board-foot{display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding:11px 20px;font-size:11.8px;color:#738073;gap:15px}.foot-note{gap:7px}.foot-key{gap:6px;font-family:inherit;font-size:11.5px}.foot-key i{width:19px;height:1.5px;background:#71858b;display:inline-block}.bottom-space{height:32px}.board:fullscreen{border:0;border-radius:0;width:100vw;height:100vh;display:flex;flex-direction:column}.board:fullscreen .viewport{flex:1;min-height:0}.board:fullscreen .board-head,.board:fullscreen .guide,.board:fullscreen .board-foot{flex-shrink:0}
dialog{color:var(--ink);width:min(465px,calc(100vw - 32px));padding:24px;border:1px solid #c6d4c7;border-radius:16px;box-shadow:0 18px 70px #1d322731}dialog::backdrop{background:#1d302638;backdrop-filter:blur(2px)}.modal-top{justify-content:space-between;gap:20px}.modal-kind{color:#467558;font-weight:700;font-size:12px}.modal-close{display:grid;place-items:center;width:29px;height:29px;background:#f2f5f0;border-radius:7px}dialog h2{font-size:25px;line-height:1.45;letter-spacing:-1.1px;margin:13px 0 12px}dialog p{color:#56665b;font-size:15px;line-height:1.9;margin:0;word-break:keep-all}[hidden]{display:none!important}
@media(min-width:1650px){.hero{padding:40px 0 32px}.hero p{font-size:16px}.guide{min-height:58px}.step{font-size:14px}.section-name h2{font-size:18px}}
@media(max-width:1050px){.shell{padding-inline:19px}.guide{gap:8px;padding-inline:12px}.guide-title{padding-right:10px}.step{font-size:12px;gap:4px}.stat{padding-inline:15px}.detail-text{display:block}.detail-text strong{margin-left:8px}.detail-text p{margin-top:4px}.drawing{min-width:1060px}}
@media(max-width:760px){.mast{height:54px}.brand-name{font-size:18px}.doc-path{font-size:11px}.doc-path .icon,.doc-end{display:none}.shell{padding-inline:12px}.hero{padding:22px 3px 18px;align-items:flex-start;flex-direction:column;gap:15px}.hero h1{font-size:32px;letter-spacing:-2px}.hero p{font-size:13px;margin-top:6px}.counts{width:100%}.stat{display:flex;align-items:center;gap:7px;padding:0 12px}.stat:first-child{padding-left:0}.stat b{font-size:17px;letter-spacing:-1px}.stat span{font-size:11px}.board-head{padding:10px 12px;gap:8px}.head-left{display:contents}.section-name{order:0}.head-tools{order:1;margin-left:auto}.seg{order:2;justify-content:center;flex-basis:100%}.seg button{flex:1}.guide{align-items:flex-start;flex-direction:column;gap:5px;padding:9px 12px}.guide-title{border:0;font-size:11px}.guide-steps{max-width:100%;overflow-x:auto;justify-content:flex-start;gap:6px;padding:3px 0}.step{flex-shrink:0}.readout{padding:9px 12px}.board-foot{padding:9px 12px;font-size:11px}.foot-key{display:none}.drawing{min-width:1060px}.print{font-size:11px;padding:7px 9px}.detail-controls{align-self:flex-start}.brand-icon{width:30px;height:30px}.board{border-radius:10px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
@page{size:A3 landscape;margin:8mm}
@media print{body,.mast{background:#fff}.shell{max-width:none;padding:0}.mast{height:34px}.brand-icon{width:24px;height:24px}.brand-name{font-size:16px}.mast-right,.head-tools,.seg,.readout,.board-foot,.bottom-space,dialog{display:none!important}.hero{padding:9px 0}.hero h1{font-size:25px}.hero p{font-size:11px;margin-top:2px}.stat b{font-size:20px}.stat span{font-size:10px}.board{border-radius:6px;box-shadow:none;break-inside:avoid}.board-head{padding:5px 15px}.guide{min-height:0;padding:5px 13px}.guide-steps{overflow:visible}.guide.norm-guide{display:flex!important}.fail-guide{display:none!important}.step{font-size:11px}.viewport{overflow:visible!important;max-height:none!important;background:#fff}.drawing{min-width:0!important;width:100%!important}.item{opacity:1!important}.step[aria-pressed=true]{background:transparent}.step[aria-pressed=true] .step-no{color:#487451;background:#e6eee5}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
@media print{.drawing>svg{width:100%;height:222mm}}
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" class="symbols" aria-hidden="true"><defs>{{DEFS}}</defs></svg>
<header class="mast"><div class="shell"><div class="identity"><span class="brand-icon">{icon:bowl:25}</span><span class="brand-name">한끼배달</span><span class="divide"></span><span class="doc-path">엔지니어링 {icon:right:11}<span class="doc-end">시스템 설계</span></span></div><div class="mast-right"><button class="print" id="print">{icon:print:15} 문서 인쇄</button></div></div></header>
<main class="shell"><header class="hero"><div><h1>주문 처리 아키텍처</h1><p>주문 생성부터 배달 완료와 정산까지, 한 건의 주문이 거치는 서비스와 이벤트</p></div><div class="counts" aria-label="구성 요약"><div class="stat"><b>03</b><span>클라이언트</span></div><div class="stat"><b>07</b><span>마이크로서비스</span></div><div class="stat"><b>05</b><span>주요 토픽</span></div></div></header>
<section class="board" id="board" data-mode="all" aria-labelledby="board-title">
<div class="board-head"><div class="head-left"><div class="section-name">{icon:network:19}<h2 id="board-title">시스템 구성도</h2></div><div class="seg" aria-label="흐름 표시" role="group"><button data-mode="all" aria-pressed="true">전체 보기</button><button data-mode="normal" aria-pressed="false">정상 흐름</button><button data-mode="fail" aria-pressed="false">실패 경로</button></div></div><div class="head-tools"><div class="zoom"><button id="zminus" aria-label="축소" title="축소">{icon:minus:14}</button><button id="zreset" class="zoom-read" aria-label="기본 배율로 복원" title="기본 배율로 복원">100%</button><button id="zplus" aria-label="확대" title="확대">{icon:plus:14}</button></div><button class="tool" id="full" title="전체 화면" aria-label="전체 화면">{icon:full:15}</button></div></div>
<div class="guide norm-guide"><span class="guide-title">{icon:route:15}주문 흐름</span><div class="guide-steps">{{STEPS}}</div></div>
<div class="guide fail-guide" hidden><span class="guide-title">{icon:branch:15}보상 흐름</span><div class="guide-steps"><button class="step" data-failure="1" aria-pressed="false"><span class="step-no">F1</span>결제 실패</button><button class="step" data-failure="2" aria-pressed="false"><span class="step-no">F2</span>배차 타임아웃</button></div></div>
<div class="readout" id="readout" hidden><div class="detail-text" role="status" aria-live="polite"><span class="detail-index" id="index"></span><strong id="detail-title"></strong><p id="detail-copy"></p></div><div class="detail-controls"><button class="prev" id="prev" aria-label="이전 단계" title="이전 단계">{icon:right:14}</button><button id="next" aria-label="다음 단계" title="다음 단계">{icon:right:14}</button><button id="clear" aria-label="단계 선택 해제" title="단계 선택 해제">{icon:close:14}</button></div></div>
<div class="viewport" id="viewport" tabindex="0" aria-label="시스템 아키텍처 다이어그램"><div class="drawing" id="drawing">{{MAP}}</div></div>
<div class="board-foot"><span class="foot-note">{icon:cursor:14}구성 요소를 선택하면 처리 내용과 역할을 확인할 수 있습니다.</span><span class="foot-key"><i></i> 저장소 읽기·쓰기</span></div>
<dialog id="modal" aria-labelledby="modal-title"><div class="modal-top"><span class="modal-kind" id="modal-kind"></span><button class="modal-close" id="modal-close" aria-label="닫기">{icon:close:15}</button></div><h2 id="modal-title"></h2><p id="modal-copy"></p></dialog>
</section><div class="bottom-space"></div></main>
<script>
'use strict';
const nodeDetails={{DATA}};
const journey={{STEPDATA}};
const failures=[['결제 실패','PG가 승인을 거절하면 결제 서비스가 보상 트랜잭션을 요청합니다. 주문 서비스는 결제 대기 주문을 취소 상태로 변경합니다.'],['배차 타임아웃','라이더 미배정 상태에서 기한 내 재시도합니다. 타임아웃이 확정되면 주문을 취소하고 결제 서비스가 PG를 통해 고객에게 환불합니다.']];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
let mode='all',selected=0,scale=100;
function showFlow(nextMode,step=0){
  mode=nextMode;selected=step;
  const fail=mode==='fail';
  $('#board').dataset.mode=mode;
  $$('.seg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  $('.norm-guide').hidden=fail;$('.fail-guide').hidden=!fail;
  $$('.step').forEach(b=>b.setAttribute('aria-pressed',String(!!step && Number(fail?b.dataset.failure:b.dataset.step)===step)));
  $$('.item').forEach(node=>{
    const match=fail?node.dataset.fail:node.dataset.steps;
    const active=mode==='all'||(step?match.split(' ').includes(String(step)):!!match);
    node.classList.toggle('muted',!active);
    node.classList.toggle('suppressed',mode==='normal'&&!node.dataset.steps);
  });
  $('#readout').hidden=!step;
  if(step){
    const rows=fail?failures:journey;
    $('#index').textContent=fail?'F'+step:String(step).padStart(2,'0');
    $('#detail-title').textContent=rows[step-1][0];$('#detail-copy').textContent=rows[step-1][1];
    $('#prev').disabled=step===1;$('#next').disabled=step===rows.length;
  }
}
$$('.seg button').forEach(b=>b.addEventListener('click',()=>showFlow(b.dataset.mode)));
$$('[data-step]').forEach(b=>b.addEventListener('click',()=>showFlow('normal',Number(b.dataset.step))));
$$('[data-failure]').forEach(b=>b.addEventListener('click',()=>showFlow('fail',Number(b.dataset.failure))));
$('#prev').onclick=()=>showFlow(mode,selected-1);$('#next').onclick=()=>showFlow(mode,selected+1);$('#clear').onclick=()=>showFlow(mode);
function setZoom(value){
  scale=Math.min(200,Math.max(50,value));
  const base=Math.max($('#viewport').clientWidth,window.innerWidth<=1050?1060:1050);
  const drawing=$('#drawing');drawing.style.minWidth='0';drawing.style.width=Math.round(base*scale/100)+'px';
  $('#zreset').textContent=scale+'%';$('#zminus').disabled=scale===50;$('#zplus').disabled=scale===200;
}
$('#zminus').onclick=()=>setZoom(scale-25);$('#zplus').onclick=()=>setZoom(scale+25);$('#zreset').onclick=()=>{setZoom(100);$('#viewport').scrollLeft=0;};
const viewport=$('#viewport');let lastWidth=0;
new ResizeObserver(()=>{if(viewport.clientWidth!==lastWidth){lastWidth=viewport.clientWidth;setZoom(scale);}}).observe(viewport);
$('#print').onclick=()=>window.print();
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen();}else{await $('#board').requestFullscreen();}};
document.addEventListener('fullscreenchange',()=>{const label=document.fullscreenElement?'전체 화면 종료':'전체 화면';$('#full').setAttribute('aria-label',label);$('#full').title=label;});
const modal=$('#modal');
function openComponent(key){
  const [kind,title,copy]=nodeDetails[key];$('#modal-kind').textContent=kind;$('#modal-title').textContent=title;$('#modal-copy').textContent=copy;modal.showModal();
}
$$('.component').forEach(node=>{node.addEventListener('click',()=>openComponent(node.dataset.key));node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openComponent(node.dataset.key);}});});
$('#modal-close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
</script>
</body>
</html>
