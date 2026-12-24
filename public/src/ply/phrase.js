// Chinese has no spaces, so a browser may cut a heading in the middle of a word. This marks the places where
// a line may end. The element also needs `word-break:keep-all`, see .phrased in ply-case.css.
const words=globalThis.Intl?.Segmenter?new Intl.Segmenter('zh',{granularity:'word'}):null
const counts=/^[一二两三四五六七八九十百半几每]+$/
const opens=/^[把从给被让用在先再又没不只扫这那哪原该换请按附和与及]$/
function join(run){
 const out=[]
 let open=false
 for(const {segment:s,index} of words.segment(run)){
  // Particles and other single characters belong to the word before them, numbers and prepositions to the one after.
  const starts=counts.test(s)||opens.test(s)
  if(out.length&&(open||s.length===1&&!starts))out[out.length-1]+=s
  else out.push(s)
  open=starts||!index&&s.length===1
 }
 // The dictionary reads 礼盒里 as 礼 and 盒里.
 return out.join('<wbr>').replace('礼<wbr>盒','礼盒<wbr>')
}
// Takes finished markup: only runs of three or more Chinese characters are touched, never a tag.
export const phrases=html=>(words?html.replace(/[\u4e00-\u9fff]{3,}/g,join):html.replace(/[\u4e00-\u9fff]/g,'$&<wbr>'))
 .replace(/([\u4e00-\u9fff]) ([A-Z]\d{0,2})(?![\w-])/g,'<span class="nowrap">$1 $2</span>')
// For headings that are already on the page. Their markup then keeps its plain sentences.
export const setPhrases=list=>{for(const n of list)n.innerHTML=phrases(n.innerHTML)}
