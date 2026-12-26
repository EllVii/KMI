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

 test('runtime metadata uses the same canonical origin as migrated HTML',()=>{const js=read('assets/app.js');assert.match(js,/const siteUrl = 'https:\/\/kingdommissions\.international';/);assert.doesNotMatch(js,/const siteUrl = 'https:\/\/kingdommissionsglobal\.org';/);});

 test('deployment excludes development tests and build source',()=>{const ignore=read('.assetsignore').split(/\r?\n/);for(const name of ['.github','src','functions','tests/'])assert.ok(ignore.includes(name),name);});


test('Safe Haven of Hope public campaign target agrees with the verified Zeffy goal', () => {
  const home = read('index.html');
  const faq = read('faq.html');
  const give = read('give.html');
  assert.match(home, /KMI is raising \$250,000 toward/);
  assert.match(home, /Fundraising goal: \$250,000/);
  assert.match(faq, /\$250,000 fundraising campaign/);
  assert.match(give, /Fundraising goal: <strong>\$250,000<\/strong>/);
  for (const html of [home, faq, give]) assert.doesNotMatch(html, /\$1 million|\$1,000,000/);
});
