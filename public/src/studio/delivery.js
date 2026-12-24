import {esc} from '../common.js'
import {stories} from '../../data/field-stories.js'
import {draftPlan} from './estimate.js'
import {inspection,assuranceHeader,dayStrip,term} from '../acceptance.js'

const methods={
 '三维模型':['按实物核尺寸','指定一个基准面。尺寸、单位、装配间隙分开记，先复原当前结构。','故意换入一个不合适的部件。核对冲突位置，再导出文件复量。','用实物试装，交由负责生产的工程师核准尺寸、公差和材料。'],
 '工程图台':['给底图定版','先保留未经修改的底图。定下单位、比例、图层和批注人，圈出受影响的区域。','在原图上只改一个条件，叠加前后两张图。核查应当保留的细节。','由经办人独立打开导出稿，核对版次、可读性和实际使用场合。'],
 '服务网站':['跟一名新用户走一遍','收集一份最近被退回的申请。确认用户能从哪里进入，缺件时要去哪里找资料。','给一位从没用过页面的人一部手机。记录他第一次停下的位置，补齐提示后再试。','分别在手机与桌面走一遍。未经确认的申请不提交，交接域名、账号和发布步骤另行约定。'],
 '业务工具':['留一份人工答案','把一份原始记录和经办人的手工结果放在一起。标清字段含义、空值、重复项和例外。','把一行异常混入正常样本。导出后重新打开核对，源记录应当保留。','改用一份未参与调试的表，结果逐行核对。需要写回正式系统时另做权限和回退演练。']
}
export function deliveryForWork(c,p){
 const m=draftPlan(c),{w,bundle}=m,s=stories[c.id],go=section=>'#delivery?part='+section+'&case='+c.id+'&kind=work'
 const [name,read,make,check]=methods[w.kind],back='#cases?case='+c.id,estimate='#solutions?work='+c.id
 const trial=[
  ['0–24',name,read,[['交付','一份带版本号的对照样本']]],
  ['24–48','让一个错误出现',make,[['交付','能实际操作的局部原型']]],
  ['48–72','交给另一位同事复测',check,[['交付','记录差异、负责人和下一步']]]
 ]
 const pieces=[
  ['定下范围',bundle.limit+' 增项逐条记入清单。'],
  ['独立复测',s.next],
  ['决定是否继续','试用期双方统计「'+s.kpi+'」。事先约定取样、通过门槛和暂停条件。没有实测记录，不能判断实际改善。'],
  ['交接可用版本','核对'+w.output+'、操作说明及用例。' +bundle.what+' 若未通过，退回原版，保留差异，修正后重新复测。']
 ]
 const price=m.amount.map(a=>a.toLocaleString('zh-CN'))
 return `<div class="wrap delivery delivery-work"><header class="deliver-head"><h1>${w.title}</h1><p>${esc(s.request)}<br>按这个问题安排原型、复测和交接。下方是建议计划。</p></header>
  <div class="subject-bar"><p>${esc(c.brand)}业务研究<a class="inline" href="${back}">看独立样例</a></p><a href="#delivery?case=${c.id}&kind=flow" class="inline">改看配套业务流程</a></div>
  <nav aria-label="交付与合作目录" class="deliver-links">${[['assure','验收表'],['pilot','72 小时原型'],['process','交付步骤'],['data','资料与权限'],['modes','移交与维护'],['budget','作品预算'],['booking','预约讨论']].map(([k,t])=>`<a href="${go(k)}">${t}</a>`).join('')}</nav>
  ${inspection(p)}
  <section class="pass-how is-plain">${assuranceHeader(go)}</section>
  <section class="deliver-part" id="pilot"><div class="part-head with-art"><div><h2>先试「${w.results[1][0]}」</h2><p>${esc(w.context)}<br>请准备${bundle.need}</p>
   <p>先确认资料、边界和参与人，再安排 72 小时验证。完整作品的制作周期另计。</p>
   <div class="link-group"><a class="btn accent" href="${back}&part=work">亲手试一次</a><button type="button" data-procurement class="inline">下载这件作品的清单</button></div></div>
   <figure><img src="./assets/scenes/${c.id}-1.webp" alt="${w.title}，${esc(w.results[1][0])}"></figure></div>
   ${dayStrip(trial)}</section>
  <section class="deliver-part"><div class="part-head"><h2><span>签收前，</span><span>把这几件事说清</span></h2></div>
   ${term('process','谁来用，谁来验',esc(w.role)+'与使用人一起复测',`<p>在提请签收前，留出一份此前未用的材料，检查实际操作与导出结果。</p><ol class="seven is-four">${pieces.map(([a,b])=>`<li><h4><b>${a}</b></h4><p>${esc(b)}</p></li>`).join('')}</ol>`)}
   ${term('data','交接前再查一遍','只用获准的副本，先定可见范围',`<p>只使用获准的副本，先确定可见范围和清理日期。需要长期保留的模板由双方指定负责人。</p>`)}
   ${term('modes','拿到文件以后','换一台设备，让接手人独立打开',`<p>换一台设备，让接手人独立打开文件、修改一项条件、导出结果。无法恢复原版时，先暂停发布。</p><p>可编辑源文件、素材授权、维护时长及二次修改费用在立项前列入清单。交接后撤销临时权限。</p>`)}</section>
  <section class="deliver-part work-price"><div class="slip ply-1" id="budget"><h2>作品预算</h2><p class="price-key"><span>¥${price[0]}</span><span>–${price[1]}</span></p>
   <p>${m.days.join('–')} 人日 × ¥${m.rate.toLocaleString('zh-CN')}。按当前选择试算，正式价格另行确认。</p>
   <p>${m.lines.length>3?'含增项：'+m.lines.slice(3).map(r=>r[0]).join('、'):'按基础范围计算，未含额外增项。'}</p><a href="${estimate}" class="inline">查看明细和修改范围</a></div>
   <div id="booking"><h2><span>预约</span><span>这件作品的演示</span></h2><p>带上您选的增项和样本要求。可以先保存清单，方便和同事商量。</p><div class="link-group"><a class="btn accent" href="${estimate}&part=contact">预约作品讨论</a><button type="button" class="inline" data-procurement>保存沟通清单</button></div></div></section>
 </div>`
}
