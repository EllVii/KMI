(() => {
  const form = document.getElementById('kmi-inquiry-form');
  if (!form) return;
  const status = document.getElementById('kmi-inquiry-status');
  let captchaToken = '';
  let widgetId = null;
  let pendingReference = null, pendingPayload = null;
  const say = (message) => { status.textContent = message; };
  const validTopics = new Set(['Resource Guidance', 'Volunteer', 'Community Partnership', 'Education', 'General Inquiry']);
  // Only fixed, non-sensitive receipt request types are accepted from the URL.
  const receiptTemplates = new Map([
    ['paperless', 'Donation receipt request: paperless delivery. Please contact me to verify my identity and donation records using the contact information already on file and confirm my delivery preference.'],
    ['mailed', 'Donation receipt request: mailed paper copy. Please contact me to verify my identity and donation records using the contact information already on file and confirm my mailing address privately.'],
    ['annual', 'Donation receipt request: annual donation review. Calendar year: ____. Please contact me to verify my giving records.'],
    ['help', 'Donation receipt request: assistance with a confirmation or acknowledgment. Please contact me to verify my identity and donation records using the contact information already on file.']
  ]);
  const receiptTemplate = receiptTemplates.get(new URLSearchParams(location.search).get('receipt'));
  if (receiptTemplate) {
    form.elements.topic.value = 'General Inquiry';
    form.elements.message.value = receiptTemplate;
  }
  document.querySelectorAll('[data-inquiry-topic]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const topic = link.dataset.inquiryTopic;
      if (!validTopics.has(topic)) return;
      const select = form.elements.topic;
      if (select) select.value = topic;
      const heading = document.getElementById('online-inquiry-heading');
      if (!form.hidden) {
        event.preventDefault();
        heading?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const message = form.elements.message;
        if (message) setTimeout(() => message.focus({ preventScroll: true }), 250);
        say('You selected ' + topic + '. Complete the form to send your inquiry to KMI.');
      } else {
        say('The online form is currently unavailable. Please email info@KingdomMissionsGlobal.org.');
      }
    });
  });
  async function initialize() {
    try {
      const response = await fetch('/api/crm/config', { cache: 'no-store' });
      if (!response.ok) return;
      const config = await response.json();
      if (!config.enabled || !config.site_key) return;
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = () => {
        widgetId = window.turnstile.render('#kmi-inquiry-turnstile', {
          sitekey: config.site_key,
          callback: (token) => { captchaToken = token; },
          'expired-callback': () => { captchaToken = ''; },
          'error-callback': () => { captchaToken = ''; }
        });
        form.hidden = false;
      };
      document.head.appendChild(script);
    } catch {
      // Existing email options remain available when the integration is offline.
    }
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!captchaToken) { say('Complete the security verification to send your inquiry.'); return; }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    say('Sending your inquiry...');
    const data = Object.fromEntries(new FormData(form).entries());
    data.contact_consent = Boolean(form.elements.contact_consent.checked);
    delete data['cf-turnstile-response'];
    const signature = JSON.stringify(data);
    if(!pendingReference||signature!==pendingPayload){pendingReference=crypto.randomUUID();pendingPayload=signature;}
    data.client_reference=pendingReference;
    data.turnstile_token = captchaToken;
    try {
      const response = await fetch('/api/crm/inquiry', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not send your inquiry.');
      say('Thank you. Your inquiry has been received. Reference: ' + result.reference);
      pendingReference=null;pendingPayload=null;
      form.reset();
      form.elements.topic.value = 'General Inquiry';
    } catch (error) {
      say(error.message + ' You can also use the email links above.');
    } finally {
      captchaToken = '';
      if (widgetId !== null && window.turnstile) window.turnstile.reset(widgetId);
      button.disabled = false;
    }
  });
  initialize();
})();