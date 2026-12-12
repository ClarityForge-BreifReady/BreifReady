import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ParticleBackground from './components/ParticleBackground';
import FloatingProps from './components/FloatingProps';
import Confetti from './components/Confetti';
import Navbar from './components/Navbar';
import InputSection from './components/InputSection';
import ProductInfo from './components/ProductInfo';
import Loader from './components/Loader';
import BriefOutput from './components/BriefOutput';
import HistoryPanel from './components/HistoryPanel';
import PrintableBrief from './components/PrintableBrief';
import { useAnalyse } from './hooks/useAnalyse';
import { useHistory } from './hooks/useHistory';
import { useDraft } from './hooks/useDraft';
import { useServerStatus } from './hooks/useServerStatus';
import { pageVariants } from './utils/motion';
import { FEATURES } from './config/features';

const page = { variants: pageVariants, initial: 'initial', animate: 'animate', exit: 'exit' };

export default function App() {
  const server = useServerStatus();
  const session = useAnalyse();
  const history = useHistory();
  const [draft, setDraft] = useDraft();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [burst, setBurst] = useState(0);

  const { phase, brief, briefId, originalRequest, analyse, reset, cancel } = session;
  const { upsert } = history;

  const view =
    phase === 'connecting' ? 'loading'
    : phase === 'streaming' || phase === 'done' || (phase === 'error' && brief) ? 'brief'
    : 'input';
  const busy = phase === 'connecting' || phase === 'streaming';

  // Confetti only for a freshly generated brief, never when reopening one from History
  const prevPhase = useRef(phase);
  useEffect(() => {
    if ((prevPhase.current === 'streaming' || prevPhase.current === 'connecting') && phase === 'done') {
      setBurst((n) => n + 1);
    }
    prevPhase.current = phase;
  }, [phase]);

  useEffect(() => {
    if (phase !== 'done' || !brief || !briefId) return undefined;
    const timer = setTimeout(() => {
      upsert({ id: briefId, title: brief.projectTitle || 'Untitled project', request: originalRequest, brief, updatedAt: Date.now() });
    }, 500);
    return () => clearTimeout(timer);
  }, [phase, brief, briefId, originalRequest, upsert]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [view]);

  const handleSubmit = useCallback(() => {
    const text = draft.trim();
    if (text) analyse(text);
  }, [draft, analyse]);

  const handleHome = useCallback(() => {
    if (view === 'loading') cancel();
    else if (view === 'brief') { reset(); setDraft(''); }
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view, cancel, reset, setDraft]);

  const backToTool = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => document.querySelector('.input-card textarea')?.focus({ preventScroll: true }), 500);
  }, []);

  const closeHistory = useCallback(() => setHistoryOpen(false), []);

  return (
    <>
      <div className="screen-only app-shell">
        <ParticleBackground />
        {view === 'input' && <FloatingProps />}
        <Confetti fire={burst} />
        <Navbar serverStatus={server} hasBrief={view === 'brief'} historyCount={history.entries.length} onHome={handleHome} onOpenHistory={() => setHistoryOpen(true)} />

        <main className="main">
          <AnimatePresence mode="wait">
            {view === 'input' && (
              <motion.div key="input" {...page}>
                <InputSection value={draft} onChange={setDraft} onSubmit={handleSubmit}
                  error={phase === 'error' ? session.error : null} onDismissError={session.clearError} serverStatus={server} />
              </motion.div>
            )}
            {view === 'loading' && (<motion.div key="loading" {...page}><Loader slow={session.slow} onCancel={cancel} /></motion.div>)}
            {view === 'brief' && (
              <motion.div key="brief" {...page}>
                <BriefOutput brief={brief} phase={phase} received={session.received} missingSections={session.missingSections}
                  statusMsg={session.statusMsg} error={session.error} originalRequest={originalRequest}
                  historySaved={history.storageOk} onUpdate={session.updateItem} onCancel={cancel}
                  onRetry={session.retry} onHome={handleHome} />
              </motion.div>
            )}
          </AnimatePresence>
          {view === 'input' && FEATURES.productInfo && <ProductInfo onTryIt={backToTool} />}
        </main>

        <footer className="foot">
          Your request is sent to Groq&apos;s AI API for analysis and is not stored on BriefReady&apos;s server. Saved briefs live only in this browser.
        </footer>

        <HistoryPanel open={historyOpen} entries={history.entries} activeId={briefId} busy={busy} storageOk={history.storageOk}
          onClose={closeHistory} onOpen={(entry) => { session.loadBrief(entry); setHistoryOpen(false); }}
          onDelete={history.remove} onClear={history.clear} />
      </div>

      {phase === 'done' && brief && <PrintableBrief brief={brief} originalRequest={originalRequest} />}
    </>
  );
}