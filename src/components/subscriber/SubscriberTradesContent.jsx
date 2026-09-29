'use client';

import { useState, useMemo } from 'react';
import { useNavigate } from '../../lib/router';
import { ArrowLeft } from 'lucide-react';
import TradeSearchBar from '../creator/TradeSearchBar';
import TradeTypeFilter from '../creator/TradeTypeFilter';
import AssetAvatar from '../creator/AssetAvatar';
import TradeEngagement from './TradeEngagement';
import { filterTrades, getTradeTypeCounts } from '../../utils/filterTrades';
import { SignalDisclaimer, SignalLevels } from '../common/SignalDisclaimer';

const SubscriberTradesContent = ({ trades, variant = 'active', onTradeUpdated }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const typeCounts = useMemo(() => getTradeTypeCounts(trades), [trades]);
  const filteredTrades = useMemo(
    () => filterTrades(trades, search, typeFilter),
    [trades, search, typeFilter]
  );

  const isActive = variant === 'active';
  const emptyTitle = isActive ? 'No active trades' : 'No completed trades yet';
  const emptyMessage = isActive
    ? 'Subscribe to Coin, Weekly, or Monthly to see every live signal.'
    : 'Closed signals appear here while your subscription is active.';

  return (
    <>
      {trades.length > 0 && (
        <div className="cr-trades-filters">
          <TradeTypeFilter value={typeFilter} onChange={setTypeFilter} counts={typeCounts} />
          <TradeSearchBar
            value={search}
            onChange={setSearch}
            placeholder={
              isActive
                ? 'Search symbol, type, status…'
                : 'Search symbol, type, close reason…'
            }
            filteredCount={filteredTrades.length}
            totalCount={trades.length}
          />
        </div>
      )}

      {trades.length === 0 ? (
        <div className="cr-card cr-empty">
          <h3>{emptyTitle}</h3>
          <p>{emptyMessage}</p>
          <button
            type="button"
            className="cr-btn-ghost cr-btn-with-icon"
            style={{ marginTop: 16 }}
            onClick={() => navigate('/subscriber/dashboard')}
          >
            <ArrowLeft size={16} />
            Back to overview
          </button>
        </div>
      ) : filteredTrades.length === 0 ? (
        <div className="cr-card cr-empty">
          <h3>No matches</h3>
          <p>
            No {isActive ? 'active' : 'completed'} trades match &ldquo;{search}&rdquo;.
          </p>
          <button type="button" className="cr-dash-link" style={{ marginTop: 12 }} onClick={() => setSearch('')}>
            Clear search
          </button>
        </div>
      ) : (
        <div className="cr-trade-grid">
          {filteredTrades.map((trade) => (
            <article
              key={trade._id}
              className={`cr-card cr-trade-card ${trade.type === 'BUY' ? 'buy' : 'sell'}`}
            >
              <div className="cr-trade-head">
                <div className="cr-trade-head__left">
                  <AssetAvatar symbol={trade.asset?.symbol} size={32} />
                  <span className="cr-trade-symbol">{trade.asset?.symbol || '—'}</span>
                  <span className={`cr-trade-badge ${trade.type === 'BUY' ? 'buy' : 'sell'}`}>
                    {trade.type}
                  </span>
                </div>
                {isActive && trade.status === 'active' && (
                  <span className="cr-status-pill cr-status-pill--active">Live</span>
                )}
              </div>
              <SignalDisclaimer createdAt={trade.createdAt} />
              <dl className="cr-trade-meta">
                <SignalLevels trade={trade} />
                {isActive ? (
                  <>
                    <div>
                      <dt>PIP</dt>
                      <dd>{trade.pip}</dd>
                    </div>
                    <div>
                      <dt>Spread</dt>
                      <dd>{trade.spread}</dd>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <dt>PIP</dt>
                      <dd>{trade.pip}</dd>
                    </div>
                    <div>
                      <dt>Spread</dt>
                      <dd>{trade.spread}</dd>
                    </div>
                    <div>
                      <dt>Closed</dt>
                      <dd>{trade.closeReason || '—'}</dd>
                    </div>
                    <div>
                      <dt>Closed At</dt>
                      <dd>{trade.closedAt ? new Date(trade.closedAt).toLocaleString() : '—'}</dd>
                    </div>
                  </>
                )}
                <div>
                  <dt>Academy</dt>
                  <dd>{trade.creator?.creatorName || '—'}</dd>
                </div>
              </dl>
              <TradeEngagement trade={trade} onUpdated={onTradeUpdated} />
            </article>
          ))}
        </div>
      )}
    </>
  );
};

export default SubscriberTradesContent;
