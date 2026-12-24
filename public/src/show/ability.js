// What we can do: five short films. Figures match the on-page exercises in capability-labs.js.
import {clamp,mix,ramp,out,into,land,flat,during,track,typed} from './ease.js'
import {C,g,fade,box,dot,way,shape,say,mid,end,draw,bend,slip,rowAt,pane,chip,seal,pointer,person,bubble,beam,shade,many,num,measure} from './paint.js'
const count=(to,t,a,b)=>Math.round(to*ramp(t,a,b,out))
const ringAt=(x,y,k,r=70)=>k>0&&k<1?dot(x,y,18+k*r,'none',`stroke="${C.ice}" stroke-width="3" opacity="${num(1-k)}"`):''
// A value leaves one place and settles in another, along a shallow arc.
function fly(t,a,b,from,to,text,o={}){
 if(t<a-.35||t>b+.22)return ''
 const k=ramp(t,a,b),lift=Math.sin(k*Math.PI)*-(o.lift??46)
 return chip(mix(from[0],to[0],k),mix(from[1],to[1],k)+lift,text,{...o,o:clamp((t-a+.35)*5)*clamp((b+.22-t)*6),s:1+Math.sin(k*Math.PI)*.12})
}

// One order, three departments, three different numbers.
const data={
 id:'data',name:'数据中台',title:'把几套账对到一起',poster:8.9,dur:13,
 cues:[[0,'同一张订单，三个部门报出三个数。'],[2.9,'先认出，它们说的是同一单。'],[6.1,'8 件没送，32 件还没入账。'],[9.5,'点开数字，就是那张原单。']],
 frame(t,{tall}){
  const X=tall?[-212,0,212]:[-372,0,372],S=tall?.82:1.1,y=tall?-150:-92
  const L=tall?580:880,x0=-L/2,unit=L/100,bh=tall?62:58,rowY=tall?[-120,30,180]:[-112,10,132]
  const sweep=track(t,[[2.9,-X[2]-240],[4.2,X[2]+240]],flat),seen=x=>ramp(sweep,x-40,x+50,flat)*(1-ramp(t,5,5.4))
  const enter=i=>ramp(t,.1+i*.16,.95+i*.16,land),bar=i=>ramp(t,6.15+i*.13,7.3+i*.13)
  const lift=ramp(t,10.55,11.45,land),label=(k,text,ink,x=0)=>mid(x,9,text,tall?22:24,ink,650,`opacity="${num(ramp(k,.7,1))}"`)
  let papers=''
  // Documents turn into lengths on one common scale.
  const morph=(i,doc,fill,from,to,text,ink)=>{
   const k=bar(i),e=enter(i>2?1:i)
   if(k<=0)return g(from[0],from[1]+(1-e)*230,doc,{s:S,r:from[2]+(1-e)*10,o:clamp(e*1.4)})
   const w=mix(236*S,to[2],k),h=mix(152*S,bh,k)
   return g(mix(from[0],to[0]+to[2]/2,k),mix(from[1],to[1],k),box(-w/2,-h/2,w,h,fill,mix(3,5,k))+label(k,text,ink),{r:from[2]*(1-k)})
  }
  const erp=pane(236,152,'ERP　订单',many(3,i=>box(16,56+i*32,i===1?0:84,9,'#cfd1e8',4)+box(172,56+i*32,i===1?0:40,9,'#cfd1e8',4))+
   box(9,76,218,34,C.mark,5,`opacity="${num(.1+.5*seen(X[0]))}"`)+say(17,100,'SO-2406-A01',18,C.text,600)+end(219,100,'100',19,C.text,650))
  const back=g(-13,-17,slip({tone:C.pink,no:'No.0032',rows:[['客户单号','A01'],['实收','32 件']]}),{r:-4})
  const front=slip({tone:C.pink,no:'No.0031',rows:[['客户单号','A01',seen(X[1])],['实收','60 件']]})
  const paid=slip({tone:C.yellow,title:'收款凭证',rows:[['摘要','A01 首批',seen(X[2])],['入账','60 件']]})
  papers+=fade(1-lift*.55,morph(0,erp,C.ice,[X[0],y,0],[x0,rowY[0],100*unit],'订货 100 件','#fff'))
  if(bar(1)<=0)papers+=g(X[1],y+(1-enter(1))*230,back+front,{s:S,o:clamp(enter(1)*1.4),r:2+(1-enter(1))*10})
  else{
   papers+=fade(1-lift*.55,morph(1,'',C.pink,[X[1],y,2],[x0,rowY[1],60*unit],'第一批 60 件',C.ink))
   const at=x0+60*unit+4+16*unit,k=bar(2),big=tall?1.5:1.42,ly=tall?-66:-92
   const w=mix(mix(236*S,32*unit-4,k),236*big,lift),h=mix(mix(152*S,bh,k),152*big,lift)
   papers+=g(mix(mix(X[1],at,k),tall?0:150,lift),mix(mix(y-17,rowY[1],k),ly,lift),lift>.45?
    g(0,0,slip({tone:C.pink,no:'No.0032',glow:ramp(lift,.7,1),rows:[['客户单号','A01'],['实收','32 件'],['签收','6 月 18 日']]}),{s:w/236}):
    box(-w/2,-h/2,w,h,'#fbdde2',5)+fade(1-lift*2.2,label(k,'第二批 32',C.ink)))
  }
  const banked=morph(2,paid,C.yellow,[X[2],y,-2],[x0,rowY[2],60*unit],'已入账 60 件',C.ink)
  // The gaps are the useful part, so they get the only warm colour.
  const short=ramp(t,7.7,8.2,out),late=ramp(t,8.2,8.8,out)
  const gaps=(short?box(x0+92*unit+4,rowY[1]-bh/2,(8*unit-4)*short,bh,'url(#gap)',4,`stroke="${C.warn}" stroke-width="2"`)+end(x0+100*unit-2,rowY[1]-bh/2-11,'没送 8 件',21,C.alert,600,`opacity="${num(short)}"`):'')
  const owed=late?box(x0+60*unit+5,rowY[2]-bh/2,(32*unit-5)*late,bh,lift>.2?'#ff9d6b22':'none',5,`stroke="${C.warn}" stroke-width="2.500" stroke-dasharray="8 7"`)+mid(x0+76*unit+2,rowY[2]+9,'未入账 32',tall?20:24,C.alert,600,`opacity="${num(late)}"`):''
  const numbers=X.map((x,i)=>g(x,y+(tall?178:196),mid(0,0,String(count([100,92,60][i],t,.5+i*.16,1.7+i*.16)),tall?76:104,C.text,650,'letter-spacing="-3"')+mid(0,44,['销售','仓库','财务'][i],23,C.dim,500),{o:ramp(t,.45+i*.16,.9+i*.16)*(1-ramp(t,4.9,5.3))})).join('')
  // The shared key leaves each paper, becomes one label, then stays as the heading.
  const join=ramp(t,4.45,5.35),head=ramp(t,6.1,7),meet=tall?66:108
  const hx=tall?34:x0+116,hy=tall?-226:-206,kx=mix(0,hx,head),ky=mix(meet,hy,head)
  const keys=t<=4.25?'':join<1?X.map((x,i)=>chip(mix(x+(i===1?52:i?46:-30)*S,0,join),mix(y+(i===0?18:-7)*S,meet,join),'A01',{o:clamp((t-4.25)*6)*(i===1?1:1-ramp(join,.9,1,flat))})).join(''):
   chip(kx,ky,'A01',{size:24,o:1-lift*.6})+say(kx-104,ky+9,'订单',26,C.text,650,'start',`opacity="${num(ramp(head,.75,1,flat)*(1-lift*.6))}"`)
  const ties=t>5.2&&t<6.4?X.map((x,i)=>draw(bend(0,meet-20,x,y+82*S),ramp(t,5.25+i*.06,5.85+i*.06),C.ice,2.5,`opacity="${num(1-ramp(t,6,6.35))}"`)).join(''):''
  const target=[x0+76*unit,rowY[2]+4],at=track(t,[[9.4,[L/2-20,rowY[2]+118]],[10.2,target]]),press=ramp(t,10.25,10.85,flat)
  const link=lift>.3?draw(bend(target[0],rowY[2]-bh/2-3,tall?90:210,tall?54:22),ramp(t,10.95,11.6),C.ice,3):''
  return numbers+ties+fade(1-lift*.5,banked+gaps)+owed+papers+link+ringAt(0,meet,ramp(t,5.3,6,out))+keys+
   beam(sweep,560,during(t,2.9,4.25,.2))+(t>9.4?pointer(at[0],at[1],press,ramp(t,9.4,9.7)*(1-ramp(t,11.2,11.6))):'')
 }
}

