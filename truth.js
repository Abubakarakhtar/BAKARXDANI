let fetchFn;
try {
  fetchFn = global.fetch || require("node-fetch");
} catch {
  fetchFn = global.fetch;
}

module.exports = {
  pattern: "truth",
  desc: "Give a truth question to a user",
  category: "fun",
  react: "🤔",
  filename: __filename,

  execute: async (conn, mek, m, { from, isGroup, reply }) => {
    // Helper function to send messages with contextInfo
    const sendMessageWithContext = async (text, quoted = mek, mentions = []) => {
      return await conn.sendMessage(from, {
        text: text,
        mentions: mentions,
        contextInfo: {
          forwardingScore: 999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterJid: "120363418906972955@newsletter",
            newsletterName: "BAKAR X DANI",
            serverMessageId: 200
          }
        }
      }, { quoted: quoted });
    };

    try {
      if (!isGroup) {
        return await sendMessageWithContext("❌ This command can only be used in groups.");
      }

      const rawTarget =
        m.mentionedJid?.[0] ||
        mek.message?.extendedTextMessage?.contextInfo?.participant;

      if (!rawTarget) {
        return await sendMessageWithContext("Please mention or reply to a user.\nUsage: `.truth @user`");
      }

      // React first
      if (module.exports.react) {
        await conn.sendMessage(from, {
          react: { text: module.exports.react, key: mek.key },
        });
      }

      // Try the remote endpoint; use a local prompt if the provider is unavailable.
      let truthText = null;
      try {
        const apiUrl = "https://apis.davidcyriltech.my.id/truth";
        const res = await fetchFn(apiUrl, { signal: AbortSignal.timeout(10000) });
        if (res && res.ok) {
          const data = await res.json();
          truthText = data?.question || data?.result || data?.data?.question || null;
        }
      } catch (apiError) {
        console.warn("truth API unavailable; using built-in prompt:", apiError.message);
      }
      if (!truthText) {
        const prompts = ["What is one thing you have never told anyone in this group?", "What is your most embarrassing moment?", "Who was your first crush?", "What is one habit you want to change?"];
        truthText = prompts[Math.floor(Math.random() * prompts.length)];
      }

      const message = `🤔 @${rawTarget.split("@")[0]}, your truth question is:\n\n${truthText}`;

      // Send the truth message with contextInfo
      await sendMessageWithContext(message, mek, [rawTarget]);

    } catch (err) {
      console.error("Error in truth.js:", err);
      await sendMessageWithContext("⚠️ Error fetching truth. Try again later.");
    }
  },
};