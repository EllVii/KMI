import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = p => readFileSync(p, 'utf8');
const origin = 'https://kingdommissions.international';
const pages = ['about','resources','edu','outreach','fellowship','ministry-areas','give','faq','connect','media','privacy'];
test('canonical and social metadata use final public addresses', () => {
  for (const p of pages) {
    const html = read(p + '.html');
    assert.ok(html.includes('rel="canonical" href="' + origin + '/' + p + '"'), p);
    assert.ok(html.includes('property="og:url" content="' + origin + '/' + p + '"'), p);
  }
  const sitemap = read('sitemap.xml');
  assert.equal([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].length, 13);
  assert.ok(!/<loc>[^<]*\.html<\/loc>/.test(sitemap));
  assert.ok(read('assets/app.js').includes("replace(/\\.html$/, '')"));
});
test('service worker excludes compatibility and donation routes in both URL formats', () => {
  const context = vm.createContext({self:{addEventListener(){}},URL});
  vm.runInContext(read('sw.js'),context);
  for (const p of ['crm','plans','timeline','brochure','give','receipts','crypto-donations']) {
    for (const suffix of ['', '.html', '/']) {
      assert.equal(vm.runInContext('isNetworkOnly(new URL(' + JSON.stringify(origin + '/' + p + suffix) + '))',context),true,p+suffix);
    }
  }
  assert.equal(vm.runInContext('isNetworkOnly(new URL("https://kingdommissions.international/about"))',context),false);
});

 test('Zeffy is the only public online giving provider and general outreach stays separate', () => {
  const html = read('give.html');
  assert.match(html, /href="#give-zeffy">Donate<\/a>/);
  assert.doesNotMatch(html, /<givebutter-widget|widgets\.givebutter\.com/);
  assert.match(html, /data-zeffy-embed/);
  assert.match(html, /href="#give-online">General Mission Outreach<\/a>/);
  assert.doesNotMatch(html, /givebutter|zelle/i);
  assert.match(html, /embed\/thermometer\//);
  assert.match(html, /href="connect.html#contact">Contact KMI about general giving/);
  assert.match(html, /href="\/receipts"/);
});

test('retired Zelle checkout is absent but historical receipt assistance remains', () => {
  assert.doesNotMatch(read('give.html'), /zelle/i);
  assert.match(read('receipts.html'), /historical gifts made through Givebutter or Zelle/);
});

 test('runtime metadata uses the same canonical origin as migrated HTML',()=>{const js=read('assets/app.js');assert.match(js,/const siteUrl = 'https:\/\/kingdommissions\.international';/);assert.doesNotMatch(js,/const siteUrl = 'https:\/\/kingdommissionsglobal\.org';/);});

 test('deployment excludes development tests and build source',()=>{const ignore=read('.assetsignore').split(/\r?\n/);for(const name of ['.github','src','functions','tests/'])assert.ok(ignore.includes(name),name);});


test('homepage exposes one crawlable organization graph without requiring JavaScript', () => {
  const html = read('index.html');
  const matches = [...html.matchAll(/<script type="application\/ld\+json" id="kmi-structured-data">([\s\S]*?)<\/script>/g)];
  assert.equal(matches.length, 1);
  const graph = JSON.parse(matches[0][1])['@graph'];
  assert.equal(graph.find(n => n['@type'] === 'Organization').url, origin + '/');
  assert.equal(graph.find(n => n['@type'] === 'WebSite').publisher['@id'], origin + '/#organization');
  assert.match(read('assets/app.js'), /document\.querySelector\('#kmi-structured-data'\)/);
});

test('public receipt guidance keeps intended indexing and canonical after runtime metadata enhancement', () => {
  const source = read('assets/app.js');
  const start = source.indexOf('const seoPages =');
  const end = source.indexOf('const imageUrl =');
  assert.ok(start >= 0 && end > start);
  const context = vm.createContext({page:'receipts',siteUrl:origin});
  vm.runInContext(source.slice(start,end),context);
  assert.equal(vm.runInContext('seo.index',context),true);
  assert.equal(vm.runInContext('canonicalUrl',context),origin + '/receipts');
  assert.match(read('receipts.html'), /name="robots" content="index,follow"/);
});


test('inquiry feedback remains visible even when secure form is hidden', () => {
  const html = read('connect.html');
  const form = html.match(/<form id="kmi-inquiry-form"[\s\S]*?<\/form>/)[0];
  assert.doesNotMatch(form, /id="kmi-inquiry-status"/);
  assert.match(html, /<\/form>\s*<p id="kmi-inquiry-status" role="status" aria-live="polite">/);
  assert.match(html, /mailto:info@kingdommissions\.international/);
  assert.match(read('assets/crm-inquiry.js'), /getElementById\('kmi-inquiry-status'\)/);
});

test('homepage video is opt-in and public authority pages are linked in initial HTML', () => {
  const html = read('index.html');
  const video = html.match(/<video\b[^>]*>/)[0];
  assert.doesNotMatch(video, /\bautoplay\b/);
  assert.match(video, /preload="none"/);
  assert.match(video, /\bcontrols\b/);
  assert.match(html, /href="media.html">Official ministry facts/);
  assert.match(html, /href="faq.html">Questions and answers/);
});


test('organic intent metadata is consistent in initial HTML and runtime; canonical routes stay intact',()=>{
 const source=read('assets/app.js');
 const start=source.indexOf('const seoPages ='),end=source.indexOf('const imageUrl =');
 const mapping=[{"path":"index.html","key":"home","title":"Kingdom Missions International Las Vegas | Christian Ministry","desc":"Kingdom Missions International (KMI) in Las Vegas connects people with Christian community assistance, housing referrals, education, volunteering and outreach."},{"path":"about.html","key":"about","title":"About Kingdom Missions International Las Vegas | KMI","desc":"Meet the Las Vegas-based Kingdom Missions International, its servant leaders Marc and Helen, Christian mission, values and community outreach."},{"path":"resources.html","key":"resources","title":"Christian Community Assistance and Housing Referrals | Las Vegas KMI","desc":"Explore faith-based housing referrals in Las Vegas, food support, scholarships, biblical counseling and community resource guidance through KMI."},{"path":"outreach.html","key":"outreach","title":"Christian Outreach in Las Vegas and the Philippines | KMI","desc":"Explore Christian volunteer opportunities in Las Vegas, faith-based community partnerships and KMI mission outreach in the Philippines and beyond."},{"path":"connect.html","key":"connect","title":"Las Vegas Christian Volunteering and Community Partnerships | KMI","desc":"Request resource guidance, explore Christian volunteer opportunities in Las Vegas or discuss faith-based community partnerships with Kingdom Missions International."},{"path":"give.html","key":"give","title":"Housing Initiative for Homeless Veterans and Seniors | KMI","desc":"Support A Safe Haven of Hope, KMI's $250,000 fundraising initiative for housing for seniors and homeless veterans. Explore the campaign and ways to give."},{"path":"media.html","key":"media","title":"Faith-Based Community Partnerships and Media | KMI Las Vegas","desc":"Official facts for Kingdom Missions International in Las Vegas, media inquiries, faith-based community partnerships and organization verification."},{"path":"faq.html","key":"faq","title":"Kingdom Missions International Las Vegas | Questions and Answers","desc":"Find answers about KMI Las Vegas, Christian community assistance, housing referrals, volunteering, Philippines outreach, partnerships and housing fundraising."}];
 for(const p of mapping){
  const context=vm.createContext({page:p.key,siteUrl:origin});
  vm.runInContext(source.slice(start,end),context);
  const html=read(p.path);
  assert.equal(vm.runInContext('seo.title',context),p.title,p.path);
  assert.equal(vm.runInContext('seo.description',context),p.desc,p.path);
  const escape=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
  assert.ok(html.includes('<title>'+escape(p.title)+'</title>'),p.path);
  assert.ok(html.includes('name="description" content="'+escape(p.desc)+'"'),p.path);
  assert.equal(vm.runInContext('canonicalUrl',context),origin+(p.path==='index.html'?'/':'/'+p.path.replace('.html','')),p.path);
  assert.equal(vm.runInContext('seo.index',context),true,p.path);
 }
 assert.match(read('resources.html'),/do not guarantee housing placement/);
 assert.match(read('give.html'),/not an offer of currently available housing/);
 assert.match(read('outreach.html'),/Christian Volunteer Opportunities in Las Vegas/);
 assert.match(read('outreach.html'),/Christian outreach in the Philippines/);
 assert.match(read('connect.html'),/Faith-Based Community Partnerships/);
});


test('public KMI contact paths use the primary email domain', () => {
  const paths = ["about.html","assets/app.js","assets/chatbot.js","assets/crm-inquiry.js","connect.html","contact.html","crypto-donations.html","edu.html","faq.html","fellowship.html","give.html","index.html","media.html","outreach.html","privacy.html","receipts.html","resources.html"];
  for (const path of paths) {
    const source = read(path);
    assert.doesNotMatch(source, /info@kingdommissionsglobal\.org/i, path);
    assert.match(source, /info@kingdommissions\.international/i, path);
  }
});

test('connect and receipt email fallbacks remain linked and giving privacy stays current',()=>{
  for (const p of ['connect.html','receipts.html']) {
    const html = read(p);
    assert.match(html, /mailto:info@kingdommissions\.international/i, p);
    assert.doesNotMatch(html, /info@kingdommissionsglobal\.org/i, p);
  }
  assert.match(read('privacy.html'), /Givebutter and Zelle are no longer offered as public checkout options/);
});


test('existing Zeffy checkout receives a name without replacing provider configuration',()=>{
 const js=read('assets/app.js'),start=js.indexOf('(function labelZeffyCheckout()');
 assert.ok(start>=0);const src=js.slice(start);
 const frame=(src,title='')=>({attrs:{src,title},getAttribute(k){return this.attrs[k]??null;},setAttribute(k,v){this.attrs[k]=v;}});
 const one=frame('https://www.zeffy.com/embed/donation-form/fixture'),two=frame('https://www.zeffy.com/embed/donation-form/fixture','Existing title'),other=frame('https://example.invalid/embed/donation-form/fixture');
 const frames=[one,two,other],section={querySelectorAll:()=>frames};let callback;
 vm.runInNewContext(src,{document:{getElementById:()=>section},window:{location:{href:'https://kingdommissions.international/give'}},URL,MutationObserver:class{constructor(cb){callback=cb;}observe(){}}});
 assert.equal(one.attrs.title,'Donation form powered by Zeffy');assert.equal(two.attrs.title,'Existing title');assert.equal(other.attrs.title,'');
 const later=frame('https://www.zeffy.com/embed/donation-form/later');frames.push(later);callback();assert.equal(later.attrs.title,'Donation form powered by Zeffy');assert.equal(later.attrs.src,'https://www.zeffy.com/embed/donation-form/later');
});


test('Safe Haven of Hope campaign target agrees across visible copy and SEO metadata', () => {
  const home = read('index.html'), faq = read('faq.html'), give = read('give.html');
  assert.match(home, /KMI is raising \$250,000 toward/);
  assert.match(home, /Fundraising goal: \$250,000/);
  assert.match(faq, /\$250,000 fundraising campaign/);
  assert.match(give, /Fundraising goal: <strong>\$250,000<\/strong>/);
  for (const source of [home, faq, give, read('assets/app.js')]) assert.doesNotMatch(source, /\$1 million|\$1,000,000/);
  for (const key of ['name="description"','property="og:description"','name="twitter:description"']) {
    const tag = give.split('\n').find(line => line.includes(key));
    assert.ok(tag?.includes('$250,000'), key);
  }
});

test('fundraising progress remains keyboard-accessible without embedding the unnamed vendor progressbar',()=>{
  const html=read('give.html');
  const slug='a-safe-haven-of-hope-housing-for-seniors-and-homeless-veterans';
  const progress='https://www.zeffy.com/embed/thermometer/'+slug;
  assert.doesNotMatch(html, /<iframe\b[^>]*\/embed\/thermometer\//i);
  assert.ok(html.includes('href="'+progress+'">View live fundraising progress on Zeffy</a>'));
  assert.ok(html.includes('data-form-url="/embed/donation-form/'+slug+'"'));
  assert.ok(html.includes('href="https://www.zeffy.com/donation-form/'+slug+'"'));
  assert.ok(html.includes('data-zeffy-embed-src=\'https://www.zeffy.com/embed/donation-form/'+slug+'\''));
  assert.doesNotMatch(html, /Follow campaign progress below/i);
});
