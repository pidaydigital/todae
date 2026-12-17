// Receives a brief from /start and emails it through Resend.
// Needs RESEND_API_KEY in this project's Vercel environment variables.

const TO = 'daniel@todaedigital.com';
const FROM = 'todae digital <briefs@todaedigital.com>'; // Any address on the domain verified in Resend.

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const line = (v, max) => text(v, max).replace(/[\r\n]+/g, ' ');
const list = (v, max) => (Array.isArray(v) ? v : []).slice(0, max).map(x => line(x, 120)).filter(Boolean);
const esc = v => v.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

function sameSite(req) {
  try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!sameSite(req)) return res.status(403).json({ error: 'Forbidden' });

  let b;
  try { b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { b = null; }
  if (!b || typeof b !== 'object') return res.status(400).json({ error: 'Invalid request' });

  // Honeypot: only bots fill this in. Look successful so they don't retry.
  if (b.website) return res.status(200).json({ ok: true });

  const email = line(b.email, 254);
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(email)) return res.status(400).json({ error: 'A valid email is required' });

  const name = line(b.name, 120);
  const topics = list(b.topics, 10), subs = list(b.subOptions, 40), tags = list(b.customTags, 20);
  const answers = (Array.isArray(b.questions) ? b.questions : []).slice(0, 12)
    .map(q => [line(q && q.question, 300), line(q && q.answer, 200) || 'Skipped']).filter(q => q[0]);
  const campaign = Object.entries(b.attribution && typeof b.attribution === 'object' ? b.attribution : {}).slice(0, 12)
    .map(([k, v]) => [line(k, 40), line(v, 300)]);

  const sections = [
    ['Contact', [['Name', name || 'Not given'], ['Email', email]]],
    ['What they want', [['Business type', line(b.businessType, 80)], ['Topics', topics.join(', ')], ['Going deeper', subs.join(', ')], ['Custom tags', tags.join(', ')], ['In their words', text(b.freeText, 4000)]]],
    ['Questions and answers', answers],
    ['The plan they saw', [['', text(b.plan, 3000)]]],
    ['Where they came from', [['Page', line(b.pageUrl, 1000)], ['Referrer', line(b.referrer, 1000)], ...campaign]]
  ].map(([title, rows]) => [title, rows.filter(r => r[1])]).filter(x => x[1].length);

  const plain = sections.map(([title, rows]) => title.toUpperCase() + '\n' + rows.map(([k, v]) => (k ? k + ': ' : '') + v).join('\n')).join('\n\n');
  const html = '<div style="font-family:Arial,sans-serif;max-width:640px;color:#0E3B3A;font-size:15px;line-height:1.5"><h1 style="font-size:24px">New project brief</h1>' +
    sections.map(([title, rows]) => '<h2 style="font-size:16px;margin:28px 0 4px;padding-top:12px;border-top:2px solid #F0B034">' + esc(title) + '</h2>' +
      rows.map(([k, v]) => '<p style="margin:10px 0">' + (k ? '<span style="color:#3D5250">' + esc(k) + '</span><br>' : '') + '<strong style="font-weight:600;white-space:pre-line">' + esc(v) + '</strong></p>').join('')).join('') + '</div>';

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not configured');
    return res.status(500).json({ error: 'Not configured' });
  }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: 'New project brief from ' + (name || email), text: plain, html }),
      signal: AbortSignal.timeout(9000)
    });
    if (!r.ok) {
      console.error('Resend error', r.status, (await r.text()).slice(0, 500));
      return res.status(502).json({ error: 'Could not send' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend request failed', err.name);
    return res.status(502).json({ error: 'Could not send' });
  }
};
