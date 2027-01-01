export async function onRequestPost(context) {
  const { request, env } = context;
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  const reply = (status, body) => new Response(JSON.stringify(body), { status, headers });
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return reply(500, { ok: false, message: 'সার্ভারের সেটিংস সম্পূর্ণ হয়নি।' });
  }
  let body;
  try { body = await request.json(); } catch { return reply(400, { ok: false, message: 'তথ্য সঠিক নয়।' }); }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  if (name.length < 2 || name.length > 80 || !/^[+0-9()\s-]{8,20}$/.test(phone)) {
    return reply(400, { ok: false, message: 'সঠিক নাম ও মোবাইল নম্বর দিন।' });
  }
  const message = [
    '🎁 নতুন গিভঅ্যাওয়ে আবেদন',
    '',
    'নাম: ' + name,
    'মোবাইল: ' + phone,
    'সময়: ' + new Date().toISOString()
  ].join('\n');
  try {
    const telegram = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message })
    });
    const data = await telegram.json();
    if (!telegram.ok || !data.ok) return reply(502, { ok: false, message: 'Telegram-এ পাঠানো যায়নি। পরে আবার চেষ্টা করুন।' });
    return reply(200, { ok: true });
  } catch {
    return reply(502, { ok: false, message: 'Telegram সংযোগে সমস্যা হয়েছে।' });
  }
}
