// Receives the contact form from /start and emails it through Resend.
// Needs RESEND_API_KEY in this project's Vercel environment variables.

const TO = ['daniel@todaedigital.com', 'kelly@todaedigital.com'];
const FROM = 'todae digital <briefs@todaedigital.com>'; // Any address on the domain verified in Resend.

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const line = (v, max) => text(v, max).replace(/[\r\n]+/g, ' ');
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
  if (b.leave_empty) return res.status(200).json({ ok: true });

  const email = line(b.email, 254);
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(email)) return res.status(400).json({ error: 'A valid email is required' });

  const name = line(b.name, 120);
  if (!name) return res.status(400).json({ error: 'A name is required' });
  const business = line(b.business, 160);
  if (!business) return res.status(400).json({ error: 'A business name is required' });
  const phone = line(b.phone, 40);
  if (phone.replace(/\D/g, '').length < 7) return res.status(400).json({ error: 'A valid phone number is required' });
  const website = line(b.website, 300);
  if (!/^\S+\.\S{2,}$/.test(website)) return res.status(400).json({ error: 'A valid website is required' });
  const campaign = Object.entries(b.attribution && typeof b.attribution === 'object' ? b.attribution : {}).slice(0, 12)
    .map(([k, v]) => [line(k, 40), line(v, 300)]);

  const sections = [
    ['Contact', [['Business name', business], ['Name', name], ['Phone number', phone], ['Email address', email], ['Website', website]]],
    ['Comments', [['', text(b.comments, 4000)]]],
    ['Where they came from', [['Page', line(b.pageUrl, 1000)], ['Referrer', line(b.referrer, 1000)], ...campaign]]
  ].map(([title, rows]) => [title, rows.filter(r => r[1])]).filter(x => x[1].length);

  const plain = sections.map(([title, rows]) => title.toUpperCase() + '\n' + rows.map(([k, v]) => (k ? k + ': ' : '') + v).join('\n')).join('\n\n');
  const html = '<div style="font-family:Arial,sans-serif;max-width:640px;color:#0E3B3A;font-size:15px;line-height:1.5"><h1 style="font-size:24px">New contact form message</h1>' +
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
      body: JSON.stringify({ from: FROM, to: TO, reply_to: email, subject: 'New message from ' + name + ' at ' + business, text: plain, html }),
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
