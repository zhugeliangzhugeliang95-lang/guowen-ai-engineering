// How a pilot runs. Steps, counts and wording follow the delivery page: a real slip is followed,
// a copy is changed, a colleague checks 20 slips with 5 known errors, the customer decides.
import {clamp,mix,ramp,out,into,land,flat,during,track} from './ease.js'
import {C,g,fade,box,dot,way,shape,say,mid,end,draw,bend,slip,pane,chip,seal,pointer,person,beam,shade,many,num} from './paint.js'
const link=['看试点与验收','#delivery?part=pilot'],helper=C.ice
// One clock runs through all four parts.
const clock=(tall,hours,o=1)=>g(tall?-300:-520,tall?-262:-176,say(0,0,String(Math.floor(hours)).padStart(2,'0'),tall?84:104,C.text,650,'start','letter-spacing="-4"')+say(tall?104:128,0,'小时',tall?26:30,C.dim,500),{o})
const desk=(x,y,name,o,busy=0)=>g(x,y,box(-78,-6,156,56,busy>.1?C.warn:C.ink,3)+person(0,-30,'',{s:1.05,color:busy>.1?C.warn:C.ink})+mid(0,31,name,23,'#ffffff',600),{o})
const paper=(o={})=>slip({w:150,h:112,title:'送货单',size:19,rows:[['单号',o.no||'A01'],['数量',o.qty??'60 件',o.mark||0,C.hot]],tone:o.tone||C.pink,glow:o.glow||0,rate:.42})

