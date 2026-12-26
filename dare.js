let fetchFn;
try {
  fetchFn = global.fetch || require("node-fetch");
} catch {
  fetchFn = global.fetch;
}

module.exports = {
  pattern: "dare",
  desc: "Give a dare to a user",
  category: "fun",
  react: "🎲",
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
            newsletterJid: "120363378786516098@newsletter",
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
        return await sendMessageWithContext("Please mention or reply to a user.\nUsage: `.dare @user`");
      }

      // React first
      if (module.exports.react) {
        await conn.sendMessage(from, {
          react: { text: module.exports.react, key: mek.key },
        });
      }

      // Try the remote endpoint; use a local prompt if the provider is unavailable.
      let dareText = null;
      try {
        const apiUrl = "https://apis.davidcyriltech.my.id/dare";
        const res = await fetchFn(apiUrl, { signal: AbortSignal.timeout(10000) });
        if (res && res.ok) {
          const data = await res.json();
          dareText = data?.question || data?.result || data?.data?.question || null;
        }
      } catch (apiError) {
        console.warn("dare API unavailable; using built-in prompt:", apiError.message);
      }
      if (!dareText) {
        const prompts = ["Do your best impression of someone in this group.", "Sing the chorus of your favourite song.", "Tell the group a funny story about yourself.", "Speak in a different accent for the next three messages."];
        dareText = prompts[Math.floor(Math.random() * prompts.length)];
      }

      const message = `🎲 @${rawTarget.split("@")[0]}, your dare is:\n\n${dareText}`;

      // Send the dare message with contextInfo
      await sendMessageWithContext(message, mek, [rawTarget]);

    } catch (err) {
      console.error("Error in dare.js:", err);
      await sendMessageWithContext("⚠️ Error fetching dare. Try again later.");
    }
  },
};