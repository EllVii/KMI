const scriptures = {
  home: ['Commit your work to the Lord, and your plans will be established.', 'Proverbs 16:3'],
  about: ['For even the Son of Man did not come to be served, but to serve, and to give his life as a ransom for many.', 'Mark 10:45'],
  resources: ['And do not forget to do good and to share with others, for with such sacrifices God is pleased.', 'Hebrews 13:16'],
  edu: ['Let the wise hear and increase in learning.', 'Proverbs 1:5'],
  outreach: ['And do not forget to do good and to share with others, for with such sacrifices God is pleased.', 'Hebrews 13:16'],
  fellowship: ['So also faith by itself, if it does not have works, is dead.', 'James 2:17'],
  ministries: ['There are different kinds of service, but the same Lord.', '1 Corinthians 12:5'],
  give: ['Each of you should give what you have decided in your heart to give.', '2 Corinthians 9:7'],
  crypto: ['Each of you should give what you have decided in your heart to give.', '2 Corinthians 9:7'],
  connect: ['Carry each other’s burdens, and in this way you will fulfill the law of Christ.', 'Galatians 6:2'],
  faq: ['Let your conversation be always full of grace, seasoned with salt.', 'Colossians 4:6'],
  support: ['Carry each other’s burdens, and in this way you will fulfill the law of Christ.', 'Galatians 6:2'],
  contact: ['Let your conversation be always full of grace, seasoned with salt.', 'Colossians 4:6'],
  brochure: ['Write the vision; make it plain.', 'Habakkuk 2:2'],
  plans: ['It is required of stewards that they be found faithful.', '1 Corinthians 4:2'],
  timeline: ['For everything there is a season, and a time for every matter under heaven.', 'Ecclesiastes 3:1'],
  media: ['Let your light shine before others, that they may see your good deeds and glorify your Father in heaven.', 'Matthew 5:16'],
  privacy: ['The prudent see danger and take refuge.', 'Proverbs 27:12']
};

const page = document.body.dataset.page || 'home';
const siteUrl = 'https://kingdommissions.international';
const organizationName = 'Kingdom Missions International';
const organizationEmail = 'info@kingdommissions.international';
const legalName = 'Kingdom Missions Intnl Overseer & His Successors A Corporation Sole';
const enhancedPages = new Set(['home', 'about', 'resources', 'edu', 'outreach', 'fellowship', 'ministries', 'give', 'crypto', 'connect', 'faq', 'support', 'contact', 'media', 'privacy']);
const assistantPages = new Set(['home', 'about', 'resources', 'edu', 'outreach', 'fellowship', 'ministries', 'give', 'connect', 'faq', 'media']);

