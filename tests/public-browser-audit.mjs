import {chromium,webkit,devices} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync,writeFileSync} from 'node:fs';
const origin=new URL(process.env.KMI_AUDIT_ORIGIN);
if(origin.protocol!=='https:'||!origin.hostname.endsWith('.workers.dev'))throw Error('Preview HTTPS origin required');
const canon='https://kingdommissions.international';
// A branch preview may still be building. Never certify a stale runtime.
const expected=readFileSync(process.env.KMI_AUDIT_ASSET,'utf8');
let matched=false;
for(let attempt=0;attempt<12;attempt++){
 try{
   const [script,giving]=await Promise.all(['/assets/app.js','/give'].map(path=>fetch(new URL(path,origin),{cache:'no-store',redirect:'error'})));
   const html=await giving.text();
   matched=script.ok&&giving.ok&&await script.text()===expected&&html.includes('>View live fundraising progress on Zeffy</a>')&&!/<iframe[^>]*\/embed\/thermometer\//i.test(html);
 }catch{}
 if(matched)break;
 await new Promise(resolve=>setTimeout(resolve,5000));
}
if(!matched)throw Error('Preview app.js or giving page does not match the candidate');
const paths=[...readFileSync(process.env.KMI_SITEMAP,'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>new URL(x[1]).pathname);
if(paths.length!==13||new Set(paths).size!==13)throw Error('Unexpected sitemap coverage');
const profiles=[
 {name:'desktop-chromium',browser:chromium,options:{viewport:{width:1440,height:900}},paths},
 {name:'mobile-chromium',browser:chromium,options:devices['Pixel 7'],paths},
 {name:'mobile-webkit',browser:webkit,options:devices['iPhone 13'],paths:paths.filter(x=>['/','/resources','/give','/connect','/receipts'].includes(x))}
];
const report=[];
for(const profile of profiles){
 const browser=await profile.browser.launch({headless:true});
 try{
 for(const path of profile.paths){
  const ctx=await browser.newContext({...profile.options,reducedMotion:'reduce'});
  const page=await ctx.newPage();
  await page.addInitScript(()=>{
   window.__kmiLab={lcp:null,cls:0};
   try{new PerformanceObserver(list=>{for(const x of list.getEntries())window.__kmiLab.lcp=x.startTime;}).observe({type:'largest-contentful-paint',buffered:true});}catch{}
   try{new PerformanceObserver(list=>{for(const x of list.getEntries())if(!x.hadRecentInput)window.__kmiLab.cls+=x.value;}).observe({type:'layout-shift',buffered:true});}catch{}
  });
  const row={profile:profile.name,path,failures:[],violations:[]};
  try{
   const response=await page.goto(new URL(path,origin).href,{waitUntil:'domcontentloaded',timeout:45000});
   row.http=response?.status();
   if(!response?.ok())row.failures.push('HTTP '+row.http);
   if(new URL(page.url()).origin!==origin.origin)row.failures.push('unexpected redirect');
   await page.waitForLoadState('load',{timeout:15000}).catch(()=>{row.loadTimeout=true;});
   await page.waitForTimeout(500);
   const dom=await page.evaluate(()=>({title:document.title,canonical:document.querySelector('link[rel=canonical]')?.href,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,lab:window.__kmiLab,nav:performance.getEntriesByType('navigation').map(n=>({ttfb:n.responseStart,domContentLoaded:n.domContentLoadedEventEnd,load:n.loadEventEnd}))[0]}));
   Object.assign(row,dom);
   if(!row.title)row.failures.push('missing title');
   if(row.canonical!==canon+(path==='/'?'/':path))row.failures.push('canonical mismatch');
   if(row.scrollWidth>row.viewport+2)row.failures.push('horizontal overflow');
   if(path==='/'&&!row.title.includes('Kingdom Missions International Las Vegas'))row.failures.push('wrong runtime candidate');
   if(path==='/privacy'&&!(await page.locator('body').innerText()).includes('Givebutter and Zelle are no longer offered'))row.failures.push('stale giving privacy');
   await page.keyboard.press('Tab');
   row.keyboardFocus=await page.evaluate(()=>({tag:document.activeElement?.tagName,label:document.activeElement?.getAttribute('aria-label')??document.activeElement?.textContent?.trim().slice(0,80)}));
   if(!row.keyboardFocus.tag||row.keyboardFocus.tag==='BODY')row.failures.push('no initial keyboard focus');
   const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
   row.violations=axe.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,targets:v.nodes.map(n=>n.target)}));
   row.incomplete=axe.incomplete.map(v=>({id:v.id,nodes:v.nodes.length}));
   if(row.violations.length)row.failures.push('automated accessibility violations');
  }catch(e){row.failures.push(String(e).slice(0,500));}
  finally{report.push(row);console.log(JSON.stringify(row));await ctx.close();}
 }
 }finally{await browser.close();}
}
writeFileSync(process.env.KMI_AUDIT_REPORT,JSON.stringify({origin:origin.origin,profiles:profiles.map(x=>x.name),results:report},null,2));
const failed=report.filter(x=>x.failures.length);
console.log('Audit coverage '+report.length+' page/profile checks; failed '+failed.length);
if(failed.length)process.exitCode=1;
