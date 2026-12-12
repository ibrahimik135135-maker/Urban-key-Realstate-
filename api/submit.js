// Vercel serverless proxy: browser -> /api/submit -> n8n webhook (no CORS problems)
const WEBHOOK = process.env.N8N_WEBHOOK_URL || 'https://n8n.thinkcode.it/webhook/aab7489f-7d39-49c4-a15f-55357b9fb831';

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'error', reason: 'Method not allowed' });
  }
  try {
    const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    const r = await fetch(WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body
    });
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { data = { status: r.ok ? 'received' : 'error', reason: 'Unexpected server response' }; }
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(502).json({ status: 'error', reason: 'Could not reach the inquiry server. Please try again.' });
  }
};