// A half-finished enquiry. Known facts are filed, the missing one is asked for, a person signs.
const agents={
 id:'agents',name:'AI 智能体',title:'让客服把该问的问全',poster:10.7,dur:13.6,
 cues:[[0,'客户来问价，话只说了一半。'],[2.7,'型号、数量先记下，缺的那格空着。'],[5,'缺什么，就问什么。'],[8,'价格只从有效的价表里取。'],[10.9,'草稿写好，销售点头才发。']],
 frame(t,{tall}){
  const F=tall?{x:0,y:128,w:430,h:332}:{x:26,y:8,w:372,h:352},Q=tall?[-96,-268]:[-384,-132],A=tall?[84,-158]:[-362,8],R=tall?[-196,-92]:[-446,122]
  const P=tall?[[-150,-196],[150,-196]]:[[412,-118],[412,108]],rows=5,row=i=>[F.x+F.w*.24,F.y+rowAt(F.h,rows,i)]
  const e=ramp(t,1.1,2,land),talk=tall?1-ramp(t,7.7,8.1):1
  const has=[t>4,t>4.25,t>7.7,t>10.2,t>10.6],hole=ramp(t,4.4,4.8)*(1-ramp(t,7.5,7.75)),pulse=.55+.45*Math.sin(t*7)
  const total='2,000 元',done=ramp(t,10.6,11)
  const form=slip({w:F.w,h:F.h,title:t>10.9?'报价草稿':'询价单',size:25,rate:.36,glow:ramp(t,12.2,12.7),rows:[
   ['型号',has[0]?'M-20':''],['数量',has[1]?'80 个':''],['交货地',has[2]?'广州':'',hole*pulse,C.hot],['单价',has[3]?'25 元':''],['小计',done?total:'',done*(1-ramp(t,11.2,11.9))]]})
  const first=typed('你好，M-20 要 80 个，',t,.35,11),second=typed('什么价？',t,1.5,9),lit=ramp(t,2.7,3)*(1-ramp(t,3.4,3.7))
  const ask=bubble(Q[0],Q[1],300,[first,second].map(x=>x||' '),{o:ramp(t,.05,.35)*talk,s:.9+.1*ramp(t,.05,.45,land)})
  const mark=lit?fade(lit*talk*.55,box(Q[0]-65,Q[1]-26,60,31,C.mark,5)+box(Q[0]+23,Q[1]-26,63,31,C.mark,5)):''
  const reply=bubble(A[0],A[1],tall?330:302,['收到。请问送到哪个城市？'],{mine:true,o:ramp(t,5,5.3)*talk,s:.9+.1*ramp(t,5,5.45,land),size:tall?24:22})
  const city=bubble(R[0],R[1],106,['广州'],{o:ramp(t,6.4,6.65)*talk,s:.9+.1*ramp(t,6.4,6.8,land)})
  const list=(k,stale)=>slip({w:252,h:178,tone:stale?'#e2e3ee':C.paper,title:'价目表',no:stale?'去年':'今年',size:21,rows:[['M-10',stale?'16 元':'18 元'],['M-20',stale?'22 元':'25 元',stale?0:k],['M-30',stale?'31 元':'34 元']]})
  const pa=ramp(t,7.9,8.7,land),pb=ramp(t,8.05,8.85,land),gone=ramp(t,9.35,9.9)
  const old=g(P[0][0]+(1-pa)*330,P[0][1]-gone*18,list(0,true)+seal(0,14,'已过期',ramp(t,8.9,9.15,out),{r:-12,color:'#77808a'}),{o:pa*(1-gone*.72),r:-3,s:tall?.98:1})
  const good=g(P[1][0]+(1-pb)*330,P[1][1],list(ramp(t,9.2,9.5)*(1-ramp(t,10.5,11)*.7),false),{o:pb*(1-ramp(t,11,11.5)*.5),r:2,s:tall?.98:1})
  const hand=track(t,[[11.3,[F.x+F.w/2+96,F.y+F.h/2+46]],[12.05,[F.x-40,F.y+F.h/2-50]]]),press=ramp(t,12.05,12.6,flat)
  return ask+mark+reply+city+g(F.x,F.y+(1-e)*300,form,{o:clamp(e*1.4),r:(1-e)*6})+old+good+
   (hole>.02?mid(row(2)[0],row(2)[1]+8,'还没说',22,C.alert,650,`opacity="${num(hole)}"`):'')+
   fly(t,3.3,4,[Q[0]-36,Q[1]-11],row(0),'M-20')+fly(t,3.55,4.25,[Q[0]+54,Q[1]-11],row(1),'80 个')+
   fly(t,7,7.7,R,row(2),'广州')+fly(t,9.5,10.2,[P[1][0]+66,P[1][1]+18],row(3),'25 元')+
   seal(F.x-42,F.y+F.h/2-42,'已核',ramp(t,12.1,12.35,out))+(t>11.3?pointer(hand[0],hand[1],press,ramp(t,11.3,11.6)*(1-ramp(t,12.7,13.1))):'')
 }
}

