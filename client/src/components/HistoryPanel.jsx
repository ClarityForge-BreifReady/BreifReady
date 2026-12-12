import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

function timeAgo(ts) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

export default function HistoryPanel({ open, entries, activeId, busy, storageOk, onClose, onOpen, onDelete, onClear }) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    if (!open) {
      setConfirmClear(false);
      setPendingDelete(null);
      return undefined;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const len = (e, k) => (Array.isArray(e.brief?.[k]) ? e.brief[k].length : 0);

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="overlay" className="drawer-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      )}
      {open && (
        <motion.aside
          key="drawer"
          className="drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Saved briefs"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        >
          <div className="drawer-head">
            <div>
              <h2>Saved briefs</h2>
              <p className="muted small">{entries.length} of 10 · newest first</p>
            </div>
            <button className="banner-close" onClick={onClose} aria-label="Close history" autoFocus>×</button>
          </div>

          <p className="drawer-note">
            🔒 Saved only in this browser (localStorage). Nothing here is uploaded to our server.
            {!storageOk && ' Saving is currently unavailable in this browser mode.'}
          </p>

          <div className="drawer-list">
            {entries.length === 0 ? (
              <div className="empty">
                <div className="empty-icon">🗂️</div>
                <h4>No saved briefs yet</h4>
                <p>Every brief you generate is saved here automatically so you can reopen and keep editing it.</p>
              </div>
            ) : (
              entries.map((e, i) => (
                <motion.div
                  key={e.id}
                  className={`h-item ${e.id === activeId ? 'h-item-active' : ''}`}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <div className="h-title">{e.title || 'Untitled project'}</div>
                  <div className="h-meta">
                    {timeAgo(e.updatedAt)} · ✅ {len(e, 'confirmed')} · ⚠️ {len(e, 'unclear')} · ❌ {len(e, 'missing')}
                  </div>
                  <div className="h-actions">
                    <button
                      className="mini-btn"
                      disabled={busy}
                      title={busy ? 'Finish or stop the current analysis first' : ''}
                      onClick={() => onOpen(e)}
                    >
                      Open
                    </button>
                    {pendingDelete === e.id ? (
                      <>
                        <button className="mini-btn danger" onClick={() => { onDelete(e.id); setPendingDelete(null); }}>Confirm delete</button>
                        <button className="mini-btn" onClick={() => setPendingDelete(null)}>Cancel</button>
                      </>
                    ) : (
                      <button className="mini-btn" onClick={() => setPendingDelete(e.id)}>Delete</button>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {entries.length > 0 && (
            <div className="drawer-foot">
              {confirmClear ? (
                <>
                  <span className="small">Delete all {entries.length} saved briefs?</span>
                  <button className="mini-btn danger" onClick={() => { onClear(); setConfirmClear(false); }}>Yes, clear all</button>
                  <button className="mini-btn" onClick={() => setConfirmClear(false)}>Cancel</button>
                </>
              ) : (
                <button className="mini-btn" onClick={() => setConfirmClear(true)}>Clear all history</button>
              )}
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}