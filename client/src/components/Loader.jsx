import { useEffect, useState } from 'react';

const steps = [
  { icon: '📋', text: 'Reading your request...' },
  { icon: '🔍', text: 'Extracting requirements...' },
  { icon: '🏷️', text: 'Labelling confirmed items...' },
  { icon: '⚠️', text: 'Flagging vague terms...' },
  { icon: '❓', text: 'Generating client questions...' },
  { icon: '✅', text: 'Finalising your brief...' },
];

export default function Loader() {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStep(s => (s < steps.length - 1 ? s + 1 : s));
    }, 1800);
    const progInterval = setInterval(() => {
      setProgress(p => (p < 95 ? p + 1 : p));
    }, 100);
    return () => { clearInterval(stepInterval); clearInterval(progInterval); };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', minHeight: '60vh', padding: '2rem', gap: '2rem' }}>
      {/* Animated ring */}
      <div style={{ position: 'relative', width: 100, height: 100 }}>
        <svg width="100" height="100" style={{ transform: 'rotate(-90deg)', animation: 'spin 2s linear infinite' }}>
          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="url(#grad)" strokeWidth="6"
                  strokeLinecap="round" strokeDasharray="276" strokeDashoffset="69" />
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e94560" />
              <stop offset="100%" stopColor="#533483" />
            </linearGradient>
          </defs>
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.8rem', animation: 'float 1s ease-in-out infinite' }}>
          {steps[currentStep].icon}
        </div>
      </div>

      {/* Step text */}
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>
          {steps[currentStep].text}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Analysing with AI — this takes about 5–10 seconds
        </p>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between',
                      marginBottom: 8, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span>Analysing</span>
          <span>{progress}%</span>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 8, height: 6, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 8,
            background: 'linear-gradient(90deg, #e94560, #533483)',
            width: `${progress}%`,
            transition: 'width 0.1s linear',
            boxShadow: '0 0 10px rgba(233,69,96,0.5)',
          }} />
        </div>
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 400 }}>
        {steps.map((s, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            opacity: i <= currentStep ? 1 : 0.3,
            transition: 'opacity 0.4s ease',
          }}>
            <div style={{
              width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
              background: i < currentStep ? '#10b981' : i === currentStep ? '#e94560' : 'rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.65rem', transition: 'all 0.3s',
              boxShadow: i === currentStep ? '0 0 10px rgba(233,69,96,0.5)' : 'none',
            }}>
              {i < currentStep ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: '0.85rem', color: i === currentStep ? 'var(--text)' : 'var(--text-muted)' }}>
              {s.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}