// Three editions of one manual. Old ones leave, the answer points at its own page.
const manual=(name,tag,color,o={})=>g(-88,-118,shade(176,236,4)+box(0,0,176,236,color,4)+box(0,0,13,236,C.ink,4,'opacity=".28"')+
 mid(94,74,name,25,'#fff',650,'letter-spacing="2"')+`<path d="M50 96H138" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`+mid(94,128,tag,20,'#fff',500,'opacity=".92"')+
 box(34,178,120,7,'#fff',3,'opacity=".26"')+box(34,194,84,7,'#fff',3,'opacity=".26"'))
const lines=(x,y,w,n,color='#c8cae0')=>many(n,i=>box(x,y+i*22,w*[1,.92,.97,.7,.95,.86,.6][i%7],8,color,4))
function book(page,turn,lit){
 const W=250,H=314,leaf=(x,body)=>box(x,0,W,H,C.paper,4)+body
 const left=leaf(-W,lines(-W+30,40,186,11)+say(-W+28,H-16,String(page-1),17,C.faint,500))
 const right=leaf(0,(page===12?say(28,54,'标签',25,C.ink,700)+lines(28,76,190,2)+box(20,126,212,50,C.mark,5,`opacity="${num(lit*.8)}"`)+say(30,159,'标签尺寸',19,C.faint,500)+end(224,160,'45 × 15 毫米',20,C.ink,700)+lines(28,200,190,3):lines(28,40,190,11))+end(W-28,H-16,String(page),17,C.faint,500))
 const c=Math.cos(turn*Math.PI),flip=turn>0&&turn<1?`<g transform="scale(${num(c)} 1) skewY(${num(-14*Math.sin(turn*Math.PI)*Math.sign(c||1))})">${box(0,0,W,H,c>0?'#f7f7fc':'#e6e7f2',4)}${lines(28,40,190,11,'#d5d6e8')}</g>`:''
 return g(0,-H/2,box(-W-9,-7,W*2+18,H+20,C.ink,7)+box(-W-3,3,W*2+6,H+5,'#dfe0ee',5)+left+right+box(-16,0,32,H,C.ink,0,'opacity=".1"')+flip)
}
const rag={
 id:'rag',name:'企业知识库',title:'查到现行版本的原文',poster:8.7,dur:13.6,
 cues:[[0,'问一句话，翻出三版手册。'],[2.9,'作废的两版，先拿走。'],[4.9,'翻到第 12 页，把原话指给你看。'],[9.4,'没有权限的人，看不到。']],
 frame(t,{tall}){
  const second=ramp(t,9.35,9.85),first=1-second,W=tall?560:640,sy=tall?-296:-212
  const q=t<9.4?typed('标签尺寸是多少？',t,.35,7):typed('内部补发怎么走？',t,9.6,12),caret=Math.floor(t*2.4)%2
  const bar=g(0,sy,box(-W/2,-32,W,64,'#ffffff',32,`stroke="${C.ink}" stroke-width="2.500"`)+way('M0 -11a11 11 0 1 0 .1 0M8 8l9 9',C.faint,3.4,`transform="translate(${-W/2+42} -2)"`)+say(-W/2+72,10,q+(caret&&t<11?'|':''),27,C.ink,550),{o:ramp(t,0,.4),s:.94+.06*ramp(t,0,.5,land)})
  const X=tall?[-206,0,206]:[-300,0,300],my=tall?-20:62,open=ramp(t,4.2,5.05),B=tall?{x:0,y:-46,s:.98}:{x:-176,y:62,s:1}
  let art=''
  if(first>.01){
   const name=['第一版','第二版','现行 B 版'],tone=['#8386b4','#8386b4',C.ice]
   for(const i of [0,1,2]){
    const e=ramp(t,.25+i*.18,1.1+i*.18,land),leave=i<2?ramp(t,3.75+i*.12,4.5+i*.12,into):0
    if(i===2&&open>=1)continue
    const x=i===2?mix(X[2],B.x,open):X[i],s=(tall?1:1.06)*(i===2?1+open*.22:1)
    art+=g(x,my+(1-e)*-260+leave*330,manual('商品手册',name[i],tone[i])+(i<2?seal(4,66,'已作废',ramp(t,2.95+i*.22,3.2+i*.22,out),{r:-14,s:1.02,color:'#ffffff'}):''),{s,r:[-5,2,-1][i]*(i===2?1-open:1)+leave*(i?14:-14),o:clamp(e*1.5)*(1-leave)*(i===2?1-ramp(open,.72,1,flat):1)})
   }
   if(open>.6){
    const run=clamp((t-5)/1.5),k=run<1?run*5:5,page=Math.round(mix(2,12,Math.min(1,Math.ceil(k)/5)/2)*2),lit=ramp(t,6.6,7)
    const o=ramp(open,.72,1,flat)*first,ax=tall?0:352,ay=tall?224:62,card=ramp(t,7.15,7.85,land),aw=tall?500:318
    art+=g(B.x,B.y,book(run>=1?12:Math.min(11,page),run<1?k%1:0,lit),{s:B.s,o})
    art+=g(ax,ay+(1-card)*40,g(-aw/2,-78,shade(aw,156,8)+box(0,0,aw,156,C.ink,3,'')+say(26,66,'45 × 15 毫米',tall?40:37,'#fff',650)+`<path d="M26 92H${aw-26}" stroke="#6d70b4"/>`+say(26,126,'商品手册 B 版，第 12 页',20,'#c5d0ff',500)),{o:clamp(card*1.4)*first})
    const from=tall?[60,B.y+20]:[B.x+238,B.y-8],to=tall?[60,ay-84]:[ax-aw/2-4,ay]
    art+=fade(first,draw(bend(...from,...to),ramp(t,7.6,8.3),C.ice,3))
   }
  }
  if(second>.01){
   const px=tall?162:250,py=tall?-150:-92,cy=tall?86:104,k=ramp(t,10.35,11),shut=ramp(t,11.1,11.6,land),cw=tall?290:360,ch=214
   const card=(x,name,allowed)=>person(x,py,name,{s:1.25,o:ramp(t,9.7+(allowed?0:.15),10.1+(allowed?0:.15))})+
    (k>0?draw(`M${x} ${py+76}V${cy-ch/2-6}`,k,allowed?C.ok:C.warn,3):'')+
    g(x,cy+(1-k)*36,g(-cw/2,-ch/2,shade(cw,ch,4)+(allowed?box(0,0,cw,ch,C.paper,4)+say(24,42,'售后规程 C',21,C.ink,700)+end(cw-24,42,'第 8 页',19,C.faint,500)+`<path d="M24 58H${cw-24}" stroke="${C.line}"/>`+box(16,72,cw-32,76,C.mark,4,`opacity="${num(shut*.65)}"`)+say(26,102,'先记原单号，',21,C.ink,600)+say(26,134,'再交主管核对。',21,C.ink,600)+lines(24,168,cw-70,2):
     box(0,0,cw,ch,'#ffffff',2,`stroke="${C.edge}" stroke-opacity=".3" stroke-width="2"`)+many(9,i=>box(0,i*ch/9,cw,(ch/9-2)*shut,'#b9bbd8',0))+fade(ramp(t,11.4,11.8),box(cw/2-108,ch/2-30,216,60,C.ink,4)+way(`M${cw/2-83} ${ch/2-2}v-7a8 8 0 0 1 16 0v7`,C.hot,3.4)+box(cw/2-88,ch/2-3,26,20,C.hot,4)+say(cw/2-48,ch/2+8,'没有查看权限',21,'#ffffff',600)))),{o:clamp(k*1.6)})
   art+=fade(second,card(-px,'售后人员',true)+card(px,'经销商',false))
  }
  return art+bar
 }
}

