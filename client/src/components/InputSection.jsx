import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { listVariants, itemVariants } from '../utils/motion';

const MAX_CHARS = 5000;

const PLACEHOLDERS = [
  'Build a modern website for our restaurant quickly…',
  'We need an app like Uber but for dog walkers, ASAP…',
  'Can you design a clean, simple logo for my startup?',
];

const SAMPLES = [
  {
    label: '🍽️ Restaurant website',
    text: 'Build a modern website for our restaurant quickly. We need an online menu, a reservation system, and a photo gallery. The design should be clean and professional. We want it done ASAP because we are opening next month. It should work on mobile too. We might add online ordering later. The budget is flexible.',
  },
  {
    label: '📱 Mobile app',
    text: 'We want an app like Uber but for dog walkers. It should be simple and fast, with payments and a rating system. Launch ASAP. Not sure yet whether we need an admin panel, and we have not decided between iOS and Android.',
  },
  {
    label: '🎨 Logo & branding',
    text: 'Need a new logo and brand identity for my fitness startup. Something clean, modern and energetic. I will send the old logo for reference. I want it before the January launch and I would like a few options to choose from.',
  },
];

function useTypewriter(active) {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (!active) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(PLACEHOLDERS[0]);
      return undefined;
    }
    let i = 0;
    let j = 0;
    let deleting = false;
    let timer;
    const tick = () => {
      const full = PLACEHOLDERS[i];
      if (!deleting) {
        j += 1;
        setTyped(full.slice(0, j));
        if (j === full.length) {
          deleting = true;
          timer = setTimeout(tick, 1800);
          return;
        }
        timer = setTimeout(tick, 45);
      } else {
        j -= 1;
        setTyped(full.slice(0, j));
        if (j === 0) {
          deleting = false;
          i = (i + 1) % PLACEHOLDERS.length;
          timer = setTimeout(tick, 400);
          return;
        }
        timer = setTimeout(tick, 22);
      }
    };
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, [active]);
  return typed;
}

export default function InputSection({ value, onChange, onSubmit, error, onDismissError, serverStatus }) {
  const [focused, setFocused] = useState(false);
  const ref = useRef(null);
  const typed = useTypewriter(!value && !focused);

  useEffect(() => {
    if (window.matchMedia('(hover: hover)').matches) ref.current?.focus();
  }, []);

  const trimmed = value.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const tooShort = trimmed.length < 10 || words < 3;
  const tooLong = trimmed.length > MAX_CHARS;
  const canSubmit = !tooShort && !tooLong;
  const level = words >= 60 ? 'good' : words >= 20 ? 'ok' : 'low';
  const pct = Math.min(100, Math.round((words / 60) * 100));
  const label =
    words === 0
      ? ''
      : level === 'good'
      ? 'Great detail'
      : level === 'ok'
      ? 'Good start. More detail gives a richer brief'
      : 'Very short. Expect many “missing” items';
  const charColor = value.length > MAX_CHARS ? '#ef4444' : value.length > 4000 ? '#f59e0b' : '#94a3b8';

  const handleKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && canSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <motion.div className="input-wrap" variants={listVariants} initial="hidden" animate="show">
      <motion.div className="stepper" variants={itemVariants}>
        <span className="step-chip"><b>1</b> Paste a request</span>
        <span className="step-chip"><b>2</b> Generate</span>
        <span className="step-chip"><b>3</b> Review, edit &amp; export</span>
      </motion.div>

      <motion.h1 className="input-title" variants={itemVariants}>
        Turn a vague request into a <span className="grad-text">clear brief</span>
      </motion.h1>
      <motion.p className="input-sub" variants={itemVariants}>
        Paste a client email or message. You get confirmed requirements, unclear wording, missing decisions, a
        checklist and questions to send back.
      </motion.p>

      {error && (
        <motion.div className="error-banner" role="alert" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <span>{error}</span>
          <button className="banner-close" onClick={onDismissError} aria-label="Dismiss error">×</button>
        </motion.div>
      )}

      <motion.div className={`input-card ${focused ? 'focused' : ''}`} variants={itemVariants}>
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKey}
          placeholder={`Paste your project request here. For example: ${typed}`}
          aria-label="Project request"
        />
        <div className="input-foot">
          <div className="samples">
            <span className="samples-label">Try a sample:</span>
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                type="button"
                className="sample-btn"
                onClick={() => {
                  onChange(s.text);
                  ref.current?.focus();
                }}
              >
                {s.label}
              </button>
            ))}
            {value && (
              <button type="button" className="link-btn" onClick={() => onChange('')}>
                Clear
              </button>
            )}
          </div>
          <span className="char-count" style={{ color: charColor }}>
            {value.length} / {MAX_CHARS}
          </span>
        </div>
        {words > 0 && (
          <div className="meter" aria-live="polite">
            <div className="meter-bar">
              <div className={`meter-fill ${level}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="meter-label">{label}</span>
          </div>
        )}
      </motion.div>

      <motion.button
        variants={itemVariants}
        className="cta-btn"
        onClick={onSubmit}
        disabled={!canSubmit}
        whileTap={{ scale: 0.98 }}
      >
        ✦ Generate brief
        <small>Ctrl / ⌘ + Enter</small>
      </motion.button>

      <div className="cta-hint" aria-live="polite">
        {!canSubmit && (tooLong ? `Over the limit by ${trimmed.length - MAX_CHARS} characters` : 'Paste at least a sentence (3+ words) to begin')}
        {canSubmit && serverStatus === 'waking' && 'The free-tier server is waking up. Your first brief may take up to a minute.'}
        {canSubmit && serverStatus === 'offline' && 'The server looks unreachable right now. You can still try.'}
      </div>
    </motion.div>
  );
}