const seoPages = {
  home: {
    path: '/',
    title: "Kingdom Missions International Las Vegas | Christian Ministry",
    description: "Kingdom Missions International (KMI) in Las Vegas connects people with Christian community assistance, housing referrals, education, volunteering and outreach.",
    image: '/assets/media/home-hero-international-missions.webp',
    schemaType: 'WebPage',
    index: true
  },
  about: {
    path: '/about.html',
    title: "About Kingdom Missions International Las Vegas | KMI",
    description: "Meet the Las Vegas-based Kingdom Missions International, its servant leaders Marc and Helen, Christian mission, values and community outreach.",
    image: '/assets/media/IMG_20261023_132922.png',
    schemaType: 'AboutPage',
    index: true
  },
  resources: {
    path: '/resources.html',
    title: "Christian Community Assistance and Housing Referrals | Las Vegas KMI",
    description: "Explore faith-based housing referrals in Las Vegas, food support, scholarships, biblical counseling and community resource guidance through KMI.",
    image: '/assets/media/ministry-food-packing.webp',
    schemaType: 'CollectionPage',
    index: true
  },
  edu: {
    path: '/edu.html',
    title: 'Faith-Based Education, Degrees & Certifications | KMI',
    description: 'Explore KMI faith-based education, degree pathways, chaplaincy, biblical counseling, and service-centered certification opportunities grounded in biblical principles.',
    image: '/assets/media/resources-community-teaching.webp',
    schemaType: 'CollectionPage',
    index: true
  },
  outreach: {
    path: '/outreach.html',
    title: "Christian Outreach in Las Vegas and the Philippines | KMI",
    description: "Explore Christian volunteer opportunities in Las Vegas, faith-based community partnerships and KMI mission outreach in the Philippines and beyond.",
    image: '/assets/media/gallery-youth-outreach.webp',
    schemaType: 'CollectionPage',
    index: true
  },
  fellowship: {
    path: '/fellowship.html',
    title: 'KMI Fellowship & Community Gatherings | Kingdom Missions International',
    description: 'Explore Christian fellowship, community gatherings, shared faith, and the relationships that strengthen Kingdom Missions International’s mission.',
    image: '/assets/media/file_000000000fd081f8a8f6095179c18f50.jpg',
    schemaType: 'CollectionPage',
    index: true
  },
  ministries: {
    path: '/ministry-areas.html',
    title: 'KMI Ministry Areas | Family, Resources, Education & Outreach',
    description: 'Explore Kingdom Missions International ministry areas for families, biblical support, community resources, food outreach, education, scholarships, and service opportunities.',
    image: '/assets/media/fellowship-community-meal.webp',
    schemaType: 'CollectionPage',
    index: true
  },
  give: {
    path: '/give.html',
    title: "Housing Initiative for Homeless Veterans and Seniors | KMI",
    description: "Support A Safe Haven of Hope, KMI's $250,000 fundraising initiative for housing for seniors and homeless veterans. Explore the campaign and ways to give.",
    image: '/assets/media/impact-food-relief-families.webp',
    schemaType: 'WebPage',
    index: true
  },
  crypto: {
    path: '/crypto-donations.html',
    canonicalPath: '/give.html',
    title: 'Cryptocurrency Giving | Kingdom Missions International',
    description: 'Information about KMI cryptocurrency giving through an approved third-party charitable donation provider.',
    image: '/assets/media/impact-food-relief-families.webp',
    schemaType: 'WebPage',
    index: false
  },
  connect: {
    path: '/connect.html',
    title: "Las Vegas Christian Volunteering and Community Partnerships | KMI",
    description: "Request resource guidance, explore Christian volunteer opportunities in Las Vegas or discuss faith-based community partnerships with Kingdom Missions International.",
    image: '/assets/media/fellowship-community-meal.webp',
    schemaType: 'ContactPage',
    index: true
  },
  faq: {
    path: '/faq.html',
    title: "Kingdom Missions International Las Vegas | Questions and Answers",
    description: "Find answers about KMI Las Vegas, Christian community assistance, housing referrals, volunteering, Philippines outreach, partnerships and housing fundraising.",
    image: '/assets/media/fellowship-community-meal.webp',
    schemaType: 'WebPage',
    index: true
  },
  media: {
    path: '/media.html',
    title: "Faith-Based Community Partnerships and Media | KMI Las Vegas",
    description: "Official facts for Kingdom Missions International in Las Vegas, media inquiries, faith-based community partnerships and organization verification.",
    image: '/assets/media/gallery-mission-relationship.webp',
    schemaType: 'AboutPage',
    index: true
  },
  privacy: {
    path: '/privacy.html',
    title: 'Website Privacy | Kingdom Missions International',
    description: 'Learn how the KMI public website handles online inquiries, email contact, Cloudflare Turnstile verification, private CRM follow-up, third-party donation processing, and website infrastructure data.',
    image: '/assets/media/home-hero-international-missions.webp',
    schemaType: 'WebPage',
    index: true
  },
  support: {
    path: '/get-support.html',
    canonicalPath: '/connect.html',
    title: 'Get Support | Kingdom Missions International',
    description: 'Use KMI Connect to request resource guidance or ministry support.',
    image: '/assets/media/ministry-food-packing.webp',
    schemaType: 'WebPage',
    index: false
  },
  contact: {
    path: '/contact.html',
    canonicalPath: '/connect.html',
    title: 'Contact | Kingdom Missions International',
    description: 'Use KMI Connect for general questions, partnerships, volunteering, education, giving, and resource guidance.',
    image: '/assets/media/fellowship-community-meal.webp',
    schemaType: 'WebPage',
    index: false
  },
  brochure: {
    path: '/brochure.html',
    title: 'KMI Ministry Brochure | Coming Soon',
    description: 'The Kingdom Missions International ministry brochure is being prepared.',
    image: '/assets/media/home-hero-international-missions.webp',
    schemaType: 'WebPage',
    index: false
  },
  plans: {
    path: '/plans.html',
    title: 'KMI Website Support Plans',
    description: 'Private website support and CRM planning information for Kingdom Missions International.',
    image: '/assets/media/home-hero-international-missions.webp',
    schemaType: 'WebPage',
    index: false,
    follow: false
  },
  timeline: {
    path: '/timeline.html',
    title: 'KMI Website Project Timeline',
    description: 'Private project timeline information for the Kingdom Missions International website.',
    image: '/assets/media/home-hero-international-missions.webp',
    schemaType: 'WebPage',
    index: false,
    follow: false
  },
  receipts: {
    path: '/receipts.html',
    title: 'Donation Receipts & Donor Access | Kingdom Missions International',
    description: 'Access Zeffy donor records, print donation confirmations, request paperless or mailed acknowledgments, and ask KMI about annual giving summaries.',
    image: '/assets/media/home-hero-international-missions.webp',
    schemaType: 'WebPage',
    index: true
  },
  crm: {
    path: '/crm.html',
    title: 'KMI CRM Dashboard',
    description: 'Private CRM dashboard prototype for Kingdom Missions International.',
    image: '/assets/media/home-hero-international-missions.webp',
    schemaType: 'WebPage',
    index: false,
    follow: false
  }
};

