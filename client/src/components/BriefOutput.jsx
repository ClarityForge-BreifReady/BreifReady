import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import BriefCard from './BriefCard';
import Checklist from './Checklist';
import QuestionList from './QuestionList';
import EmptyState from './EmptyState';
import CoverageGrid from './CoverageGrid';
import HighlightedRequest from './HighlightedRequest';
import Mascot from './Mascot';
import { SkeletonCards, SkeletonLine } from './Skeleton';
import { ClarityRing, RiskMeter, useCountUp } from './Meters';
import { listVariants } from '../utils/motion';
import { copyToClipboard, formatBriefAsText } from '../utils/copyToClipboard';
import { briefToMarkdown, downloadText, slugify, printBrief } from '../utils/exporters';
import { readUi, writeUi } from '../utils/uiState';

const TABS = [
  { id: 'confirmed', label: 'Confirmed', icon: '✅', color: '#10b981' },
  { id: 'unclear', label: 'Unclear', icon: '⚠️', color: '#f59e0b' },
  { id: 'missing', label: 'Missing', icon: '❌', color: '#ef4444' },
  { id: 'checklist', label: 'Checklist', icon: '📋', color: '#a78bfa' },
  { id: 'questions', label: 'Questions', icon: '❓', color: '#e94560' },
];
const INFO = {
  confirmed: ['Confirmed requirements', 'Stated explicitly in the request and quoted from it. Click any text to edit.'],
  unclear: ['Unclear items', 'Mentioned but ambiguous. The client needs to clarify these before work starts.'],
  missing: ['Missing decisions', 'Not mentioned at all. Resolve these before you start building.'],
  checklist: ['Deliverables checklist', 'Tick items off, and click any text to edit it.'],
  questions: ['Questions for the client', 'Ordered by impact. Add the client’s answers as they come in.'],
};
const EMPTY = {
  confirmed: ['🔍', 'Nothing could be confirmed', 'The request does not state anything concrete enough to quote. Add specifics (pages, features, dates) and generate again.'],
  unclear: ['✨', 'Nothing ambiguous found', 'Every stated requirement was specific enough.'],
  missing: ['🎉', 'No missing decisions flagged', 'The request appears to cover the key decisions.'],
  checklist: ['📋', 'No checklist items', 'No deliverables could be derived from this request.'],
  questions: ['💬', 'No questions needed', 'Nothing important is left to ask the client.'],
};

function CountCard({ label, icon, count, color, ready, onClick }) {
  const shown = useCountUp(count);
  return (
    <button className="count-card" onClick={onClick} style={{ background: `${color}12`, border: `1px solid ${color}30` }}>
      <strong style={{ color }}>{ready ? shown : '—'}</strong>
      <span>{icon} {label}</span>
    </button>
  );
}

