const TELEGRAM_BOT_TOKEN = "AAErHE6d_Wjv2k-XKHTClhGLx6KAXL7vf1Y";
const TELEGRAM_CHAT_ID = "9136630163";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/submit" || request.method !== "POST") {
      return env.ASSETS.fetch(request);
    }

    const reply = (status, body) => new Response(JSON.stringify(body), {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      return reply(500, {
        ok: false,
        message: "Telegram সেটিংস সম্পূর্ণ হয়নি।"
      });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return reply(400, { ok: false, message: "সঠিক তথ্য পাঠান।" });
    }

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const digits = phone.replace(/\D/g, "");

    if (name.length < 2 || name.length > 100 || digits.length < 8 || digits.length > 16) {
      return reply(400, {
        ok: false,
        message: "সঠিক নাম ও মোবাইল নম্বর লিখুন।"
      });
    }

    const message = [
      "🎁 নতুন Giveaway আবেদন",
      "",
      "নাম: " + name,
      "মোবাইল: " + phone,
      "সময়: " + new Date().toISOString()
    ].join("\n");

    try {
      const response = await fetch(
        "https://api.telegram.org/bot" + TELEGRAM_BOT_TOKEN + "/sendMessage",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: message
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        console.error("Telegram error:", result.description);
        return reply(502, {
          ok: false,
          message: "Telegram-এ পাঠানো যায়নি। পরে আবার চেষ্টা করুন।"
        });
      }

      return reply(200, {
        ok: true,
        message: "তথ্য সফলভাবে জমা হয়েছে।"
      });

    } catch (error) {
      console.error("Telegram request error:", error);
      return reply(502, {
        ok: false,
        message: "Telegram সংযোগে সমস্যা হয়েছে।"
      });
    }
  }
};
