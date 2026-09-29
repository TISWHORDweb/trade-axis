'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from '../../lib/router';
import { ArrowLeft } from 'lucide-react';
import CreatorShell from '../../components/creator/CreatorShell';
import TradeSearchBar from '../../components/creator/TradeSearchBar';
import TradeTypeFilter from '../../components/creator/TradeTypeFilter';
import AssetAvatar from '../../components/creator/AssetAvatar';
import { useConfirm } from '../../context/ConfirmContext';
import { tradeService } from '../../services/tradeService';
import { filterTrades, getTradeTypeCounts } from '../../utils/filterTrades';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { SignalDisclaimer, SignalLevels } from '../../components/common/SignalDisclaimer';
import toast from 'react-hot-toast';

const CLOSE_CONFIRM = {
  TP1: {
    title: 'Close at Take Profit 1?',
    message: 'This marks the signal closed at take profit 1 and notifies subscribers.',
    confirmLabel: 'Close as TP1',
    variant: 'success',
  },
  TP2: {
    title: 'Close at Take Profit 2?',
    message: 'This marks the signal closed at take profit 2 and notifies subscribers.',
    confirmLabel: 'Close as TP2',
    variant: 'success',
  },
  TP: {
    title: 'Close at Take Profit?',
    message: 'This will mark the trade as closed with a TP outcome and notify subscribers.',
    confirmLabel: 'Close as TP',
    variant: 'success',
  },
  SL: {
    title: 'Close at Stop Loss?',
    message: 'This will mark the trade as closed with an SL outcome and notify subscribers.',
    confirmLabel: 'Close as SL',
    variant: 'danger',
  },
  Manual: {
    title: 'Manual close?',
    message: 'Close this trade manually. Subscribers will see it as a manual close.',
    confirmLabel: 'Close manually',
    variant: 'warning',
  },
};

const ActiveTrades = () => {
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const initialLoad = useRef(true);

  const typeCounts = useMemo(() => getTradeTypeCounts(trades), [trades]);
  const filteredTrades = useMemo(
    () => filterTrades(trades, search, typeFilter),
    [trades, search, typeFilter]
  );

  useEffect(() => {
    loadTrades();
    const interval = setInterval(loadTrades, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadTrades = async () => {
    try {
      const data = await tradeService.getActiveTrades();
      const list = Array.isArray(data) ? data : [];
      setTrades(list);
      setNotes((prev) => {
        const next = { ...prev };
        list.forEach((t) => {
          if (next[t._id] == null) next[t._id] = t.adminNote || '';
        });
        return next;
      });
    } catch {
      if (initialLoad.current) toast.error('Failed to load trades');
    } finally {
      if (initialLoad.current) {
        initialLoad.current = false;
        setLoading(false);
      }
    }
  };

  const handleCloseTrade = async (tradeId, closeReason) => {
    const opts = CLOSE_CONFIRM[closeReason] || CLOSE_CONFIRM.Manual;
    const ok = await confirm(opts);
    if (!ok) return;
    try {
      await tradeService.closeTrade(tradeId, closeReason);
      toast.success('Signal closed');
      loadTrades();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to close trade'));
    }
  };

  const saveNote = async (tradeId) => {
    try {
      await tradeService.updateAdminNote(tradeId, notes[tradeId] || '');
      toast.success('Signal note saved');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save note'));
    }
  };

  return (
    <CreatorShell
      title="Active signals"
      subtitle="Live signals — updates every 5 seconds"
      activeNav="active-trades"
      loading={loading}
      topAction={
        <button type="button" className="cr-btn-ghost" onClick={() => navigate('/creator/dashboard')}>
          <ArrowLeft size={16} />
          Overview
        </button>
      }
    >
      {!loading && trades.length > 0 && (
        <div className="cr-trades-filters">
          <TradeTypeFilter value={typeFilter} onChange={setTypeFilter} counts={typeCounts} />
          <TradeSearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search symbol, type, package…"
            filteredCount={filteredTrades.length}
            totalCount={trades.length}
          />
        </div>
      )}

      {!loading && trades.length === 0 ? (
        <div className="cr-card cr-empty">
          <h3>No active signals</h3>
          <p>Publish a signal. Every active subscriber can see it.</p>
          <button
            type="button"
            className="cr-btn-primary cr-btn-sm"
            style={{ marginTop: 20, width: 'auto' }}
            onClick={() => navigate('/creator/dashboard?view=trade')}
          >
            New signal
          </button>
        </div>
      ) : !loading && filteredTrades.length === 0 ? (
        <div className="cr-card cr-empty">
          <h3>No matches</h3>
          <p>No active trades match &ldquo;{search}&rdquo;.</p>
          <button type="button" className="cr-dash-link" style={{ marginTop: 12 }} onClick={() => setSearch('')}>
            Clear search
          </button>
        </div>
      ) : (
        !loading && (
        <div className="cr-trade-grid">
          {filteredTrades.map((trade) => (
            <article
              key={trade._id}
              className={`cr-card cr-trade-card ${trade.type === 'BUY' ? 'buy' : 'sell'}`}
            >
              <div className="cr-trade-head">
                <span className="cr-trade-head__left">
                  <AssetAvatar symbol={trade.asset?.symbol} size={32} />
                  <span className="cr-trade-symbol">{trade.asset?.symbol || '—'}</span>
                </span>
                <span className={`cr-trade-badge ${trade.type === 'BUY' ? 'buy' : 'sell'}`}>{trade.type}</span>
              </div>
              <SignalDisclaimer createdAt={trade.createdAt} />
              <dl className="cr-trade-meta">
                <SignalLevels trade={trade} />
                <div>
                  <dt>PIP</dt>
                  <dd>{trade.pip}</dd>
                </div>
                <div>
                  <dt>Spread</dt>
                  <dd>{trade.spread}</dd>
                </div>
              </dl>
              <div className="cr-field">
                <span className="cr-field-label">Modification note</span>
                <textarea
                  className="cr-input"
                  rows={2}
                  value={notes[trade._id] ?? ''}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [trade._id]: e.target.value }))}
                  placeholder="Update subscribers if levels change"
                />
                <button type="button" className="cr-btn-ghost cr-btn-sm" onClick={() => saveNote(trade._id)}>
                  Save note
                </button>
              </div>
              <div className="cr-trade-actions">
                <button type="button" className="cr-btn-tp" onClick={() => handleCloseTrade(trade._id, 'TP1')}>
                  Close TP1
                </button>
                <button type="button" className="cr-btn-tp" onClick={() => handleCloseTrade(trade._id, 'TP2')}>
                  Close TP2
                </button>
                <button type="button" className="cr-btn-sl" onClick={() => handleCloseTrade(trade._id, 'SL')}>
                  Close SL
                </button>
                <button type="button" className="cr-btn-manual" onClick={() => handleCloseTrade(trade._id, 'Manual')}>
                  Manual
                </button>
              </div>
            </article>
          ))}
        </div>
        )
      )}
    </CreatorShell>
  );
};

export default ActiveTrades;
