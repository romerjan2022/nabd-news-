const FEEDS = [
  {name:"DW عربية", url:"https://rss.dw.com/xml/rss-ar-all"},
  {name:"BBC عربي", url:"https://feeds.bbci.co.uk/arabic/rss.xml"},
  {name:"الجزيرة", url:"https://www.aljazeera.net/aljazeerarss"}
];
const grid=document.getElementById("newsGrid"), statusEl=document.getElementById("status");
let allItems=[], activeCategory="all";
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function categoryFor(item){const t=(item.title+" "+(item.description||"")).toLowerCase();
 if(/اقتصاد|أسعار|بنك|أسهم|تجارة|نفط|دولار/.test(t))return "business";
 if(/تقنية|تكنولوجيا|ذكاء اصطناعي|إنترنت|هاتف/.test(t))return "tech";
 if(/سوريا|فلسطين|لبنان|مصر|العراق|الأردن|السعودية|اليمن|المغرب|تونس|ليبيا/.test(t))return "arab";
 return "world";}
function timeLabel(d){if(!d)return "حديثاً";const date=new Date(d);return isNaN(date)?"حديثاً":date.toLocaleString("ar",{dateStyle:"medium",timeStyle:"short"});}
function render(){const items=activeCategory==="all"?allItems:allItems.filter(x=>categoryFor(x)===activeCategory);
 grid.innerHTML=items.slice(0,60).map(x=>`<article class="news-card"><div class="meta"><span class="source">${esc(x.source)}</span><span>${esc(timeLabel(x.pubDate))}</span></div><h3><a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></h3><a class="read" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">اقرأ الخبر لدى المصدر ←</a></article>`).join("");
 if(!items.length)grid.innerHTML='<p>لا توجد عناوين في هذا القسم حالياً.</p>';}
async function load(){statusEl.textContent="جارٍ جلب العناوين من المصادر…";grid.innerHTML="";
 const results=await Promise.allSettled(FEEDS.map(async f=>{const endpoint="https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(f.url);const r=await fetch(endpoint);if(!r.ok)throw Error("feed");const j=await r.json();if(j.status!=="ok")throw Error("feed");return (j.items||[]).map(i=>({title:i.title,link:i.link,pubDate:i.pubDate,description:i.description,source:f.name}));}));
 allItems=results.flatMap(r=>r.status==="fulfilled"?r.value:[]).filter(x=>x.title&&x.link).sort((a,b)=>new Date(b.pubDate)-new Date(a.pubDate));
 statusEl.textContent=allItems.length?`تم تحميل ${allItems.length} عنواناً. قد تختلف سرعة التحديث حسب المصدر.`:"تعذر تحميل الأخبار حالياً. تحقق من اتصال الإنترنت أو حاول التحديث لاحقاً.";
 render();}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelector(".tab.active")?.classList.remove("active");b.classList.add("active");activeCategory=b.dataset.category;render();}));
document.getElementById("refreshBtn").addEventListener("click",load);
document.getElementById("year").textContent=new Date().getFullYear();
let installPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;const b=document.getElementById("installBtn");b.hidden=false;b.addEventListener("click",async()=>{installPrompt.prompt();installPrompt=null;b.hidden=true;});});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
load();
