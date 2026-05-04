const crypto = require('crypto');
const { db } = require('../db');
const { webhooks } = require('../db/schema');
const logger = require('../utils/logger');

/**
 * 8A/8B — Enterprise Webhook Dispatcher
 */
const dispatchWebhook = async (eventType, payload) => {
  try {
    const activeWebhooks = await db.select().from(webhooks);

    for (const hook of activeWebhooks) {
      let data = { event: eventType, timestamp: new Date(), data: payload };

      // 8D — Format for popular platforms
      if (hook.url.includes('discord.com')) {
        const fields = [];
        if (payload.ip) fields.push({ name: 'Source IP', value: payload.ip, inline: true });
        if (payload.actions) fields.push({ name: 'Recommended Actions', value: payload.actions.map(a => `\`${a}\``).join(', ') });

        data = {
          content: `🚨 **NEMISIS-X Security Alert**: ${eventType}`,
          embeds: [{
            title: eventType.toUpperCase(),
            description: payload.message || 'Suspicious activity detected.',
            fields: fields,
            color: eventType.includes('panic') || eventType.includes('honeypot') ? 15158332 : 15844367,
            footer: { text: `NEMISIS-X Enterprise SOC | Instance: ${process.env.NODE_ENV}` }
          }]
        };
      } else if (hook.url.includes('slack.com')) {
        data = {
          text: `*NEMISIS-X Security Alert*: ${eventType}\n*IP*: ${payload.ip || 'Unknown'}\n*Action Required*: ${payload.actions ? payload.actions.join(', ') : 'Monitor'}\n\`\`\`${JSON.stringify(payload, null, 2)}\`\`\``
        };
      }

      const dataString = JSON.stringify(data);
      const signature = crypto.createHmac('sha256', hook.secret || 'default_secret')
        .update(dataString)
        .digest('hex');

      // 8C — Dispatch with retry logic
      sendWithRetry(hook.url, dataString, signature, 0);
    }
  } catch (err) {
    logger.error('Webhook Dispatch Error:', err);
  }
};

const sendWithRetry = async (url, body, signature, attempt = 0) => {
  const maxRetries = 3;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Nemesis-Signature': signature,
        'X-Nemesis-Event': 'security_alert'
      },
      body
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    logger.info('WEBHOOK_DISPATCHED', { url, status: response.status });
  } catch (err) {
    if (attempt < maxRetries) {
      const delay = Math.pow(2, attempt) * 1000;
      setTimeout(() => sendWithRetry(url, body, signature, attempt + 1), delay);
    } else {
      logger.error('WEBHOOK_FAILED_MAX_RETRIES', { url, error: err.message });
    }
  }
};

module.exports = { dispatchWebhook };
