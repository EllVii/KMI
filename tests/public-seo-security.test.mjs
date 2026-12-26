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
  for (const p of ['crm','plans','timeline','brochure','give','crypto-donations']) {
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

test('public KMI contact paths use the primary email domain', () => {
  const paths = ["about.html","assets/app.js","assets/chatbot.js","assets/crm-inquiry.js","connect.html","contact.html","crypto-donations.html","edu.html","faq.html","fellowship.html","give.html","index.html","media.html","outreach.html","privacy.html","receipts.html","resources.html"];
  for (const path of paths) {
    const source = read(path);
    assert.doesNotMatch(source, /info@kingdommissionsglobal\.org/i, path);
    assert.match(source, /info@kingdommissions\.international/i, path);
  }
});

 test('runtime metadata uses the same canonical origin as migrated HTML',()=>{const js=read('assets/app.js');assert.match(js,/const siteUrl = 'https:\/\/kingdommissions\.international';/);assert.doesNotMatch(js,/const siteUrl = 'https:\/\/kingdommissionsglobal\.org';/);});

 test('deployment excludes development tests and build source',()=>{const ignore=read('.assetsignore').split(/\r?\n/);for(const name of ['.github','src','functions','tests/'])assert.ok(ignore.includes(name),name);});
