const axios = require('axios');

module.exports = {
    pattern: "weather",
    desc: "🌤 Get weather information for a location",
    react: "🌤",
    category: "other",
    filename: __filename,
    use: ".weather [city name]",

    execute: async (conn, message, m, { from, q, reply, sender }) => {
        // Helper function to send messages with contextInfo
        const sendMessageWithContext = async (text, quoted = message) => {
            return await conn.sendMessage(from, {
                text: text,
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
            if (!q) return await sendMessageWithContext("❗ Please provide a city name. Usage: .weather [city name]");
            
            // React 🌤
            if (module.exports.react) {
                await conn.sendMessage(from, { react: { text: module.exports.react, key: message.key } });
            }

            const apiKey = process.env.OPENWEATHER_API_KEY;
            if (!apiKey) {
                return await sendMessageWithContext("⚠️ Weather API is not configured. Add OPENWEATHER_API_KEY in your hosting environment.");
            }
            const url = "https://api.openweathermap.org/data/2.5/weather";
            const response = await axios.get(url, {
                params: { q, appid: apiKey, units: "metric" },
                timeout: 15000
            });
            const data = response.data;
            
            const weather = `
🌍 *Weather Information for ${data.name}, ${data.sys.country}* 🌍
🌡️ *Temperature*: ${data.main.temp}°C
🌡️ *Feels Like*: ${data.main.feels_like}°C
🌡️ *Min Temp*: ${data.main.temp_min}°C
🌡️ *Max Temp*: ${data.main.temp_max}°C
💧 *Humidity*: ${data.main.humidity}%
☁️ *Weather*: ${data.weather[0].main}
🌫️ *Description*: ${data.weather[0].description}
💨 *Wind Speed*: ${data.wind.speed} m/s
🔽 *Pressure*: ${data.main.pressure} hPa

*© _POWERED BY BAKAR X DANI_*
`;
            return await sendMessageWithContext(weather);
        } catch (e) {
            console.log(e);
            if (e.response && e.response.status === 404) {
                return await sendMessageWithContext("🚫 City not found. Please check the spelling and try again.");
            }
            return await sendMessageWithContext("⚠️ An error occurred while fetching the weather information. Please try again later.");
        }
    }
};