from pathlib import Path
from html import escape
import json

out = Path('index.html')

icons = {
  'bowl': '<path d="M3 11h19c-.8 5.6-4.1 8.5-9.6 8.5C7.2 19.5 4 16.6 3 11Z" fill="currentColor" stroke="none"/><path d="M7 7.3h10M11 4h9M9 21h7"/>',
  'print':'<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z"/><path d="M16.5 11h.5"/>',
  'layers':'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  'network':'<rect x="8" y="2" width="8" height="6" rx="1.4"/><rect x="2" y="16" width="7" height="6" rx="1.4"/><rect x="15" y="16" width="7" height="6" rx="1.4"/><path d="M12 8v4M5.5 16v-4h13v4"/>',
  'phone':'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 5h4m-3.5 14h3"/>',
  'tablet':'<rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="M17.8 4v16m2-9v2"/>',
  'bike':'<circle cx="5" cy="17" r="3.5"/><circle cx="19" cy="17" r="3.5"/><path d="m5 17 5-9 5 9H5m10-13h3l1 13M7 8h5"/>',
  'gate':'<path d="M4 20V6l7-3v17m3-15h5v15M2 20h20M8 9v4"/>',
  'shield':'<path d="M12 2.5 20 6v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  'store':'<path d="M4 10v10h16V10M2.5 9l2-6h15l2 6M2.5 9c0 4 4.8 4 4.8 0 0 4 4.7 4 4.7 0 0 4 4.7 4 4.7 0 0 4 4.8 4 4.8 0M8 20v-6h5v6"/>',
  'receipt':'<path d="m5 2 2.3 1.5L9.6 2 12 3.5 14.4 2l2.3 1.5L19 2v20l-2.3-1.5-2.3 1.5-2.4-1.5L9.6 22l-2.3-1.5L5 22zM8.5 8h7m-7 4h7m-7 4h4"/>',
  'card':'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h5"/>',
  'db':'<ellipse cx="12" cy="5" rx="8.5" ry="3.5"/><path d="M3.5 5v13c0 4.7 17 4.7 17 0V5M3.5 11.5c0 4.7 17 4.7 17 0"/>',
  'event':'<circle cx="7" cy="4" r="2.3"/><circle cx="7" cy="12" r="3"/><circle cx="7" cy="20" r="2.3"/><circle cx="18" cy="7" r="2.3"/><circle cx="18" cy="17" r="2.3"/><path d="M7 6.5V9m0 6v2.5m3-7L16 8m-6 5.5 6 2.5"/>',
  'pin':'<path d="M19 10c0 5.5-7 12-7 12S5 15.5 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  'route':'<circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="5" r="2.5"/><path d="M5 15.5V8a3 3 0 0 1 6 0v8a3 3 0 0 0 6 0v-4"/>',
  'ledger':'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h1m5 0h2m-8 4h1m5 0h2m-8 4h1"/>',
  'bell':'<path d="M4 17h16l-2.3-3V10a5.7 5.7 0 0 0-11.4 0v4zM9.7 20a2.6 2.6 0 0 0 4.6 0M12 2v2"/>',
  'globe':'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  'cloud':'<path d="M7 18a5 5 0 1 1 0-10 6.5 6.5 0 0 1 12.2 1.5A4.3 4.3 0 0 1 18.5 18Z"/>',
  'plug':'<path d="m8 5 3 3m3-8 3 3m-6 1 7 7m-9-5-3 3a4 4 0 0 0 6 6l3-3M7 15l-4 4" transform="translate(1 2)"/>',
  'map':'<path d="m2.5 5.5 6-3 7 3 6-3v16l-6 3-7-3-6 3zm6-3v16m7-13v16"/>',
  'message':'<path d="M3 4h18v13H9l-6 5zM7 8h10M7 12h7"/>',
  'bank':'<path d="m2 8 10-6 10 6H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20"/>',
  'warehouse':'<path d="m2 9 10-6 10 6v12H2zM7 21V11h10v10M7 14h10M7 17h10"/>',
  'full':'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  'minus':'<path d="M5 12h14"/>', 'plus':'<path d="M5 12h14M12 5v14"/>',
  'right':'<path d="m9 5 7 7-7 7"/>', 'close':'<path d="m6 6 12 12M18 6 6 18"/>',
  'flag':'<path d="M4 22V3c6-4 10 4 16 0v11c-6 4-10-4-16 0"/>',
  'retry':'<path d="M4 10a8 8 0 1 1 1 9M4 4v6h6"/>',
  'cursor':'<path d="m5 3 14 10-7 1.5L9 21z"/>',
  'branch':'<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="6" r="2"/><path d="M6 7v10m0-1c0-6 12-2 12-8"/>',
}
def sym(name, x, y, size, color):
    return f'<use href="#i-{name}" x="{x}" y="{y}" width="{size}" height="{size}" style="color:{color}"/>'
