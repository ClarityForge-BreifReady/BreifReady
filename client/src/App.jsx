import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import ParticleBackground from './components/ParticleBackground';
import FloatingProps from './components/FloatingProps';
import Confetti from './components/Confetti';
import IntroScene from './components/IntroScene';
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
import { useOnline } from './hooks/useOnline';
import { loadSession, saveSession, hasPending, clearPending } from './utils/session';
import { shouldPlayIntro, markIntroSeen, prefersReducedMotion } from './utils/intro';
import { pageVariants } from './utils/motion';
import { FEATURES } from './config/features';

const page = { variants: pageVariants, initial: 'initial', animate: 'animate', exit: 'exit' };

export default function App() {
  const server = useServerStatus(); // also wakes the free-tier server while the intro plays
  const online = useOnline();

  // What was on screen before a refresh (pure read of sessionStorage)
  const [restored] = useState(() => loadSession());
  const session = useAnalyse(restored);
  const history = useHistory();
  const [draft, setDraft] = useDraft();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [burst, setBurst] = useState(0);
  const [introPhase, setIntroPhase] = useState(() => (!restored && shouldPlayIntro() ? 'playing' : 'done'));
  const [interrupted] = useState(() => !restored && hasPending());
  const [noticeOpen, setNoticeOpen] = useState(true);

  const { phase, brief, briefId, originalRequest, analyse, reset, cancel } = session;
  const { upsert } = history;

  const firstBriefRef = useRef(brief); // the restored brief (or null), so we do not re-save it
  const dirtyRef = useRef(null);

  const view =
    phase === 'connecting' ? 'loading'
    : phase === 'streaming' || phase === 'done' || (phase === 'error' && brief) ? 'brief'
    : 'input';
  const busy = phase === 'connecting' || phase === 'streaming';

  // One-time startup work
  useEffect(() => {
    clearPending();
    if (introPhase === 'playing') markIntroSeen(); // a refresh during the intro must not replay it
    if (restored) toast('Restored your brief after the refresh.', { icon: '↺', id: 'restored' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Intro lifecycle: playing -> leaving (fade out, app animates in) -> done
  const finishIntro = useCallback(() => setIntroPhase((p) => (p === 'playing' ? 'leaving' : p)), []);
  useEffect(() => {
    if (introPhase !== 'leaving') return undefined;
    const t = setTimeout(() => setIntroPhase('done'), 500);
    return () => clearTimeout(t);
  }, [introPhase]);
  const canReplay = FEATURES.intro && !prefersReducedMotion();
  const replayIntro = useCallback(() => {
    window.scrollTo(0, 0);
    setIntroPhase('playing');
  }, []);

  // Confetti only for a freshly generated brief, never for a restored or reopened one
  const prevPhase = useRef(phase);
  useEffect(() => {
    if ((prevPhase.current === 'streaming' || prevPhase.current === 'connecting') && phase === 'done') {
      setBurst((n) => n + 1);
    }
    prevPhase.current = phase;
  }, [phase]);

  // Save to History + the refresh snapshot (debounced, and flushed when the page is hidden)
  const flush = useCallback(() => {
    const snap = dirtyRef.current;
    if (!snap) return;
    dirtyRef.current = null;
    const updatedAt = Date.now();
    upsert({ id: snap.id, title: snap.title, request: snap.request, brief: snap.brief, updatedAt });
    saveSession({ id: snap.id, request: snap.request, brief: snap.brief, updatedAt });
  }, [upsert]);

  useEffect(() => {
    if (phase !== 'done' || !brief || !briefId || brief === firstBriefRef.current) {
      dirtyRef.current = null;
      return undefined;
    }
    dirtyRef.current = {
      id: briefId,
      title: brief.projectTitle || 'Untitled project',
      request: originalRequest,
      brief,
    };
    const timer = setTimeout(flush, 400);
    return () => clearTimeout(timer);
  }, [phase, brief, briefId, originalRequest, flush]);

  useEffect(() => {
    const onHide = () => flush();
    const onVisibility = () => {
      if (document.hidden) flush();
    };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [flush]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  const handleSubmit = useCallback(() => {
    const text = draft.trim();
    if (text) analyse(text);
  }, [draft, analyse]);

  const handleHome = useCallback(() => {
    if (view === 'loading') cancel();
    else if (view === 'brief') {
      flush(); // never lose a last-second edit
      reset();
      setDraft('');
    } else window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view, cancel, reset, setDraft, flush]);

  const backToTool = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => document.querySelector('.input-card textarea')?.focus({ preventScroll: true }), 500);
  }, []);

  const closeHistory = useCallback(() => setHistoryOpen(false), []);

  const notice =
    interrupted && noticeOpen && phase === 'idle'
      ? 'The page was refreshed while a brief was being generated. Generation cannot resume, but your text is still here. Press Generate to try again.'
      : null;

  return (
    <>
      {introPhase !== 'done' && <IntroScene leaving={introPhase === 'leaving'} onFinish={finishIntro} />}

      {introPhase !== 'playing' && (
        <div className="screen-only app-shell">
          <ParticleBackground />
          {view === 'input' && <FloatingProps />}
          <Confetti fire={burst} />
          <Navbar
            serverStatus={server}
            hasBrief={view === 'brief'}
            historyCount={history.entries.length}
            onHome={handleHome}
            onOpenHistory={() => setHistoryOpen(true)}
          />

          <main className="main">
            {!online && (
              <div className="offline-bar" role="status">
                You appear to be offline. Your text and saved briefs are safe. Reconnect to generate a new brief.
              </div>
            )}

            <AnimatePresence mode="wait">
              {view === 'input' && (
                <motion.div key="input" {...page}>
                  <InputSection
                    value={draft}
                    onChange={setDraft}
                    onSubmit={handleSubmit}
                    error={phase === 'error' ? session.error : null}
                    onDismissError={session.clearError}
                    notice={notice}
                    onDismissNotice={() => setNoticeOpen(false)}
                    serverStatus={server}
                  />
                </motion.div>
              )}
              {view === 'loading' && (
                <motion.div key="loading" {...page}>
                  <Loader slow={session.slow} onCancel={cancel} />
                </motion.div>
              )}
              {view === 'brief' && (
                <motion.div key="brief" {...page}>
                  <BriefOutput
                    brief={brief}
                    phase={phase}
                    received={session.received}
                    missingSections={session.missingSections}
                    statusMsg={session.statusMsg}
                    error={session.error}
                    originalRequest={originalRequest}
                    historySaved={history.storageOk}
                    onUpdate={session.updateItem}
                    onCancel={cancel}
                    onRetry={session.retry}
                    onHome={handleHome}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {view === 'input' && FEATURES.productInfo && <ProductInfo onTryIt={backToTool} />}
          </main>

          <footer className="foot">
            <span>
              Your request is sent to Groq&apos;s AI API for analysis and is not stored on BriefReady&apos;s server. Saved
              briefs live only in this browser.

              
              Want to see Intro again ?
            </span>
            {view === 'input' && canReplay && (
              <button type="button" className="link-btn foot-btn" onClick={replayIntro}>▶ Click here</button>
            )}
          </footer>

          <HistoryPanel
            open={historyOpen}
            entries={history.entries}
            activeId={briefId}
            busy={busy}
            storageOk={history.storageOk}
            onClose={closeHistory}
            onOpen={(entry) => {
              session.loadBrief(entry);
              setHistoryOpen(false);
            }}
            onDelete={history.remove}
            onClear={history.clear}
          />
        </div>
      )}

      {phase === 'done' && brief && <PrintableBrief brief={brief} originalRequest={originalRequest} />}
    </>
  );
}