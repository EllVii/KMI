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
