'use client';

import { entryWindowState, JUSTMARKET_URL } from '../../utils/signalMath';

export function SignalDisclaimer({ createdAt }) {
  const { expired, publishedLabel } = entryWindowState(createdAt);
  return (
    <p className={`cr-signal-disclaimer ${expired ? 'is-closed' : ''}`}>
      Published {publishedLabel}. Do not enter this signal more than 10 minutes after it was published.
      {expired ? ' Entry window has passed.' : ''}
    </p>
  );
}

export function SignalLevels({ trade }) {
  const broker = trade.brokerLink || JUSTMARKET_URL;
  return (
    <>
      <div>
        <dt>Order</dt>
        <dd>{trade.orderType === 'limit' ? 'Limit' : 'Market'}</dd>
      </div>
      <div>
        <dt>Entry</dt>
        <dd>{trade.entryPrice ?? '—'}</dd>
      </div>
      <div>
        <dt>Take profit 1</dt>
        <dd>{trade.takeProfit ?? '—'}</dd>
      </div>
      <div>
        <dt>Take profit 2</dt>
        <dd>{trade.takeProfit2 ?? '—'}</dd>
      </div>
      <div>
        <dt>Stop loss</dt>
        <dd>{trade.stopLoss ?? '—'}</dd>
      </div>
      <div>
        <dt>Broker</dt>
        <dd>
          <a href={broker} target="_blank" rel="noreferrer">
            JustMarket
          </a>
        </dd>
      </div>
      {trade.adminNote ? (
        <div>
          <dt>Update</dt>
          <dd>{trade.adminNote}</dd>
        </div>
      ) : null}
    </>
  );
}