const follow={
 id:'follow',name:'0–24 小时',title:'跟一张旧单',poster:9.6,dur:11.6,link,
 cues:[[0,'第一天，跟着一张旧单走一遍。'],[3.5,'谁在查，谁在等，在哪一步被退回来。'],[7.4,'来回三次的地方，就先从这里动手。']],
 frame(t,{tall}){
  const P=tall?[[-190,-60],[170,-150],[190,110],[-150,220]]:[[-300,60],[60,-120],[210,150],[440,-40]],names=['业务','工程','仓库','财务']
  // The slip goes to engineering, is sent back three times, then finally moves on.
  const legs=[[.9,1.6,0,1],[2,2.6,1,0],[2.9,3.4,0,1],[3.8,4.3,1,0],[4.6,5.05,0,1],[5.4,5.85,1,0],[6.1,6.5,0,1],[6.7,7.25,1,2],[7.6,8.15,2,3]]
  const off=(i,k)=>{const [,,a,b]=legs[i],A=P[a],B=P[b],bow=(i<7?(i%2?1:-1)*(16+i*8):0),x=mix(A[0],B[0],k),y=mix(A[1],B[1],k),L=Math.hypot(B[0]-A[0],B[1]-A[1]);return [x-(B[1]-A[1])/L*bow*Math.sin(k*Math.PI)*(a>b?-1:1),y+(B[0]-A[0])/L*bow*Math.sin(k*Math.PI)*(a>b?-1:1)]}
  const trace=i=>{const n=12;return 'M'+Array.from({length:n+1},(_,j)=>off(i,j/n).map(num).join(' ')).join('L')}
  const where=u=>{let q=P[0];for(const [i,[a,b,,to]] of legs.entries()){if(u<a)break;q=u>b?P[to]:off(i,ramp(u,a,b));if(u<=b)break}return q}
  const hot=ramp(t,7.4,8.1),spot=where(t),mate=where(t-.45),back=legs.filter(([a,b,x,y],i)=>x===1&&y===0&&t>a).length
  const trail=legs.map((l,i)=>draw(trace(i),ramp(t,l[0],l[1]),i>0&&i<7&&hot>.4?C.warn:'#8b9cf0',i>0&&i<7?3+hot*2.5:3,`opacity="${i<7?1:num(.9-hot*.35)}"`)).join('')
  const returning=legs.some(([a,b,x,y])=>x===1&&y===0&&t>=a&&t<=b+.1),mid01=[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2]
  return clock(tall,mix(0,24,ramp(t,.4,10.6,flat)))+fade(hot,dot(mid01[0],mid01[1],tall?118:132,'#ffb58333',`stroke="${C.warn}" stroke-width="2.5" stroke-dasharray="9 8"`))+trail+
   P.map(([x,y],i)=>desk(x,y,names[i],ramp(t,.05+i*.12,.6+i*.12),i<2&&t>1.9?hot:0)).join('')+
   (t>.7?g(mate[0]+(tall?-58:-74),mate[1]-70,person(0,0,'',{s:.92,color:helper}),{o:ramp(t,.7,1.1)*(1-ramp(t,8.3,8.8))}):'')+
   (t>.5&&t<8.9?g(spot[0]+30,spot[1]-54,g(0,0,paper({qty:back&&t<6.6?'待核':'60 件',mark:back&&t<6.6?.8:0}),{s:.82})+(returning?seal(0,6,'退回',1,{s:.8}):''),{o:ramp(t,.5,.8)*(1-ramp(t,8.5,8.9))}):'')+
   (back?g(mid01[0]+(tall?34:40),mid01[1]+(tall?66:86),box(-84,-27,168,46,C.hot,3)+mid(0,6,'退回 '+back+' 次',25,'#4a1700',700),{s:1+hot*.22,o:ramp(t,2.1,2.4)}):'')+
   (tall?'':g(-520,206,dot(9,-7,9,helper)+say(28,0,'国文工程师，跟着这张单走',20,C.dim,500),{o:ramp(t,1.2,1.7)*(1-ramp(t,6.9,7.4))}))
 }
}
const copy={
 id:'copy',name:'24–48 小时',title:'在副本上跑通',poster:6.7,dur:11.8,link,
 cues:[[0,'第二天，原单收好，只动副本。'],[3.3,'对的走过去，错的停下来等人。'],[7.5,'规则不对，经办人当场改。']],
 frame(t,{tall}){
  const O=tall?[-170,-128]:[-390,-30],S=tall?[[-190,96],[20,96],[214,96]]:[[-90,-10],[160,-10],[420,-10]],base=tall?230:172
  const split=ramp(t,1.35,2.3),store=ramp(t,2.2,2.9,into),scan=track(t,[[.75,-110],[1.6,110]],flat)
  const names=['读单','核对','交给经办人'],ok=t>9.9
  const station=(i,x,y)=>{const pass=[t>3.9,t>4.7,t>5.5][i],stopped=i===1&&t>6.35&&!ok;return g(x,y,dot(0,0,46,'#ffffff',`stroke="${stopped?C.warn:pass?C.ok:C.ink}" stroke-width="4"`)+
   [way('M-15 -17h30v34h-30zM-8 -7h16M-8 1h16M-8 9h9',C.text,3),way('M-4 -17a13 13 0 1 0 .1 0M6 6l12 12',C.text,4),g(0,2,person(0,0,'',{s:.8}))][i]+mid(0,82,names[i],22,stopped?C.alert:C.text,600),{o:ramp(t,2.5+i*.15,3+i*.15)})}
  const rail=draw(`M${S[0][0]} ${S[0][1]}H${S[2][0]}`,ramp(t,2.5,3.3),'#a9abd6',5)
  // First copy is clean. The second one has no quantity and must stop.
  const a=track(t,[[1.35,O],[2.3,[O[0]+(tall?170:128),O[1]]],[3,[O[0]+(tall?170:128),O[1]]],[3.7,[S[0][0],S[0][1]-100]],[4,[S[0][0],S[0][1]-100]],[4.5,[S[1][0],S[1][1]-100]],[4.8,[S[1][0],S[1][1]-100]],[5.4,[S[2][0],S[2][1]-100]]])
  const b=track(t,[[5.2,[S[0][0]-(tall?0:90),S[0][1]-100]],[5.8,[S[0][0],S[0][1]-100]],[6.3,[S[1][0],S[1][1]-100]],[10,[S[1][0],S[1][1]-100]],[10.7,[S[2][0]-12,S[2][1]-106]]])
  const blue={tone:'#d3e4fb'},halt=ramp(t,6.35,6.7,land)*(1-ramp(t,9.8,10.1)),shake=t>6.35&&t<6.8?Math.sin(t*60)*5*(6.8-t):0
  const rule=ramp(t,7.5,8.1,land),changed=t>9.05,R=tall?[20,268]:[160,196],hand=track(t,[[8,[R[0]+230,R[1]+70]],[8.85,[R[0]+92,R[1]+10]]])
  return clock(tall,mix(24,48,ramp(t,.4,10.8,flat)))+rail+S.map(([x,y],i)=>station(i,x,y)).join('')+
   g(O[0]+(tall?0:0),mix(O[1],tall?O[1]:base-30,tall?0:store),g(0,0,paper({}),{s:tall?1.02:1.2-store*.25}),{o:ramp(t,.05,.5)*(tall?1-ramp(t,3,3.6)*.65:1)})+
   (tall?'':g(O[0],base,shape('M-112 -26h64l14 16h146v82h-224z',C.ink)+mid(0,38,'原单，不动',22,'#ffffff',600),{o:ramp(t,2,2.6)}))+
   (t>1.3?g(a[0],a[1],g(0,0,paper(blue),{s:tall?1.02:1.02}),{o:split*(1-ramp(t,5.6,6.1))}):'')+
   (t>5.2?g(b[0]+shake,b[1],g(0,0,paper({...blue,no:'A02',qty:ok?'32 件':'空',mark:ok?0:halt}),{s:1.02}),{o:ramp(t,5.2,5.6)}):'')+
   (t>.7&&t<1.65?g(O[0]+scan,O[1],box(-46,-92,92,184,'url(#beam)')+box(-1.2,-92,2.4,184,C.ice)):'')+
   (halt>0?chip(S[1][0],S[1][1]-184,'数量是空的',{fill:C.hot,ink:'#4a1700',o:clamp(halt),size:21}):'')+
   (rule>0?g(R[0],R[1]+(1-rule)*40,g(-190,-44,shade(380,88,8)+box(0,0,380,88,'#ffffff',3,`stroke="${C.ink}" stroke-width="2"`)+say(22,36,'数量空着时',20,C.faint,500)+say(22,68,changed?'先问客户，再往下走':'直接退回',24,changed?C.ok:C.ink,650)+box(306,30,54,30,changed?C.ok:'#b4b6d3',15)+dot(mix(321,345,ramp(t,9.05,9.3)),45,11,'#fff')),{o:clamp(rule*1.4)}):'')+
   (t>8?pointer(hand[0]+58,hand[1],ramp(t,8.95,9.5,flat),ramp(t,8,8.3)*(1-ramp(t,9.9,10.2))):'')
 }
}
const WRONG=new Set([3,7,11,14,18]),MISSED=14
const verify={
 id:'verify',name:'48–72 小时',title:'用留出的单据验收',poster:9,dur:12.8,link,
 cues:[[0,'第三天，换一位同事，用没见过的单来测。'],[3.4,'二十张里，混着五张错单。'],[6.8,'认出四张，漏了一张，写进记录。'],[9.8,'过不过，按开工前定好的标准算。']],
 frame(t,{tall}){
  const cols=5,cw=tall?116:126,ch=tall?84:92,X=tall?-232:-468,Y=tall?-150:-86,at=i=>[X+(i%cols)*cw,Y+Math.floor(i/cols)*ch-(tall?0:20)]
  const sweep=t-5.1,seen=i=>ramp(sweep,i*.115,i*.115+.25,out)
  const cells=many(20,i=>{
   const [x,y]=at(i),e=ramp(t,.25+i*.055,.8+i*.055,land),bad=WRONG.has(i),peek=bad?during(t,3.5,4.85,.25):0,k=seen(i),caught=bad&&i!==MISSED,miss=i===MISSED?ramp(t,8.1,8.8):0
   const from=tall?[260,-300]:[430,-200]
   return g(mix(from[0],x,e),mix(from[1],y-peek*9,e),box(-46,-29,92,64,C.ink,4,'opacity=".14"')+box(-46,-33,92,64,[C.paper,C.pink,C.yellow][i%3],2,`stroke="${C.ink}" stroke-opacity=".22"`)+box(-34,-20,44,6,'#777ab0',3)+box(-34,-7,bad?26:62,6,peek>.1||caught&&k>.5?C.warn:'#b9bbd8',3)+box(-34,6,52,6,'#b9bbd8',3)+
    (peek>0?box(-49,-36,98,70,'none',6,`stroke="${C.warn}" stroke-width="4" opacity="${num(peek)}"`):'')+
    (k>0?g(28,14,dot(0,0,15,caught?C.warn:C.ok)+(caught?way('M0 -7v8M0 7v.5','#fff',4):way('M-7 0l5 6 9-11','#fff',4)),{s:.5+.5*k,o:clamp(k*2)}):'')+
    (miss>0?draw('M-56 4C-60 -52 56 -58 60 0C62 50 -48 54 -54 8',miss,C.red,5):''),{r:(1-e)*18+((i*37)%5-2)*.7,o:clamp(e*1.6)})
  })
  const S=tall?[0,246]:[350,72],tally=ramp(t,6,6.6,land),n=[3,7,11,18].filter(i=>seen(i)>.5).length
  const rows=[['错单 5 张','认出 '+n,ramp(t,6.4,6.8)*(1-ramp(t,8,8.4)),C.mark],['正常单 15 张','误报 0'],['漏掉',t>8.4?'1 张，记下来':'',ramp(t,8.4,8.8),C.hot],['签收','']]
  return clock(tall,mix(48,72,ramp(t,.4,11.6,flat)))+cells+
   g(tall?232:356,tall?-286:-196,person(0,0,'另一位经办人',{s:tall?1:1.15}),{o:ramp(t,.1,.6)})+
   (tally>0?g(S[0],S[1]+(1-tally)*60,slip({w:tall?470:344,h:tall?212:290,title:'验收记录',size:tall?24:24,rate:.42,rows})+seal(tall?70:44,tall?80:112,'按约定签收',ramp(t,10.9,11.2,out),{s:tall?.78:.9,r:-5}),{o:clamp(tally*1.4)}):'')+
   (t>10?pointer(...track(t,[[10,[S[0]+190,S[1]+(tall?96:160)]],[10.8,[S[0]+(tall?70:44),S[1]+(tall?80:112)]]]),ramp(t,10.85,11.4,flat),ramp(t,10,10.3)*(1-ramp(t,11.7,12))):'')
 }
}
const decide={
 id:'decide',name:'72 小时以后',title:'你来决定',poster:9.9,dur:12.4,link:['约一次 72 小时试点','#delivery?part=booking'],
 cues:[[0,'停下、调整、还是往前走，由你决定。'],[4.1,'往前走，也先限定人数，只读不写。'],[7.6,'规则、手册和回退办法，一起交给你的同事。']],
 frame(t,{tall}){
  const names=['保留人工','调整再测','小范围试用'],tone=[C.paper,C.pink,C.yellow],X=tall?[-206,0,206]:[-300,0,300],y0=tall?-60:20,pick=ramp(t,3.1,3.8),away=ramp(t,3.7,4.3,into),gone=ramp(t,7.1,7.6),open=ramp(t,7.55,8.05)
  const card=i=>{
   const e=ramp(t,.3+i*.2,1.1+i*.2,land),mine=i===2,tx=tall?0:-330,ty=tall?-196:0
   return g(mix(X[i],mine?tx:X[i],mine?pick*away:0),y0+(1-e)*260+(mine?0:away*340)+(mine?(ty-y0)*away:0),g(0,0,slip({w:200,h:176,title:'下一步',tone:tone[i],size:25,glow:mine?ramp(t,2.7,3)*(1-away):0,rows:[]})+mid(0,22,names[i],29,C.ink,700)+(mine?seal(30,64,'同意',ramp(t,2.75,3,out),{s:.86}):''),{s:tall?.98:1.18}),{r:[-4,1,3][i],o:clamp(e*1.5)*(mine?1-gone:1-away)})
  }
  const hand=track(t,[[1.7,[X[2]+110,y0+190]],[2.55,[X[2]+34,y0+66]]])
  // Twelve colleagues, three of them start.
  const G=tall?{x:-190,y:36,dx:127,dy:112}:{x:-60,y:-88,dx:112,dy:104},crowd=many(12,i=>{const cc=i%4,r=Math.floor(i/4),on=i<3&&t>5.2+i*.22;return g(G.x+cc*G.dx,G.y+r*G.dy,person(0,0,'',{s:1.25,color:on?C.ice:'#b9bbd8'})+(on?dot(26,-34,9,C.ok):''),{o:ramp(t,4.3+i*.05,4.7+i*.05)*(1-gone)})})
  const limit=g(tall?0:-330,tall?-330:152,chip(0,0,'先 3 个人用，只读',{size:23}),{o:ramp(t,5.9,6.4)*(1-gone)})
  const files=['规则表','操作手册','测试记录','回退办法'],B=tall?[0,190]:[-20,132],give=ramp(t,10.6,11.6),bx=B[0]+(tall?0:give*130)
  const folder=open>0?g(bx,B[1],shape('M-190 -58h110l20 24h250v122h-380z',C.ink),{o:open}):'',front=open>0?g(bx,B[1],shape('M-190 -14h380l-14 102h-352z',C.ice)+mid(0,50,'交接资料',26,'#fff',650),{o:open}):''
  const sheets=files.map((f,i)=>{const e=ramp(t,8.1+i*.42,8.95+i*.42),x=tall?[-216,-72,72,216][i]:[-420,-190,40,270][i];return g(mix(x,bx-120+i*78,e),mix(tall?-150:-140,B[1]-62,e),slip({w:158,h:118,title:f,size:18,tone:[C.paper,C.pink,C.yellow,C.paper][i],rows:[['',''],['','']]}),{s:mix(tall?.86:1.18,.78,e),r:mix([-4,2,-2,4][i],[-7,-2,2,7][i],e),o:ramp(t,7.75+i*.1,8.15+i*.1)})}).join('')
  const you=g(tall?0:420,tall?-46:116,person(0,0,'你的同事',{s:tall?1.3:1.6,color:give>.6?C.ice:C.ink}),{o:ramp(t,9.8,10.4)})
  return clock(tall,72,1-gone*.55)+card(0)+card(1)+card(2)+(t<3.6?pointer(hand[0],hand[1],ramp(t,2.6,3.2,flat),ramp(t,1.7,2)*(1-ramp(t,3.2,3.5))):'')+(t>4.2&&t<7.7?crowd+limit:'')+folder+(t>7.7?sheets:'')+front+you
 }
}
export const delivery=[follow,copy,verify,decide]
