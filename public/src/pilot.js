
import {$,esc,icon,saveText,csvValue} from './common.js'
import {pilots} from '../data/pilots.js'
import {evaluate} from './solutions/schema.js'

export function compareCount(entry,total,hit){
 const a=String(total??'').trim(),b=String(hit??'').trim()
 if(!a&&!b)return '填入两项计数后查看比率。'
 if(!a||!b)return '请填写分母和分子。'
 if(!/^\d{1,7}$/.test(a)||!/^\d{1,7}$/.test(b))return '请填写 0 到 9,999,999 的整数。'
 const n=Number(a),x=Number(b)
 if(n===0)return '分母为零，暂不能计算。'
 if(x>n)return '分子不能大于分母。'
 const rate=x/n*100
 const label=rate>99.99&&x<n?'超过 99.99%':rate<.01&&x>0?'不足 0.01%':Number(rate.toFixed(2))+'%'
 return entry.measure+'　'+x+' ÷ '+n+'　'+label
}

// The rate is what the reader came for, so it leads and the counts follow.
const ratio=(t,a,b)=>{const [name,sum,rate]=compareCount(t,a,b).split('　');return rate?`<b>${rate}</b><span>${sum}，${esc(name)}</span>`:`<span>${name}</span>`}
export function pilotCsv(c){
 const t=pilots[c.id],m=c.m
 const cols=['国文信息科技 · 独立模拟','研究对象','原型','样本性质','核对编号','关联依据',...m.fields.map(f=>f.label+(f.unit?'（'+f.unit+'）':'')),
 '规则预期','待处理项目','人工基准','实际输出','分母 · '+t.total,'分子 · '+t.hit,'统计指标','误报说明','漏报说明','原流程分钟','试点分钟（含人工复核）','复核岗位','复核意见','证据所在页或行']
 const row=(tag,i,values)=>{
  const r=values?evaluate(m,values):null
  return [c.id.toUpperCase(),c.name,m.title,tag,i,t.key,...m.fields.map(f=>values?.[f.key]??''),
   r?(r.ok?'可供人工复核':'待补充'):'',r?r.issues.join('。'):'','','','','',t.measure,'','','','',c.owner,'','']
 }
 const rows=m.samples.map((s,i)=>row('虚构样例 · 不计入统计',['原始来件','补齐示例','异常复测'][i],s))
 for(let i=1;i<=5;i++)rows.push(row('留样待填','T-0'+i))
 return [cols,...rows].map(xs=>xs.map(csvValue).join(',')).join('\r\n')
}

export function reviewPanel(c){
 const t=pilots[c.id]
 return `<details class="folder field-review" data-review>
 <summary>怎样接入和验收？<span>${esc(t.measure)}</span></summary>
 <div class="review-inner">
  <div class="trace-plan">
   <h3>${esc(t.key)}</h3><p class="mini">建议按这些字段核对记录。以下为试点设计，尚未接入企业系统。</p>
   <dl>${[['只读资料',t.read],['AI 可协助',t.assist],['人工签认',t.write],['回退办法',t.revert]].map(([k,s])=>`<div><dt>${k}</dt><dd>${esc(s)}</dd></div>`).join('')}</dl>
  </div>
  <div class="test-fraction">
   <h3>${esc(t.measure)}</h3>
   <p>用未参与配置的样本试算。先由负责人标出答案，再和原型结果核对。计数只在本页使用。</p>
   <div class="cells"><label class="cell"><span>${esc(t.total)}，作分母</span><input data-count="total" type="text" maxlength="12" autocomplete="off" inputmode="numeric" placeholder="待填写"></label>
   <label class="cell"><span>${esc(t.hit)}，作分子</span><input data-count="hit" type="text" maxlength="12" autocomplete="off" inputmode="numeric" placeholder="待填写"></label></div>
   <div class="ratio-result" role="status">${ratio(t)}</div>
   <button class="inline" data-csv-pilot>${icon('save',17)}下载验收表 CSV</button>
   <p class="mini">表内有三条虚构样例与五行空白留样，样例不计入统计。还要单独看误报、漏报和复核时间。</p>
  </div>
 </div></details>`
}
export function bindPilot(c){
 const zone=$('[data-review]')
 if(!zone)return
 zone.addEventListener('input',()=>{
  $('.ratio-result',zone).innerHTML=ratio(pilots[c.id],$('[data-count=total]',zone).value,$('[data-count=hit]',zone).value)
 })
 $('[data-csv-pilot]',zone).onclick=()=>saveText(c.id+'-'+c.brand+'-试点验收空表.csv',pilotCsv(c),'text/csv')
}
export function reviewText(c){
 const p=pilots[c.id],total=$('[data-count=total]').value,hit=$('[data-count=hit]').value
 return ['拟议接入　未连接生产系统','关联依据　'+p.key,'只读资料　'+p.read,'AI 可协助　'+p.assist,'人工签认　'+p.write,'回退办法　'+p.revert,
 '核对口径　'+p.measure+' = '+p.hit+' ÷ '+p.total+' × 100%',
 total||hit?'本次手动试算　'+compareCount(p,total,hit):'尚未填写实测计数。',
 '请另记误报、漏报和含复核的总用时，双方事先商定通过标准。'].join('\n')
}
