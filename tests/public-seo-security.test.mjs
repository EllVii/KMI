import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = p => readFileSync(p, 'utf8');
const origin = 'https://kingdommissionsglobal.org';
const pages = ['about','resources','edu','outreach','fellowship','ministry-areas','give','faq','connect','media','privacy'];
test('canonical and social metadata use final public addresses', () => {
  for (const p of pages) {
    const html = read(p + '.html');
    assert.ok(html.includes('rel="canonical" href="' + origin + '/' + p + '"'), p);
    assert.ok(html.includes('property="og:url" content="' + origin + '/' + p + '"'), p);
  }
  const sitemap = read('sitemap.xml');
  assert.equal([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].length, 12);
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
  assert.equal(vm.runInContext('isNetworkOnly(new URL("https://kingdommissionsglobal.org/about"))',context),false);
});
