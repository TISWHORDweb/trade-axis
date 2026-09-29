export const ENTRY_WINDOW_MS = 10 * 60 * 1000;
export const JUSTMARKET_URL = 'https://justmarkets.com';

export function isWinningClose(reason) {
  return reason === 'TP' || reason === 'TP1' || reason === 'TP2';
}

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function distance(a, b) {
  if (a == null || b == null) return null;
  return Math.abs(a - b);
}

/** Signed result from a closed signal. Uses price distance when an entry exists. */
export function tradeResultScore(trade) {
  if (!trade || trade.status !== 'closed') return 0;
  const entry = num(trade.entryPrice);
  const sl = num(trade.stopLoss);
  const tp1 = num(trade.takeProfit);
  const tp2 = num(trade.takeProfit2);

  if (entry != null && sl != null) {
    const risk = distance(entry, sl) || 0;
    if (trade.closeReason === 'TP2') return distance(entry, tp2 ?? tp1) || 0;
    if (isWinningClose(trade.closeReason)) return distance(entry, tp1) || 0;
    if (trade.closeReason === 'SL') return -risk;
    return 0;
  }

  if (isWinningClose(trade.closeReason)) return tp1 || 0;
  if (trade.closeReason === 'SL') return -(sl || 0);
  return 0;
}

/** Reward ÷ risk from prices. 20 risk and 60 reward → 3. */
export function riskRewardRatio(entry, target, stop) {
  const e = num(entry);
  const t = num(target);
  const s = num(stop);
  if (e == null || t == null || s == null) return null;
  const risk = Math.abs(e - s);
  if (risk === 0) return null;
  return Math.abs(t - e) / risk;
}

export function formatRiskReward(ratio) {
  if (ratio == null || !Number.isFinite(ratio)) return '—';
  const rounded = Math.round(ratio * 10) / 10;
  return `1:${rounded}`;
}

export function entryWindowState(createdAt, now = Date.now()) {
  const published = createdAt ? new Date(createdAt).getTime() : NaN;
  if (!Number.isFinite(published)) {
    return { expired: false, publishedLabel: '—' };
  }
  return {
    expired: now - published > ENTRY_WINDOW_MS,
    publishedLabel: new Date(published).toLocaleString(),
  };
}
