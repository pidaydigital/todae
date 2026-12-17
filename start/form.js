(() => {
const form = document.getElementById('contact'), sent = document.getElementById('sent');
const button = form.querySelector('.sp-send'), sendErr = document.getElementById('send-err');
const track = event => { if (window.dataLayer && window.dataLayer.push) window.dataLayer.push({ event }); };

// Campaign details, captured once when the page first loads.
const attribution = {};
new URLSearchParams(location.search).forEach((v, k) => { if (/^(utm_\w+|gclid|fbclid)$/i.test(k)) attribution[k.toLowerCase()] = v; });
const pageUrl = location.href, referrer = document.referrer;

const checks = {
  business: v => (v ? '' : 'Please enter your business name.'),
  name: v => (v ? '' : 'Please enter your name.'),
  phone: v => (v.replace(/\D/g, '').length >= 7 ? '' : 'Please enter a valid phone number.'),
  email: v => (/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(v) ? '' : 'Please enter a valid email so we can reply.'),
  website: v => (/^\S+\.\S{2,}$/.test(v) ? '' : 'Please enter your website, like yourcompany.com.')
};
function check(id) {
  const field = form.elements[id], message = checks[id](field.value.trim()), note = document.getElementById(id + '-err');
  note.textContent = message;
  note.hidden = !message;
  if (message) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
  return !message;
}
// Once a field has an error, clear it as soon as it's fixed.
Object.keys(checks).forEach(id => form.elements[id].addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid')) check(id); }));

let began = false, sending = false;
form.addEventListener('input', () => { if (!began) { began = true; track('contact_form_started'); } });

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (sending) return;
  sendErr.hidden = true;
  const bad = Object.keys(checks).filter(id => !check(id));
  if (bad.length) return form.elements[bad[0]].focus();

  sending = true;
  button.setAttribute('aria-disabled', 'true');
  button.textContent = 'Sending…';
  const stop = new AbortController(), limit = setTimeout(() => stop.abort(), 15000);
  try {
    const data = Object.assign(Object.fromEntries(new FormData(form)), { attribution, pageUrl, referrer });
    const res = await fetch('/api/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: stop.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    track('generate_lead');
    document.getElementById('sent-name').textContent = 'Got it, ' + data.name.trim().split(/\s+/)[0];
    form.hidden = true;
    sent.hidden = false;
    sent.querySelector('h2').focus();
  } catch (err) {
    sendErr.textContent = 'That didn’t go through. Your details are still here, so please try again.';
    sendErr.hidden = false;
  } finally {
    clearTimeout(limit);
    sending = false;
    button.removeAttribute('aria-disabled');
    button.textContent = 'Send message →';
  }
});
})();