// Four slips, one interruption, one duplicate. Exactly three receipts.
const rpa={
 id:'rpa',name:'流程自动化',title:'批量录单，异常交给人',poster:12.6,dur:14.2,
 cues:[[0,'一沓单子，一张张往系统里录。'],[2.1,'录一张，留一张回执。'],[4.9,'中途断了，从断的地方接着录。'],[8.6,'同一张单又来了，认得出，不重录。'],[11.5,'四张单，三张回执，一张交给人看。']],
 frame(t,{tall}){
  const by=tall?-150:-34,L=tall?-216:-430,G=tall?20:-120,D=tall?226:108,s=tall?.82:1,top=by-96*s
  const off=ramp(t,4.95,5.1)*(1-ramp(t,6.35,6.6)),dark=off*(.86+.14*Math.sin(t*31)*(t<5.5?1:0))
  const belt=t<4.95?t:t<6.5?4.95:t-1.55,bl=tall?-330:-560,br=tall?330:196
  const conveyor=box(bl,by+70*s,br-bl,15,C.ink,7)+many(Math.floor((br-bl)/34),i=>{const x=bl+((i*34+belt*52)%(Math.floor((br-bl)/34)*34));return x>br-18?'':box(x,by+74*s,16,7,'#8f92c9',3)})+many(tall?4:6,i=>dot(bl+40+i*(br-bl-80)/(tall?3:5),by+96*s,8,'#ffffff',`stroke="${C.ink}" stroke-width="3"`))
  const paper=(id,extra={})=>slip({w:158,h:128,title:'送货单',size:22,rows:[['单号',id],['数量',{A:'60 件',B:'32 件',C:'45 件'}[id]]],tone:{A:C.paper,B:C.pink,C:C.yellow}[id],rate:.42,...extra})
  const T=tall?[-196,12]:[-120,166]
  // [slip, times at stack / gate / done]
  const move={
   a:track(t,[[1.5,[L,by,-3]],[2.5,[G,by,0]],[3,[G,by,0]],[3.8,[D,by,3]]]),
   b:track(t,[[3.7,[L,by,2]],[4.9,[G-46*s,by,0]],[6.6,[G-46*s,by,0]],[7.2,[G,by,0]],[7.7,[G,by,0]],[8.4,[D+9,by-9,-2]]]),
   c:track(t,[[8.5,[L,by,-1]],[9.5,[G,by,0]],[10.05,[G,by,0]],[10.8,[T[0],T[1],-6]]]),
   d:track(t,[[10.2,[L,by,3]],[11.2,[G,by,0]],[11.6,[G,by,0]],[12.3,[D+18,by-18,3]]])
  }
  const put=(key,id,i)=>{const e=ramp(t,.1+i*.13,.8+i*.13,land),[x,y,r]=move[key],stack=x<=L+.5;return g(x+(stack?(3-i)*5:0),y-(1-e)*220-(stack?(3-i)*6:0),paper(id),{s,r,o:clamp(e*1.5)})}
  const scan=during(t,2.45,3.05,.15)+during(t,7.15,7.75,.15)+during(t,9.45,10.05,.15)+during(t,11.15,11.65,.15)
  const gate=way(`M${G-104*s} ${by+68*s}V${top}Q${G-104*s} ${top-24} ${G-80*s} ${top-24}H${G+80*s}Q${G+104*s} ${top-24} ${G+104*s} ${top}V${by+68*s}`,C.ink,13)+box(G-44*s,top-34,88*s,20,scan>.1?'#ffffff':'#6d70b4',6)
  const light=scan>0?fade(Math.min(1,scan),shape(`M${G-36*s} ${top-12}H${G+36*s}L${G+88*s} ${by+66*s}H${G-88*s}Z`,'#ffffff','opacity=".5"')):''
  // The system keeps one line per slip number.
  const px=tall?0:400,py=tall?216:-10,pw=tall?560:300,ph=tall?238:330,rh=tall?58:72
  const line=(i,id,a,b,half)=>{
   if(t<a)return ''
   const k=half?track(t,[[a,0],[4.95,.46],[6.7,.46],[7.7,1]],flat):ramp(t,a,b,flat),ok=k>=1,y=52+i*(rh+4)
   return box(14,y,pw-28,rh-6,'#eef0fa',6)+box(14,y,(pw-28)*k,rh-6,half&&!ok&&off?'#ffd3b3':'#cdd7ff',6)+say(30,y+rh/2+5,'单号 '+id,22,C.text,600)+(ok?chip(pw-66,y+rh/2-3,'R-'+id,{size:20,s:.8+.2*ramp(t,b,b+.35,land),fill:C.ok}):end(pw-30,y+rh/2+5,half&&t>4.95&&t<6.8?'停在一半':'录入中',19,half&&t>4.95&&t<6.8?C.alert:C.dim,500))
  }
  const panel=g(px,py,pane(pw,ph,'业务系统',line(0,'A',2.5,3)+line(1,'B',4.6,7.7,true)+line(2,'C',11.2,11.7)),{o:ramp(t,.3,.9)})
  const known=ramp(t,9.6,9.95,land)*(1-ramp(t,10.5,10.8)),ty=ramp(t,9.7,10.3)
  const tray=g(T[0],T[1]+62*s,box(-104*s,0,208*s,12,C.ink,5)+say(120*s,-52*s,'重复单',22,C.alert,650)+say(120*s,-52*s+30,'等人确认',20,C.dim,500),{o:ty})
  const hand=track(t,[[12.3,[T[0]+190,T[1]+96]],[12.95,[T[0]+34,T[1]+4]]]),press=ramp(t,12.95,13.4,flat)
  return conveyor+(t<10.05?'':tray+put('c','B',2))+put('d','C',3)+(t<10.05?put('c','B',2):'')+put('b','B',1)+put('a','A',0)+light+gate+
   (known>0?chip(G,top-62,'B 已有回执',{fill:C.hot,ink:'#4a1700',o:known}):'')+panel+
   (dark>.01?box(-1400,-1000,2800,2000,C.ink,0,`opacity="${num(dark*.3)}"`)+(off>.5?g(G,top-66,way('M-34 0h20M14 0h20M-8 -12l16 24M8 -12l-16 24',C.warn,5)):''):'')+
   seal(T[0]+16,T[1]+8,'已看',ramp(t,13,13.25,out),{s:.86})+(t>12.3?pointer(hand[0],hand[1],press,ramp(t,12.3,12.6)*(1-ramp(t,13.5,13.8))):'')
 }
}

