import Notification from '../models/Notification.model.js';
import Subscription from '../models/Subscription.model.js';
import Trade from '../models/Trade.model.js';

export async function createNotification({ recipient, type, title, message, meta = {}, link = null }) {
  return Notification.create({
    recipient,
    type,
    title,
    message,
    meta,
    link,
  });
}

export async function createNotificationsBulk(items) {
  if (!items.length) return [];
  return Notification.insertMany(items);
}

function subscriptionUnlocksSignals(sub) {
  const price = Number(sub?.package?.price || 0);
  const planKey = sub?.package?.planKey;
  return price > 0 || ['coin', 'weekly', 'monthly'].includes(planKey);
}

/**
 * In-app alerts for subscribers with a paid, unexpired plan.
 * Telegram is a separate teaser and never includes levels.
 */
export async function notifySubscribersForTrade(tradeId, event) {
  const trade = await Trade.findById(tradeId).populate('asset', 'symbol');

  if (!trade) return;

  const now = new Date();
  const subs = await Subscription.find({
    creator: trade.creator,
    status: 'active',
    expiryDate: { $gt: now },
  }).populate('package', 'price planKey name');

  const subscriberIds = subs.filter(subscriptionUnlocksSignals).map((s) => s.subscriber);
  if (!subscriberIds.length) return;

  const symbol = trade.asset?.symbol || 'Asset';

  let title;
  let message;
  let type;
  let link;

  if (event === 'created') {
    type = 'trade_created';
    title = 'New signal';
    message = `${symbol} — open Active signals to view the levels.`;
    link = '/subscriber/trades/active';
  } else {
    type = 'trade_closed';
    title = 'Signal closed';
    message = `${symbol} was updated. Open your dashboard for the result.`;
    link = '/subscriber/trades/completed';
  }

  await createNotificationsBulk(
    subscriberIds.map((recipient) => ({
      recipient,
      type,
      title,
      message,
      meta: {
        tradeId: trade._id,
        closeReason: trade.closeReason,
        tradeType: trade.type,
        symbol,
      },
      link,
    }))
  );
}

export function notifyCreatorAsync(payload) {
  createNotification(payload).catch((err) => {
    console.error('Failed to create creator notification:', err.message);
  });
}

export function notifyTradeSubscribersAsync(tradeId, event) {
  notifySubscribersForTrade(tradeId, event).catch((err) => {
    console.error('Failed to notify subscribers for trade:', err.message);
  });
  if (event === 'created') {
    notifyTelegramGroup(tradeId).catch((err) => {
      console.error('Failed to post Telegram notice:', err.message);
    });
  }
}

/**
 * Group message is a teaser only.
 * Telegram shows the same text to everyone in the chat, including people who never paid.
 * Entry, targets, and stops stay on the dashboard.
 *
 * Setup:
 * 1. In Telegram, open @BotFather and send /newbot. Copy the token.
 * 2. Create the group, add the bot, and make it an admin so it can post.
 * 3. Send any message in the group, then open
 *    https://api.telegram.org/bot<TOKEN>/getUpdates
 *    and copy the chat id (usually a negative number like -100...).
 * 4. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, then restart the server.
 */
function publicLoginUrl() {
  const base = String(process.env.FRONTEND_URL || '').trim().replace(/\/$/, '');
  if (!/^https?:\/\//i.test(base)) return '';
  try {
    const host = new URL(base).hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return '';
    return `${base}/login`;
  } catch {
    return '';
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function notifyTelegramGroup(tradeId) {
  const token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(process.env.TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return;

  const trade = await Trade.findById(tradeId).select('_id createdAt');
  if (!trade) return;

  const loginUrl = publicLoginUrl();
  const lines = [
    '📈 <b>New Sigmora signal</b>',
    '',
    '🟢 <b>Status:</b> Live',
    '📋 <b>Details:</b> A signal was just published',
    '🔐 <b>Access:</b> Subscribers only',
    '',
    loginUrl
      ? `👉 <a href="${escapeHtml(loginUrl)}">Open your dashboard to view the levels</a>`
      : '👉 Open your Sigmora dashboard to view the levels',
  ];

  const payload = {
    chat_id: chatId,
    text: lines.join('\n'),
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  };
  if (loginUrl) {
    payload.reply_markup = {
      inline_keyboard: [[{ text: '📊 Open dashboard', url: loginUrl }]],
    };
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body.slice(0, 300));
  }
}