const seo = seoPages[page] || {
  path: window.location.pathname.replace('/KMI', '') || '/',
  title: document.title || organizationName,
  description: document.querySelector('meta[name="description"]')?.content || 'Kingdom Missions International.',
  image: '/assets/media/home-hero-international-missions.webp',
  schemaType: 'WebPage',
  index: false
};
const canonicalPath = (seo.canonicalPath || seo.path).replace(/\.html$/, '');
const canonicalUrl = `${siteUrl}${canonicalPath}`;
const imageUrl = `${siteUrl}${seo.image}`;
const robotsValue = seo.index
  ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'
  : `noindex,${seo.follow === false ? 'nofollow' : 'follow'},noarchive`;

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function upsertLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.rel = rel;
    document.head.appendChild(element);
  }
  element.href = href;
}

document.title = seo.title;
upsertMeta('meta[name="description"]', { name: 'description', content: seo.description });
upsertMeta('meta[name="robots"]', { name: 'robots', content: robotsValue });
upsertMeta('meta[name="author"]', { name: 'author', content: organizationName });
upsertMeta('meta[name="theme-color"]', { name: 'theme-color', content: '#2f271c' });
upsertLink('canonical', canonicalUrl);
upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: organizationName });
upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: 'en_US' });
upsertMeta('meta[property="og:title"]', { property: 'og:title', content: seo.title });
upsertMeta('meta[property="og:description"]', { property: 'og:description', content: seo.description });
upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
upsertMeta('meta[property="og:image"]', { property: 'og:image', content: imageUrl });
upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt', content: `${organizationName} ministry and community service` });
upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: seo.title });
upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: seo.description });
upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: imageUrl });

upsertLink('manifest', 'manifest.webmanifest');
upsertMeta('meta[name="mobile-web-app-capable"]', { name: 'mobile-web-app-capable', content: 'yes' });
upsertMeta('meta[name="apple-mobile-web-app-capable"]', { name: 'apple-mobile-web-app-capable', content: 'yes' });
upsertMeta('meta[name="apple-mobile-web-app-status-bar-style"]', { name: 'apple-mobile-web-app-status-bar-style', content: 'default' });
upsertMeta('meta[name="apple-mobile-web-app-title"]', { name: 'apple-mobile-web-app-title', content: 'KMI' });