def icon(name, size=18):
    return f'<svg class="icon" width="{size}" height="{size}" aria-hidden="true"><use href="#i-{name}"/></svg>'
def txt(x, y, s, size=15, color='#263c38', weight=500, anchor='start', extra=''):
    return f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" {extra}>{escape(s)}</text>'
def rect(x, y, w, h, fill, stroke='none', r=8, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" {extra}/>'
def num(x,y,n, color='#256c57', bg='#e0eee7'):
    return rect(x,y,25,19,bg,r=5)+txt(x+12.5,y+13.7,f'{n:02}',11.7,color,750,'middle','class="mono"')
GREEN='#24816a'; PURPLE='#8454b9'; RED='#c05b50'; STEEL='#71858b'; AMBER='#9d7336'; BLUE='#4e7297'
diagram=[]
def put(s): diagram.append(s)
def grp(content, steps='', failure='', cl='', ident=''):
    return f'<g class="item {cl}" data-steps="{steps}" data-fail="{failure}" id="{ident}">{content}</g>' if ident else f'<g class="item {cl}" data-steps="{steps}" data-fail="{failure}">{content}</g>'
def line(path,kind='sync',steps='',failure='',both=False,arrow=True,halo=True):
    color={'sync':GREEN,'event':PURPLE,'fail':RED,'data':STEEL}[kind]
    dash={'sync':'','event':'stroke-dasharray="6 5"','fail':'stroke-dasharray="8 4 2 4"','data':''}[kind]
    start=f'marker-start="url(#arr-{kind})"' if both else ''
    end=f'marker-end="url(#arr-{kind})"' if arrow else ''
    under=f'<path d="{path}" fill="none" stroke="#f6faf7" stroke-width="5.6"/>' if halo else ''
    put(grp(under+f'<path d="{path}" fill="none" stroke="{color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" {dash} {start} {end}/>',steps,failure,'wire '+kind))
def label(x,y,s,steps='',fail='',c=GREEN,bg='#f4f8f5',size=12.5):
    put(grp(txt(x,y,s,size,c,650,'middle',f'style="paint-order:stroke;stroke:{bg};stroke-width:6px;stroke-linejoin:round"'),steps,fail))

# Compact text details live in the same offline document. Selecting a component opens its role.
details={}
def component(key,content,title,description,steps,fail='',kind='서비스'):
    details[key]=[kind,title,description]
    put(f'<g class="item component" data-key="{key}" data-steps="{steps}" data-fail="{fail}" role="button" tabindex="0" aria-label="{escape(title)} 상세 보기">'+content+'</g>')
def service(key,x,y,w,name,ic,desc,db,steps,nums=(),fail=''):
    c=rect(x,y,w,95,'#ffffff','#b1c9bd',10,'class="frame"')+rect(x+12,y+12,34,34,'#e4f2e9',r=8)+sym(ic,x+19,y+19,20,'#277456')
    c+=txt(x+55,y+31,name,18.6,'#243e32',750)+txt(x+15,y+58,desc,13.7,'#53695e',500)
    for i,n in enumerate(reversed(nums)): c+=num(x+w-37-i*29,y+10,n)
    c+=f'<path d="M{x+1} {y+68}h{w-2}" stroke="#dce6df"/>'+sym('db',x+15,y+74,15,'#71817a')+txt(x+37,y+86,'PostgreSQL · '+db,12.7,'#536b5e',550)
    component(key,c,name,descriptions[key],steps,fail)
def unit(key,x,y,w,h,name,sub,ic,color,bg,stroke,steps,fail='',kind='진입 계층'):
    c=rect(x,y,w,h,'#ffffff',stroke,9,'class="frame"')+rect(x+12,y+(h-34)/2,34,34,bg,r=8)+sym(ic,x+19,y+(h-20)/2,20,color)+txt(x+57,y+h/2-1,name,17.7,'#293b39',720)+txt(x+57,y+h/2+17,sub,12.8,'#63716e')
    component(key,c,name,descriptions[key],steps,fail,kind)

descriptions={
'customer':'고객은 메뉴를 선택하고 주문·결제를 요청합니다. 주문 상태와 라이더 위치는 API Gateway를 통해 조회하며 주요 상태 변경은 알림으로 받습니다.',
'tablet':'결제 승인 알림을 받은 가게가 태블릿에서 주문을 접수합니다. 접수 요청은 API Gateway를 거쳐 주문 서비스에 전달됩니다.',
'rider':'배정된 라이더는 앱에서 픽업을 확인하고 이동 중 좌표를 전송합니다. 인도 후 완료 요청을 보내면 주문 서비스가 배달 완료를 기록합니다.',
'gateway':'고객 앱, 사장님 태블릿, 라이더 앱의 HTTPS 요청을 받습니다. 인증 서비스에서 토큰과 권한을 확인하고 주문 서비스 또는 위치 추적 서비스로 라우팅합니다.',
'auth':'요청 토큰을 검증하고 고객·가게·라이더의 역할 및 접근 범위를 확인합니다. 계정과 권한은 인증 전용 PostgreSQL에 보관합니다.',
'menu':'가게 영업 상태, 메뉴 판매 가능 여부 및 현재 가격을 검증합니다. 가게·메뉴 전용 PostgreSQL에서 주문에 사용할 가격 정보를 제공합니다.',
'order':'메뉴 검증 후 주문과 발행 대기 이벤트를 함께 저장합니다. 결제 승인, 가게 접수, 라이더 배정, 배달 완료 순으로 상태를 갱신합니다. 결제 거절 또는 배차 타임아웃이 확정되면 주문을 취소합니다.',
'pay':'order.created를 구독해 외부 PG에 승인을 요청합니다. 승인 결과를 결제 DB에 기록하고 payment.approved를 발행합니다. 거절이 확정되면 주문 취소를 요청하며, 배차 타임아웃이면 기존 승인 건의 환불을 PG에 요청합니다.',
'pg':'결제 서비스가 보낸 승인 또는 환불 요청을 처리합니다. 주문·결제 식별자와 처리 유형을 기준으로 중복 요청을 구분합니다.',
'dispatch':'order.accepted를 받아 배차를 시작합니다. 위치 추적 서비스에서 후보 위치와 예상 도착 시간을 조회해 라이더를 매칭합니다. 배정 성공 시 rider.assigned를 발행합니다. 기한이 지나면 매칭을 종료하고 보상 처리를 요청합니다.',
'track':'라이더 앱의 좌표를 Gateway에서 받아 Redis의 최신 위치를 갱신하고 위치 이력을 전용 PostgreSQL에 저장합니다. 지도 API를 사용해 배차에 필요한 경로와 예상 도착 시간을 계산합니다.',
'sms':'알림 서비스의 요청에 따라 고객·가게·라이더에게 SMS를 전송하고 전송 결과를 반환합니다.',
'map':'위치 추적 서비스에 이동 경로와 예상 도착 시간을 제공합니다. 배차 서비스는 위치 추적 서비스를 통해 이 정보를 조회합니다.',
'notify':'payment.approved, rider.assigned, delivery.completed를 구독합니다. 가게의 신규 주문, 라이더 배정, 배달 완료를 푸시 또는 SMS로 알리고 발송 이력을 전용 PostgreSQL에 저장합니다.',
'settle':'delivery.completed를 구독해 완료된 주문의 가게 매출, 수수료, 라이더 배달료를 정산 원장에 기록합니다. 확정된 정산 내역을 데이터 웨어하우스에 적재합니다.',
'redis':'라이더별 최신 좌표와 갱신 시각을 Redis에 저장합니다. 위치 추적 서비스는 주변 라이더 탐색과 실시간 위치 조회에 이 정보를 사용합니다.',
'dwh':'정산 서비스에서 적재한 주문별 매출, 수수료, 배달료를 집계합니다. 정산 대사와 매출 분석에 사용합니다.',
}

# Zone boundaries. All coordinates belong to one shared architecture drawing.
put(rect(24,20,1136,100,'#f0f5fa','#c1d1df',12)+rect(24,155,1136,706,'#f4f8f4','#aec8b6',12)+rect(1182,155,254,706,'#fbf8f0','#d7c9a7',12,'stroke-dasharray="6 5"'))
def zone(x,y,title,token,ic,color):
    put(sym(ic,x,y,19,color)+txt(x+26,y+16,title,17.5,color,750)+txt(x,y+38,token,10.8,color,650,extra='class="mono" letter-spacing="1.35"'))
zone(44,48,'퍼블릭 영역','PUBLIC ZONE','globe',BLUE)
zone(44,179,'내부 VPC','PRIVATE NETWORK','cloud','#3b7056')
zone(1202,179,'외부 시스템','EXTERNAL SYSTEMS','plug',AMBER)
put(rect(1182,20,254,100,'#ffffff','#d6dfd9',10))
put(txt(1201,40,'연결선 범례',12.2,'#5a695e',700))
for i,(kind,name,color,dash) in enumerate([('sync','동기 호출 · HTTP/gRPC',GREEN,''),('event','비동기 이벤트 · Kafka',PURPLE,'6 4'),('fail','실패 · 보상 트랜잭션',RED,'8 3 2 3')]):
    y=59+i*22
    put(f'<path d="M1201 {y}h41" fill="none" stroke="{color}" stroke-width="2" stroke-dasharray="{dash or "none"}" marker-end="url(#arr-{kind})"/>'+txt(1253,y+4.5,name,13.6,'#475652',600))

# Public HTTPS requests merge before entering the Gateway.
for x,steps in [(342,'1 2'),(648,'3'),(954,'4 5 6')]:
    line(f'M{x} 99V137','sync',steps,arrow=False)
line('M342 137H516','sync','1',arrow=False,halo=False)
line('M516 137H648','sync','3 5 6',arrow=False,halo=False)
line('M648 137H954','sync','5 6',arrow=False,halo=False)
line('M516 137V178','sync','1 2 3 4 5 6',halo=False)
label(561,151,'HTTPS','1 2 3 4 5 6',bg='#f9fbf8',size=11.7)
line('M644 206H788','sync','1 3 5 6');label(715,198,'권한 검증','1 3 5 6')
line('M516 235V277','sync','1 3 6')
line('M550 235V250H1143V596H1125','sync','5')
label(983,245,'라이더 좌표 갱신','5',size=12)

# Transaction services, independent of the position telemetry route.
line('M367 311H306','sync','1');label(335,302,'검증','1')
line('M816 316H666','fail','','1');label(742,305,'F1  결제 실패','','1',RED,size=13);label(742,335,'보상 · 주문 취소','','1',RED,size=12.5)
line('M1123 312H1203','sync','2','1 2');label(1164,302,'승인·환불','2','1 2',size=11.8)
line('M514 375V418','event','1 2 3 4 6',both=True)
line('M967 375V418','event','1 2',both=True)
label(557,401,'발행·구독','1 2 3 4 6',c=PURPLE);label(1010,401,'발행·구독','1 2',c=PURPLE)

# Topic names include both endpoints, while bus connections show service membership.
line('M184 526V571','event','7');line('M524 526V571','event','3 4',both=True)
line('M780 526V798H816','event','2 4 6')
label(208,554,'구독','7',c=PURPLE);label(567,554,'발행·구독','3 4',c=PURPLE)
line('M666 614H816','sync','4', '2');label(742,605,'주변 라이더 조회','4','2',size=12)
line('M1124 627H1203','sync','4 5');label(1164,619,'경로·ETA','4 5',size=11.5)
line('M970 670V694','data','4 5');line('M184 670V714','data','7');label(224,698,'원장 적재','7',c=STEEL)
line('M523 670V710','fail','','2')
line('M638 711V670','fail','','2')
label(590,694,'기한 내 재시도','','2',RED,size=12)
line('M1124 798H1203','sync','2 4 6');label(1164,789,'SMS','2 4 6',size=12)

for key,x,name,sub,ic,steps in [('customer',220,'고객 앱','주문 · 결제 요청','phone','1 2'),('tablet',526,'가게 사장님 태블릿','주문 확인 · 접수','tablet','2 3'),('rider',832,'라이더 앱','위치 전송 · 배달 완료','bike','4 5 6')]:
    unit(key,x,42,244,57,name,sub,ic,BLUE,'#eaf1f8','#beccda',steps,kind='퍼블릭 영역')
unit('gateway',387,178,257,56,'API Gateway','요청 라우팅','gate',GREEN,'#e2eee7','#a7c3b0','1 3 5 6')
unit('auth',788,178,336,56,'인증 서비스','토큰 검증 · PostgreSQL (계정/권한)','shield',GREEN,'#e2eee7','#a7c3b0','1 3 5 6')
service('menu',54,278,250,'가게/메뉴 서비스','store','영업 상태 · 메뉴 가격 검증','가게/메뉴 DB','1')
service('order',368,278,297,'주문 서비스','receipt','주문 생성 · 접수 · 완료 처리','주문 DB','1 2 3 4 6',(1,3,6),'1 2')
service('pay',816,278,308,'결제 서비스','card','결제 승인 · 취소 · 환불','결제 DB','1 2',(2,),'1 2')

topics=[('order.created','주문 → 결제',1,'주문 생성 후 결제 처리를 시작합니다.'),('payment.approved','결제 → 주문 · 알림',2,'승인된 결제로 주문 상태를 갱신하고 가게에 알립니다.'),('order.accepted','주문 → 배차',3,'가게 접수 후 해당 주문의 라이더 탐색을 시작합니다.'),('rider.assigned','배차 → 주문 · 알림',4,'라이더 배정을 주문에 반영하고 배정 결과를 알립니다.'),('delivery.completed','주문 → 정산 · 알림',6,'배달 완료 후 정산 원장을 생성하고 완료 알림을 보냅니다.')]
put(grp(rect(54,418,1070,108,'#f0ebf8','#b7a4d2',10)+sym('event',70,427,21,PURPLE)+txt(100,444,'Kafka 이벤트 버스',18,'#65428a',750)+txt(1108,442,'발행 서비스 → 구독 서비스',12.6,'#7a628f',550,'end'),'1 2 3 4 6 7',cl='bus'))
for i,(topic,route,step,desc) in enumerate(topics):
    x=66+i*211
    c=rect(x,455,202,59,'#fcfaff','#d4c6e5',7,'class="frame"')+num(x+9,464,step,'#704599','#eee6f6')+txt(x+41,478,topic,13.35,'#51346c',650,extra='class="mono"')+txt(x+12,502,route,13.2,'#756183',550)
    component('t'+str(i),c,topic,route+' · '+desc,'6 7' if step==6 else str(step),kind='Kafka 토픽')
service('settle',54,573,250,'정산 서비스','ledger','매출 · 수수료 · 배달료 산출','정산 원장 DB','7',(7,))
service('dispatch',368,573,297,'배차 서비스','route','라이더 탐색 · 매칭 · 배정 확정','배차 DB','3 4',(4,),'2')
service('track',816,573,308,'위치 추적 서비스','pin','실시간 좌표 수집 · 도착 시간 계산','위치 이력 DB','4 5',(5,))
unit('redis',816,694,308,53,'Redis','실시간 라이더 위치','layers','#50806c','#e7f0e9','#bbcdbf','4 5',kind='위치 저장소')
unit('dwh',54,714,250,70,'데이터 웨어하우스','정산 대사 · 매출 분석','warehouse','#5a7680','#eaf0f2','#bdcdd0','7',kind='분석 저장소')
service('notify',816,754,308,'알림 서비스','bell','푸시 · SMS 발송','발송 이력 DB','2 4 6')
for key,y,name,sub,ic,steps,fail in [('pg',278,'PG사','결제 승인 · 환불','bank','2','1 2'),('map',592,'지도 API','경로 · 예상 도착 시간','map','4 5',''),('sms',764,'SMS 사업자','문자 메시지 전송','message','2 4 6','')]:
    unit(key,1203,y,212,69,name,sub,ic,AMBER,'#f5efdf','#d8c8a6',steps,fail,'외부 시스템')

failure2=rect(333,711,397,132,'#fff6f3','#dba99d',10,'stroke-dasharray="5 4" class="frame"')+rect(347,724,30,21,'#f5dcd5',r=5)+txt(362,739,'F2',12.5,'#a4483b',750,'middle','class="mono"')+txt(387,741,'라이더 미배정',16,'#8d4137',750)
failure2+=sym('retry',349,755,16,RED)+txt(373,769,'후보 재탐색 · 배차 재시도',14.1,'#995044',600)+f'<path d="M357 776v24h17" stroke="{RED}" stroke-width="1.7" fill="none" stroke-dasharray="6 3 2 3" marker-end="url(#arr-fail)"/>'
failure2+=txt(384,803,'타임아웃 → 주문 취소 → 고객 환불',16,'#994a3d',730)+txt(384,826,'결제 서비스가 PG에 환불 요청',13,'#9e6256')
component('f2',failure2,'배차 타임아웃 보상','배차 서비스가 기한 내에 재시도합니다. 시간 초과 시 미배정 상태를 확정해 늦은 배정을 차단하고 주문을 취소합니다. 결제 서비스는 PG에 기존 승인 건의 환불을 요청하고 환불 결과를 기록합니다.','','2','실패 경로 F2')

steps=[('주문 생성','고객 앱의 주문 요청을 인증한 뒤 가게·메뉴를 검증합니다. 주문 서비스가 주문을 저장하고 order.created를 발행합니다.'),('결제 승인','결제 서비스가 order.created를 받아 PG에 승인을 요청합니다. payment.approved로 주문 상태를 갱신하고 가게에 알립니다.'),('가게 접수','사장님이 태블릿에서 주문을 접수하면 주문 서비스가 접수 상태를 저장하고 order.accepted를 발행합니다.'),('라이더 배정','배차 서비스가 주변 라이더와 예상 도착 시간을 조회해 매칭합니다. rider.assigned로 주문 상태를 갱신하고 배정을 알립니다.'),('픽업·이동','라이더 앱이 이동 중 좌표를 전송합니다. 위치 추적 서비스가 Redis의 최신 좌표를 갱신하고 PostgreSQL에 이력을 저장합니다.'),('배달 완료','라이더가 인도 완료를 확인하면 주문 서비스가 배달 완료 상태를 기록하고 delivery.completed를 발행합니다.'),('정산 반영','정산 서비스가 delivery.completed를 받아 정산 원장을 기록합니다. 확정된 매출·수수료·배달료를 데이터 웨어하우스에 적재합니다.')]
defs=''.join(f'<symbol id="i-{key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">{value}</symbol>' for key,value in icons.items())
markers=''.join(f'<marker id="arr-{kind}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse"><path d="M0 .6 7.5 4 0 7.4Z" fill="{color}"/></marker>' for kind,color in [('sync',GREEN),('event',PURPLE),('fail',RED),('data',STEEL)])
svg=f'<svg id="map" viewBox="0 0 1460 883" xmlns="http://www.w3.org/2000/svg" aria-labelledby="map-title map-desc" role="group"><title id="map-title">한끼배달 주문 처리 시스템 구성도</title><desc id="map-desc">퍼블릭 영역의 세 클라이언트가 내부 VPC의 API Gateway로 접근합니다. 초록 실선은 동기 호출, 보라 파선은 Kafka 이벤트, 붉은 일점쇄선은 실패 보상을 나타냅니다. 숫자는 위쪽 주문 흐름의 단계와 대응합니다. 각 구성 요소를 선택하면 역할을 확인할 수 있습니다.</desc><defs>{markers}</defs>'+''.join(diagram)+'</svg>'

template=Path('page.tpl').read_text(encoding='utf-8')
replacements={'DEFS':defs,'MAP':svg,'STEPS':''.join(f'<button class="step" data-step="{i}" type="button" aria-pressed="false"><span class="step-no">{i:02}</span><span>{name}</span></button>'+ (icon('right',12) if i<len(steps) else '') for i,(name,_) in enumerate(steps,1)), 'DATA':json.dumps(details,ensure_ascii=False),'STEPDATA':json.dumps(steps,ensure_ascii=False)}
for key,value in replacements.items(): template=template.replace('{{'+key+'}}',value)
import re
template=re.sub(r'\{icon:([a-z]+):(\d+)\}',lambda m:icon(m[1],int(m[2])),template)
out.write_text(template,encoding='utf-8')
