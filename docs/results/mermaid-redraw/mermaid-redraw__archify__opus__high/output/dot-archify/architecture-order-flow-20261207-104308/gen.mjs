import fs from 'node:fs';
const N = [
 ['A','앱에서 주문하기','backend','start'],['B','쿠폰 있음?','cloud','decision'],['C','쿠폰 적용','backend'],['D','결제 요청','backend'],
 ['E','PG 승인?','cloud','decision'],['F','order.created 발행','messagebus'],['G','결제 실패 안내','security','failure'],['H','주문 취소','security','stop'],
 ['I','사장님 태블릿 알림','backend'],['J','5분 안에 수락?','cloud','decision'],['K','조리 시작','backend'],['L','자동 취소 + 환불','security','stop'],['M','조리 완료','backend'],
 ['N','배차 요청','backend'],['O','라이더 수락?','cloud','decision'],['P','rider.assigned 발행','messagebus'],['Q','다음 후보에게 제안','security','waiting'],['R','배차 실패','security','failure'],
 ['S','가게 도착','backend'],['T','픽업','backend'],['U','배달 완료','backend','success'],['V','delivery.completed 발행','messagebus']];
const ok='emphasis', bad='security';
const E = [
 ['A','B','',ok],['B','C','예',ok],['B','D','아니오',ok],['C','D','',ok],['D','E','',ok],
 ['E','F','승인',ok],['E','G','거절',bad],['G','D','',bad],['E','H','3회 거절',bad],
 ['F','I','',ok],['I','J','',ok],['J','K','수락',ok],['J','L','거절/무응답',bad],['K','M','',ok],
 ['F','N','',ok],['N','O','',ok],['O','P','수락',ok],['O','Q','30초 무응답',bad],['Q','O','',bad],['O','R','10분 초과',bad],['R','L','',bad],
 ['P','S','',ok],['M','S','',ok],['S','T','',ok],['T','U','',ok],['U','V','',ok],['L','V','',bad]];
const grid = JSON.parse(process.argv[2]||'null');
const comps = N.map(([id,label,type,icon])=>{const c={id,type,label}; if(icon) c.icon=icon; if(grid&&grid[id]){c.row=grid[id][0];c.col=grid[id][1];} return c;});
const conns = E.map(([f,t,l,v])=>{const c={id:`${f}-${t}`,from:f,to:t,variant:v}; if(l) c.label=l; return c;});
const doc = {schema_version:1,diagram_type:'architecture',
 meta:{title:'한끼배달 주문 처리 흐름',locale:'ko',quality_profile:process.argv[3]||'showcase',
  output:'.archify/architecture-order-flow-20261207-104308/order-flow.html',
  legend:{entries:{backend:{label:'정상 흐름 단계'},cloud:{label:'분기 판단'},messagebus:{label:'이벤트 발행'},security:{label:'실패·취소 흐름 단계'}}}},
 layout: grid? JSON.parse(process.argv[4]) : {mode:'auto'},
 components:comps,
 boundaries:[
  {kind:'region',label:'고객',wraps:['A','B','C','D']},
  {kind:'region',label:'결제',wraps:['E','F','G','H']},
  {kind:'region',label:'가게',wraps:['I','J','K','L','M']},
  {kind:'region',label:'배달',wraps:['N','O','P','Q','R','S','T','U']}],
 connections:conns,
 cards:[{dot:'emerald',title:'정상 흐름',items:['실선 강조 화살표: 주문 → 결제 승인 → 조리·배차 → 배달 완료']},
  {dot:'rose',title:'실패·취소 흐름',items:['붉은 화살표: 결제 거절, 가게 거절/무응답, 라이더 무응답·배차 실패']},
  {dot:'violet',title:'이벤트 발행',items:['order.created · rider.assigned · delivery.completed']}]};
fs.writeFileSync('candidate.json', JSON.stringify(doc,null,2));
console.log(N.length, E.length);