// The factory wall is the boundary. Drawings stay inside, public material may leave and is metered.
const gateway={
 id:'gateway',name:'私有部署',title:'让内部资料留在内网',poster:11.9,dur:13.8,
 cues:[[0,'人人都想用 AI，图纸不能出厂。'],[2.9,'内部资料走到门口，转给厂里的模型。'],[6.6,'公开资料放行，用多少记多少。'],[9.5,'访客没有权限，门不开。'],[11.5,'谁用过，用了多少，都有记录。']],
 frame(t,{tall}){
  const P=tall?{desk:[-196,196],model:[176,190],gate:[0,-14],cloud:[-30,-262],guest:[-226,-150],log:[192,-140]}:{desk:[-436,112],model:[-236,-6],gate:[96,66],cloud:[398,-126],guest:[196,216],log:[392,96]}
  const wall=tall?'M-60 -14H-306V320H306V-14H60':'M96 6V-150L-14 -96V-150L-124 -96V-150L-234 -96V-150L-344 -96V-150L-454 -96V-150L-540 -108V196H96V126'
  const built=ramp(t,0,1.3),V=(a,b)=>tall?[a[0]+(b||0),a[1]]:[a[0],a[1]+(b||0)]
  const inside=tall?box(-306,-14,612,334,'#ffffff',0,`opacity="${num(built*.62)}"`):shape('M96 196V-150L-14 -96V-150L-124 -96V-150L-234 -96V-150L-344 -96V-150L-454 -96V-150L-540 -108V196Z','#ffffff',`opacity="${num(built*.62)}"`)
  const stop1=ramp(t,2.75,2.95,out)*(1-ramp(t,3.9,4.2)),open=ramp(t,7,7.35)*(1-ramp(t,8.9,9.2)),stop2=ramp(t,10.1,10.3,out)*(1-ramp(t,11.4,11.8)),stop=Math.max(stop1,stop2)
  const arm=tall?g(-56,-14,box(0,-7,112,14,stop>.1?C.warn:open>.4?C.ok:C.ink,7),{r:-78*open}):g(96,6,box(-7,0,14,122,stop>.1?C.warn:open>.4?C.ok:C.ink,7),{r:-78*open})
  const post=dot(...(tall?[-60,-14]:[96,2]),13,C.ink)+ringAt(P.gate[0],P.gate[1],ramp(t,2.8,3.5,out),80)+ringAt(P.gate[0],P.gate[1],ramp(t,10.15,10.85,out),80)
  const busy=during(t,4.7,5.6,.2),on=during(t,7.9,8.7,.2)
  const cabinet=g(...P.model,shade(118,138,8).replace(/^/,'<g transform="translate(-59 -69)">')+'</g>'+box(-59,-69,118,138,C.ink,6,`stroke="${busy>.1?C.ice:C.ink}" stroke-width="5"`)+many(3,i=>box(-43,-50+i*34,86,22,'#3a3d86',4)+dot(-30,-39+i*34,4.500,busy>.1&&Math.sin(t*16+i*2)>0?'#ffffff':'#8f92c9')+box(-16,-42+i*34,busy>.1?52:36,6,busy>.1?C.mark:'#7174b8',3))+mid(0,98,'厂里的模型',21,C.text,600),{o:ramp(t,.6,1.2)})
  const cloud=g(...P.cloud,shape('M-86 40C-126 40-128-14-88-18C-84-66-18-76 6-40C34-62 84-44 80-6C120-4 118 40 80 40Z',on>.1?'#dbe3ff':'#ffffff',`stroke="${on>.1?C.ice:C.ink}" stroke-width="3.500"`)+mid(-4,16,'云端模型',21,C.text,600),{o:ramp(t,.8,1.4)})
  const doc=(kind,s=.62)=>slip({w:170,h:128,tone:kind==='内部图纸'?C.pink:C.paper,title:kind,size:22,rows:kind==='内部图纸'?[['图号','D-07'],['版次','B']]:[['样例','公开'],['用量','800']]}).replace(/^/,`<g transform="scale(${s})">`)+'</g>'
  const D=P.desk,H=[D[0]+62,D[1]-(tall?34:14)],M=P.model,N=P.cloud,gate=P.gate,near=tall?[gate[0],gate[1]+66]:[gate[0]-74,gate[1]],past=tall?[gate[0],gate[1]-60]:[gate[0]+70,gate[1]]
  const s1=track(t,[[1.2,H],[2.8,near],[3.05,tall?[near[0],near[1]+20]:[near[0]-22,near[1]]],[3.7,tall?[near[0],near[1]+20]:[near[0]-22,near[1]]],[4.7,[M[0]-(tall?40:0),M[1]+(tall?0:26)]]])
  const inner=t>1&&t<4.95?g(...s1,doc('内部图纸'),{o:ramp(t,1,1.3)*(1-ramp(t,4.6,4.9))}):''
  const back=(a,b,from,to)=>t>a&&t<b+.4?g(...track(t,[[a,from],[b,to]]),box(-34,-22,68,44,C.paper,4)+way('M-14 1l9 9 20-20','#1c7a57',5),{o:ramp(t,a,a+.25)*(1-ramp(t,b+.1,b+.4))}):''
  const s2=track(t,[[6.5,H],[7.3,near],[7.6,past],[8.1,N]]),publicDoc=t>6.4&&t<8.35?g(...s2,doc('公开资料'),{o:ramp(t,6.4,6.7)*(1-ramp(t,8,8.3))}):''
  const s3=track(t,[[9.4,P.guest],[10.15,tall?[-74,-78]:[gate[0]+84,gate[1]+6]],[10.4,tall?[-92,-92]:[gate[0]+94,gate[1]+24]],[11.1,P.guest]])
  const guest=t>9.1?person(...s3,'访客',{o:ramp(t,9.1,9.5)*(1-ramp(t,11.5,12)*.55),color:stop2>.1?C.warn:C.ink}):''
  // A strip printer writes one line per request.
  const lw=tall?228:286,entries=[[3.9,'内部图纸','转内网'],[7.7,'公开资料','用 800'],[10.3,'访客','拦下']],shown=entries.filter(e=>t>e[0]),big=ramp(t,11.5,12.2),lh=44
  const paper=shown.length||t>1.4?g(P.log[0],P.log[1],g(-lw/2,-40,shade(lw,46+shown.length*lh,3)+box(0,0,lw,46+shown.length*lh,C.paper,3)+say(18,31,'使用记录',19,C.faint,600)+shown.map(([a,x,y],i)=>`<path d="M16 ${46+i*lh}H${lw-16}" stroke="${C.line}" stroke-dasharray="4 4"/>`+fade(ramp(t,a,a+.35),say(18,75+i*lh,x,tall?19:21,C.ink,600)+end(lw-18,75+i*lh,y,tall?19:21,i===2?C.red:i?C.ice:C.ok,650))).join('')),{o:ramp(t,1.4,1.9),s:1+big*(tall?.06:.1)}):''
  const left=2000-800*ramp(t,7.7,8.5,out),mx=tall?[-206,-60]:[-6,-184],meter=t>6.5?g(tall?-206:190,tall?70:-150,mid(0,0,Math.round(left).toLocaleString('en-US'),40,C.ink,650)+mid(0,28,'剩余额度 Token',18,C.dim,500)+box(-80,42,160,8,'#ffffff',4)+box(-80,42,160*left/2000,8,C.ice,4),{o:ramp(t,6.6,7)*(1-ramp(t,9.3,9.7)*(tall?1:.45))}):''
  return inside+draw(wall,built,C.ink,5)+cabinet+cloud+person(...D,'同事',{s:1.15,o:ramp(t,.5,1)})+fade(ramp(t,1,1.4),post+arm)+inner+back(5.4,6.2,M,H)+publicDoc+back(8.5,9.3,[N[0],N[1]+64],H)+meter+guest+paper
 }
}
// Five abilities on the five sheets of one pad, in the order a real pad is bound.
export const ability=[data,agents,rag,rpa,gateway]
;['#ffffff','#f7c5ce','#f9de7c','#bdd7f4','#bfe3c7'].forEach((c,i)=>{ability[i].ply=c})
