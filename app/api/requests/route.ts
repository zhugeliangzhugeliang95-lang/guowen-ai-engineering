import {catalog} from '../catalog'
import {env} from "cloudflare:workers"
export const dynamic='force-dynamic'
function reply(status:number,data:Record<string,string>) {
  return Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}})
}

// Private site, write-only. Viewing requests is restricted to Sites' owner console.
export async function POST(request:Request) {
  const origin=request.headers.get("Origin")
  if (!origin||new URL(request.url).origin!==origin || request.headers.get("Sec-Fetch-Site")==="cross-site") return reply(403,{error:"请从本站的预约页面提交。"})
  if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json"))return reply(415,{error:"请使用预约表单。"})
  if (Number(request.headers.get("Content-Length"))>4096) return reply(413,{error:"提交内容太长。"})
  try{
    const raw=await request.text()
    if(raw.length>2048)return reply(413,{error:"请精简预约信息。"})
    const f=JSON.parse(raw)
    const clean=(v:unknown,n:number)=>typeof v==="string" && v.trim().length<=n && !/[\u0000-\u001f\u007f<>]/.test(v)?v.trim():""
    const org=clean(f.org,64),contact=clean(f.contact,24),channel=clean(f.channel,100),key=clean(f.key,36)
    const validContact=/^(\+?[\d -]{7,22}|[^\s@]+@[^\s@]+\.[^\s@]+|[a-zA-Z][a-zA-Z0-9_-]{5,23})$/.test(channel)&&(channel.includes("@")||/^[a-zA-Z]/.test(channel)||channel.replace(/\D/g,'').length>=7)
    if(!org||!contact||!validContact||!/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.test(key)||f.consent!==true||f.website) return reply(400,{error:"请核对企业、称呼和联系方式（手机、微信或邮箱），并同意用于本次联系。"})
    if(!["trade","manufacturing","retail","service","chain","other"].includes(f.industry)||!["micro","small","medium","large"].includes(f.scale)||!["quote","knowledge","docs","support","workflow","ledger"].includes(f.pain)||!["工作日上午","工作日下午","均可"].includes(f.window)||typeof f.caseId!=='string'||(!catalog.has(f.caseId)&&!/^work:gw-(?:0[1-9]|[1-3]\d|40):[01]{3}$/.test(f.caseId))) return reply(400,{error:"请检查选项后重试。"})
    const id='GW-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase()
    const db=env.DB
    const [insert,found]=await db.batch([
      db.prepare("INSERT INTO consultations (receipt,request_key,org,contact,channel,industry,team,topic,case_id,window,consent) VALUES (?,?,?,?,?,?,?,?,?,?,1) ON CONFLICT(request_key) DO NOTHING").bind(id,key,org,contact,channel,f.industry,f.scale,f.pain,f.caseId,f.window),
      db.prepare("SELECT receipt FROM consultations WHERE request_key=? AND org=? AND contact=? AND channel=? AND industry=? AND team=? AND topic=? AND case_id=? AND window=?").bind(key,org,contact,channel,f.industry,f.scale,f.pain,f.caseId,f.window)
    ])
    const receipt=(found.results?.[0] as {receipt?:string}|undefined)?.receipt
    if(!receipt)return reply(409,{error:"申请编号已使用，请重新发起。"})
    return reply(insert.meta.changes?201:200,{receipt:String(receipt)})
  }catch(error){
    if(error instanceof SyntaxError||error instanceof TypeError && /null|JSON/.test(error.message))return reply(400,{error:'表单格式不正确。'})
    return reply(503,{error:"暂时无法登记。请先保存简报，再重试。"})
  }
}
export function GET(){return reply(405,{error:"仅接受预约提交。"})}
