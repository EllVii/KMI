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

const resources = read('resources.html');
const give = read('give.html');
const community = 'https://www.zeffy.com/donation-form/0ed218eb-c268-4288-b3e4-49dc40e6405f';
const expected = new Map([
  ['Housing', { fund: 'International Housing', url: 'https://www.zeffy.com/donation-form/d3b63f89-4fbb-45f3-bf50-d0e9be1a7360' }],
  ['Food Distribution', { fund: 'Food Distribution', url: 'https://www.zeffy.com/donation-form/55d80795-f89d-4b2b-b7d7-6087583fde41' }],
  ['Scholarship Association', { fund: 'Scholarship Association', url: 'https://www.zeffy.com/donation-form/ec616bca-2577-4790-8b6d-9e3bdaf7670b' }],
  ['Life Coaching', { fund: 'Life Coaching', url: 'https://www.zeffy.com/donation-form/20aaa61c-9caa-46cc-85e2-439fe900b854' }],
  ['Biblical Counseling', { fund: 'Biblical Counseling', url: 'https://www.zeffy.com/donation-form/c2cd42b8-3ad5-43f6-94ea-8b0d29ef926a' }],
  ['Resource Guidance', { fund: 'Resource Guidance', url: 'https://www.zeffy.com/donation-form/2f7fadb9-c642-4598-901f-816db46703d3' }]
]);

test('Each whole resource card opens its own Zeffy donation form', () => {
  const cards = [...resources.matchAll(/<a\b([^>]*\bministry-giving-card\b[^>]*)>([\s\S]*?)<\/a>/g)];
  assert.equal(cards.length, expected.size);
  const destinations = new Set();
  for (const [, attrs, inner] of cards) {
    const name = inner.match(/<h3[^>]*>([^<]+)<\/h3>/)?.[1];
    const program = expected.get(name);
    assert.ok(program, name);
    const href = attrs.match(/href="([^"]+)"/)?.[1];
    assert.equal(href, program.url, name);
    assert.notEqual(href, community);
    destinations.add(href);
    assert.ok(inner.includes('Support ' + program.fund + '<'), name);
    assert.match(inner, /<p\b/);
    assert.doesNotMatch(inner, /<(?:a|button|input)\b/);
    assert.match(attrs, /aria-labelledby=/);
    assert.match(attrs, /aria-describedby=/);
  }
  assert.equal(destinations.size, expected.size);
  assert.match(resources, /choose General Fund/);
  assert.doesNotMatch(resources, /a-safe-haven-of-hope|give\.html#give-online/);
});

test('Requests for help and the public housing campaign stay separate from resource gifts', () => {
  assert.match(resources, /href="https:\/\/app\.kingdommissions\.international\/">Start a Resource Request<\/a>/);
  assert.match(resources, /id="support-programs"/);
  assert.match(give, /href="resources\.html#support-programs"/);
  const general = give.match(/<section[^>]*id="give-online"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  const housing = give.match(/<section[^>]*id="give-zeffy"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(general.includes(community));
  assert.doesNotMatch(general, /a-safe-haven-of-hope|\$250,000/);
  assert.match(housing, /a-safe-haven-of-hope-housing-for-seniors-and-homeless-veterans/);
  assert.ok(!housing.includes(community));
});