export default function BriefOutput({
  brief, phase, received, missingSections, statusMsg, error, originalRequest, historySaved,
  onUpdate, onCancel, onRetry, onHome,
}) {
  const [active, setActive] = useState(() => {
    const t = readUi().tab;
    return TABS.some((x) => x.id === t) ? t : 'confirmed';
  });
  const [showOriginal, setShowOriginal] = useState(true);
  const [compact, setCompact] = useState(() => readUi().compact === true);
  const [bannerOpen, setBannerOpen] = useState(true);
  const tabRefs = useRef({});
  const tabsEl = useRef(null);
  useEffect(() => {
    writeUi({ tab: active, compact });
  }, [active, compact]);

  const streaming = phase === 'streaming';
  const done = phase === 'done';
  const failed = phase === 'error';
  const has = (k) => received.includes(k);
  const list = (k) => (Array.isArray(brief?.[k]) ? brief[k] : []);

  const c = list('confirmed').length;
  const u = list('unclear').length;
  const m = list('missing').length;
  const coverage = list('coverage');
  const covScore = coverage.length >= 4
    ? Math.round((coverage.reduce((s, x) => s + (x.status === 'covered' ? 1 : x.status === 'partial' ? 0.5 : 0), 0) / coverage.length) * 100)
    : null;
  const countsReady = has('confirmed') && has('unclear') && has('missing');
  const fallbackScore = countsReady && c + u + m > 0 ? Math.round((c / (c + u + m)) * 100) : null;
  const score = covScore ?? fallbackScore;
  const scoreTitle = covScore !== null
    ? 'Readiness = how much of a standard brief this request settles'
    : 'Clarity = confirmed ÷ (confirmed + unclear + missing)';

  const quoted = [...list('confirmed'), ...list('unclear')].filter((x) => x.source);
  const verifiedCount = quoted.filter((x) => x.verified === true).length;
  const highMissing = list('missing').filter((x) => x.priority === 'high').length;
  const canExport = done && brief;
  const nextIdx = TABS.findIndex((t) => !has(t.id));
  const tab = TABS.find((t) => t.id === active) || TABS[0];

  const jumpTo = (id) => {
    setActive(id);
    tabsEl.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const exportMd = () => {
    downloadText(`${slugify(brief.projectTitle)}-brief.md`, briefToMarkdown(brief, originalRequest));
    toast.success('Markdown file downloaded');
  };
  const exportPdf = () => {
    toast('In the print dialog, choose “Save as PDF”.', { icon: '🖨️' });
    setTimeout(() => printBrief(brief.projectTitle), 400);
  };
  const onTabKey = (e, idx) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (idx + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    setActive(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  };

  const renderPanel = () => {
    const items = list(active);
    if (!has(active)) {
      if (streaming) return <SkeletonCards count={3} />;
      return <EmptyState icon="⏳" title="This section was not generated" text="The response ended before this part was ready. Try again to get the full brief." action={onRetry ? { label: 'Retry', onClick: onRetry } : null} />;
    }
    if (items.length === 0) {
      const [icon, title, text] = EMPTY[active];
      return <EmptyState icon={icon} title={title} text={text} />;
    }
    if (active === 'checklist') return <Checklist items={items} onChange={(i, patch) => onUpdate('checklist', i, patch)} />;
    if (active === 'questions') return <QuestionList items={items} title={brief.projectTitle} onChange={(i, patch) => onUpdate('questions', i, patch)} />;
    return (
      <motion.div className="card-list" variants={listVariants} initial="hidden" animate="show">
        {items.map((item, i) => (
          <BriefCard key={`${active}-${i}`} item={item} type={active} compact={compact} onChange={(patch) => onUpdate(active, i, { ...patch, edited: true })} />
        ))}
      </motion.div>
    );
  };

  return (
    <div className="brief-view">
      {failed && (
        <div className="error-banner" role="alert">
          <span>{error || 'The analysis was interrupted.'} Showing what was generated so far.</span>
          {onRetry && <button className="mini-btn" onClick={onRetry}>Retry</button>}
        </div>
      )}
      {done && missingSections.length > 0 && (
        <div className="warn-banner" role="alert">
          <span>The AI response was cut off, so some sections are missing.</span>
          {onRetry && <button className="mini-btn" onClick={onRetry}>Retry</button>}
        </div>
      )}

      <AnimatePresence initial={false}>
        {streaming && (
          <motion.div key="pipeline" className="pipeline glass" initial={{ opacity: 0, height: 0, marginBottom: 0 }} animate={{ opacity: 1, height: 'auto', marginBottom: 16 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }}>
            <div className="pipeline-inner">
              <Mascot mood="thinking" size={54} />
              <div className="pipeline-main">
                <div className="pipe-steps">
                  {TABS.map((t, i) => (
                    <div key={t.id} className={`pipe-step ${has(t.id) ? 'done' : ''}`}>
                      <span className="pipe-dot">{has(t.id) ? '✓' : i === nextIdx ? <span className="pipe-spin" /> : i + 1}</span>
                      {t.label}
                    </div>
                  ))}
                </div>
                <div className="pipe-foot">
                  <span className="muted small">{statusMsg || 'Receiving sections…'}</span>
                  <button className="mini-btn" onClick={onCancel}>Stop</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {done && bannerOpen && (
          <motion.div key="ready" className="ready-banner" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
            <Mascot mood="happy" size={62} />
            <div className="ready-text">
              <strong>Your brief is ready.</strong>
              <p>
                {highMissing > 0
                  ? `${highMissing} high-priority decision${highMissing === 1 ? ' needs' : 's need'} the client’s answer.`
                  : 'No high-priority gaps were found. Review the items below.'}
                {list('questions').length > 0 ? ' Next step: send the questions.' : ''}
              </p>
            </div>
            <div className="ready-actions">
              {list('questions').length > 0 && <button className="mini-btn" onClick={() => jumpTo('questions')}>Go to questions</button>}
              <button className="banner-close" aria-label="Dismiss" onClick={() => setBannerOpen(false)}>×</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div className="glass brief-head" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="brief-head-main">
          <div className="eyebrow">Generated brief</div>
          {has('projectTitle') ? <h2>{brief.projectTitle}</h2> : <SkeletonLine w="55%" />}
          {has('summary') ? <p className="summary">{brief.summary}</p> : (<><SkeletonLine w="92%" /><SkeletonLine w="68%" /></>)}
          <div className="trust-chips">
            {has('projectType') && brief?.projectType && <span className="t-chip t-type">🏷 {brief.projectType}</span>}
            {countsReady && quoted.length > 0 && (
              <span className={`t-chip ${verifiedCount === quoted.length ? 'good' : 'warn'}`}>🔎 {verifiedCount}/{quoted.length} quotes verified in your text</span>
            )}
          </div>
        </div>
        <div className="brief-head-meters">
          <ClarityRing value={score} title={scoreTitle} />
          <RiskMeter level={has('riskLevel') ? brief.riskLevel : null} reason={has('riskReason') ? brief.riskReason : ''} pending={streaming} />
        </div>
      </motion.div>

      <CoverageGrid items={coverage} />

      <div className="counts">
        <CountCard label="Confirmed" icon="✅" color="#10b981" count={c} ready={has('confirmed')} onClick={() => jumpTo('confirmed')} />
        <CountCard label="Unclear" icon="⚠️" color="#f59e0b" count={u} ready={has('unclear')} onClick={() => jumpTo('unclear')} />
        <CountCard label="Missing" icon="❌" color="#ef4444" count={m} ready={has('missing')} onClick={() => jumpTo('missing')} />
      </div>

      {has('vagueTerms') && list('vagueTerms').length > 0 && (
        <motion.div className="vague-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <span className="vague-label">🚩 Vague terms:</span>
          {list('vagueTerms').map((v, i) => (
            <motion.span key={i} className="vague-chip" title={v.suggestion} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
              “{v.term}”
            </motion.span>
          ))}
        </motion.div>
      )}

      <div className="action-row">
        <button className="tool-btn" disabled={!canExport} title={canExport ? '' : 'Available when the brief is complete'} onClick={() => copyToClipboard(formatBriefAsText(brief), 'Full brief copied!')}>📄 Copy full brief</button>
        <button className="tool-btn" disabled={!canExport} title={canExport ? '' : 'Available when the brief is complete'} onClick={exportMd}>⬇ Markdown (.md)</button>
        <button className="tool-btn" disabled={!canExport} title={canExport ? '' : 'Available when the brief is complete'} onClick={exportPdf}>🖨 PDF</button>
        <button className="tool-btn" onClick={() => setShowOriginal((s) => !s)} aria-expanded={showOriginal}>{showOriginal ? '🔼 Hide' : '🔽 Show'} original request</button>
        <button className="tool-btn" onClick={onHome}>🔄 New brief</button>
      </div>

      <AnimatePresence initial={false}>
        {showOriginal && (
          <motion.div className="orig-box" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <div className="eyebrow">Original request, with quotes highlighted</div>
            <HighlightedRequest text={originalRequest} confirmed={list('confirmed')} unclear={list('unclear')} onPick={jumpTo} />
          </motion.div>
        )}
      </AnimatePresence>

      {done && (
        <p className="hint-line">
          💡 Click any text to edit.{' '}
          {historySaved ? 'Changes are saved to History automatically and included in exports.' : 'History is unavailable in this browser mode, so changes are not saved after you leave.'}
        </p>
      )}

      <div className="tabs" role="tablist" aria-label="Brief sections" ref={tabsEl}>
        {TABS.map((t, idx) => (
          <button key={t.id} id={`tab-${t.id}`} ref={(el) => { tabRefs.current[t.id] = el; }} role="tab"
            aria-selected={active === t.id} aria-controls={`panel-${t.id}`} tabIndex={active === t.id ? 0 : -1}
            className={`tab ${active === t.id ? 'active' : ''}`} style={active === t.id ? { color: t.color } : undefined}
            onClick={() => setActive(t.id)} onKeyDown={(e) => onTabKey(e, idx)}>
            {active === t.id && <motion.span layoutId="tab-underline" className="tab-underline" style={{ background: t.color }} />}
            <span>{t.icon} {t.label}</span>
            <span className="tab-count">{has(t.id) ? list(t.id).length : '…'}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.section key={active} id={`panel-${active}`} role="tabpanel" aria-labelledby={`tab-${active}`} className="panel glass"
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
          <div className="panel-head-row">
            <div className="panel-head">
              <h3 style={{ color: tab.color }}>{INFO[active][0]}</h3>
              <p>{INFO[active][1]}</p>
            </div>
            {['confirmed', 'unclear', 'missing'].includes(active) && (
              <div className="seg" role="group" aria-label="Detail level">
                <button type="button" className={!compact ? 'on' : ''} onClick={() => setCompact(false)}>Detailed</button>
                <button type="button" className={compact ? 'on' : ''} onClick={() => setCompact(true)}>Compact</button>
              </div>
            )}
          </div>
          {renderPanel()}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}