if (seo.index) {
  const breadcrumbItems = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` }];
  if (page !== 'home') {
    breadcrumbItems.push({ '@type': 'ListItem', position: 2, name: seo.title.split('|')[0].trim(), item: canonicalUrl });
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: organizationName,
        legalName,
        alternateName: 'KMI',
        url: `${siteUrl}/`,
        email: organizationEmail,
        logo: { '@type': 'ImageObject', url: `${siteUrl}/assets/logo.jpg` },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Las Vegas',
          addressRegion: 'NV',
          postalCode: '89183',
          addressCountry: 'US'
        },
        areaServed: ['Las Vegas, Nevada', 'Los Angeles, California', 'Philippines', 'International'],
        knowsAbout: ['Christian ministry', 'community resources', 'food outreach', 'faith-based education', 'biblical counseling', 'volunteering', 'community partnerships', 'international missions'],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'general inquiries',
          email: organizationEmail,
          availableLanguage: 'English'
        },
        description: 'A Las Vegas-based Christian ministry providing community resources, education, referrals, outreach, volunteer opportunities, giving pathways, and international mission support.'
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: organizationName,
        alternateName: 'KMI',
        publisher: { '@id': `${siteUrl}/#organization` },
        inLanguage: 'en-US'
      },
      {
        '@type': seo.schemaType,
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: seo.title,
        description: seo.description,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        primaryImageOfPage: { '@type': 'ImageObject', url: imageUrl },
        breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
        inLanguage: 'en-US'
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: breadcrumbItems
      }
    ]
  };

  let structuredDataElement = document.querySelector('#kmi-structured-data');
  if (!structuredDataElement) {
    structuredDataElement = document.createElement('script');
    structuredDataElement.type = 'application/ld+json';
    structuredDataElement.id = 'kmi-structured-data';
    document.head.appendChild(structuredDataElement);
  }
  structuredDataElement.textContent = JSON.stringify(structuredData);
}

if (!document.querySelector('.skip-link')) {
  const skipLink = document.createElement('a');
  skipLink.className = 'skip-link';
  skipLink.href = '#main-content';
  skipLink.textContent = 'Skip to main content';
  document.body.prepend(skipLink);
}

const main = document.querySelector('main');
if (main && !main.id) main.id = 'main-content';

const nav = document.querySelector('.nav-links');
document.querySelectorAll('a[data-nav="brochure"], .nav-links a[href$="brochure.html"]').forEach((link) => link.remove());

if (nav && enhancedPages.has(page)) {
  const desiredLinks = [
    ['home', 'index.html', 'Home'],
    ['about', 'about.html', 'About Us'],
    ['resources', 'resources.html', 'Resources'],
    ['edu', 'edu.html', 'Education'],
    ['outreach', 'outreach.html', 'Outreach'],
    ['fellowship', 'fellowship.html', 'Fellowship'],
    ['give', 'give.html', 'Give'],
    ['connect', 'connect.html', 'Connect']
  ];
  nav.replaceChildren(...desiredLinks.map(([key, href, label]) => {
    const link = document.createElement('a');
    link.dataset.nav = key;
    link.href = href;
    link.textContent = label;
    if (key === 'connect') link.className = 'nav-primary-action';
    return link;
  }));
  nav.setAttribute('aria-label', 'Primary navigation');
}

document.querySelectorAll('[data-nav]').forEach((link) => {
  const activeKey = page === 'crypto' ? 'give' : page;
  link.classList.toggle('active', link.dataset.nav === activeKey);
  if (link.dataset.nav === activeKey) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
});

const navbar = document.querySelector('.navbar');
if (navbar && nav && enhancedPages.has(page) && !navbar.querySelector('.nav-menu-toggle')) {
  nav.id = nav.id || 'primary-navigation';
  const menuButton = document.createElement('button');
  menuButton.type = 'button';
  menuButton.className = 'nav-menu-toggle';
  menuButton.setAttribute('aria-controls', nav.id);
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.innerHTML = '<span aria-hidden="true">☰</span><span>Menu</span>';
  navbar.insertBefore(menuButton, nav);

  const closeMenu = () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.querySelector('[aria-hidden="true"]').textContent = '☰';
  };

  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.querySelector('[aria-hidden="true"]').textContent = isOpen ? '×' : '☰';
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
      menuButton.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

document.querySelectorAll('[data-scripture-card]').forEach((element) => {
  const scripture = scriptures[page] || scriptures.home;
  element.innerHTML = `<blockquote>“${escapeHtml(scripture[0])}”</blockquote><cite>${escapeHtml(scripture[1])}</cite>`;
});

const footerContainer = document.querySelector('.footer .container');
if (footerContainer && enhancedPages.has(page) && !footerContainer.querySelector('.footer-seo-nav')) {
  const footerNav = document.createElement('nav');
  footerNav.className = 'footer-seo-nav';
  footerNav.setAttribute('aria-label', 'KMI website links');
  footerNav.innerHTML = `
    <a href="index.html">Home</a>
    <a href="about.html">About KMI</a>
    <a href="resources.html">Community Resources</a>
    <a href="edu.html">Education</a>
    <a href="outreach.html">Outreach & Volunteering</a>
    <a href="fellowship.html">Fellowship & Community</a>
    <a href="ministry-areas.html">Ministry Areas</a>
    <a href="give.html">Give</a>
    <a href="faq.html">Questions & Answers</a>
    <a href="connect.html">Connect With KMI</a>
    <a href="media.html">Media & Partnerships</a>
    <a href="privacy.html">Website Privacy</a>`;
  footerContainer.prepend(footerNav);
}

document.querySelectorAll('.footer .mini').forEach((element) => {
  if (/Prototype by Ell Vii/i.test(element.textContent)) {
    element.textContent = "Website development and technical SEO by Ell Vii's Automations.";
  }
});

document.querySelectorAll('.footer img[src*="ellvii-logo-dark-background"]').forEach((image) => {
  image.style.width = '26px';
  image.style.height = '26px';
  image.style.objectFit = 'cover';
  image.style.borderRadius = '6px';
  image.style.background = 'transparent';
  image.style.padding = '0';
  image.style.verticalAlign = 'middle';
  image.style.boxShadow = 'none';
});

if (assistantPages.has(page) && !document.querySelector('script[data-kmi-assistant]') && !window.__kmiSupportAssistantLoaded) {
  const assistantScript = document.createElement('script');
  assistantScript.src = 'assets/chatbot.js';
  assistantScript.dataset.kmiAssistant = 'true';
  document.body.appendChild(assistantScript);
}

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('video[autoplay]').forEach((video) => {
    video.pause();
    video.removeAttribute('autoplay');
  });
}


const pwaBlockedPaths = ['/login', '/c-panel', '/cpanel', '/staff', '/admin', '/crm', '/plans', '/timeline', '/brochure', '/give', '/crypto-donations'];
const canRegisterServiceWorker =
  'serviceWorker' in navigator &&
  window.isSecureContext &&
  !pwaBlockedPaths.some((path) => window.location.pathname.includes(path));

if (canRegisterServiceWorker) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((error) => {
      console.warn('KMI service worker registration failed.', error);
    });
  });
}

/* Load fallback images if newly prepared fellowship uploads are still pending. */
document.querySelectorAll('img[data-fallback-src]').forEach((img) => {
  img.addEventListener('error', () => {
    const fallback = img.dataset.fallbackSrc;
    if (!fallback) return;
    img.removeAttribute('data-fallback-src');
    if (img.dataset.fallbackAlt) img.alt = img.dataset.fallbackAlt;
    img.src = fallback;
  }, { once: true });
});

// KMI-owned accessibility label for the existing third-party checkout frame.
// Do not alter Zeffy's content, payment settings, optional tip or iframe source.
(function labelZeffyCheckout(){
  const section=document.getElementById('give-zeffy');
  if(!section)return;
  const label=()=>{
    for(const frame of section.querySelectorAll('iframe[allowpaymentrequest]')){
      let url;try{url=new URL(frame.getAttribute('src')||'',window.location.href);}catch{continue;}
      if(url.protocol==='https:'&&url.hostname==='www.zeffy.com'&&url.pathname.startsWith('/embed/donation-form/')&&!frame.getAttribute('title')?.trim())frame.setAttribute('title','Donation form powered by Zeffy');
    }
  };
  label();
  new MutationObserver(label).observe(section,{subtree:true,childList:true,attributes:true,attributeFilter:['src','title','allowpaymentrequest']});
})();
