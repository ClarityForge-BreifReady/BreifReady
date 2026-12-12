import { motion } from 'framer-motion';

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-50px' },
  transition: { duration: 0.5, delay },
});

const PasteArt = () => (
  <svg viewBox="0 0 120 100" width="120" height="100" aria-hidden="true">
    <g className="how-paper"><rect x="42" y="-6" width="36" height="44" rx="4" fill="#f1f5f9" /><rect x="48" y="2" width="24" height="4" rx="2" fill="#94a3b8" /><rect x="48" y="12" width="18" height="4" rx="2" fill="#94a3b8" /></g>
    <rect x="30" y="30" width="60" height="62" rx="10" fill="#1e293b" stroke="#a78bfa" strokeWidth="3" />
    <rect x="48" y="24" width="24" height="12" rx="5" fill="#a78bfa" />
  </svg>
);
const ScanArt = () => (
  <svg viewBox="0 0 120 100" width="120" height="100" aria-hidden="true">
    <rect x="22" y="10" width="76" height="80" rx="10" fill="#f1f5f9" />
    {[0, 1, 2, 3].map((i) => (<rect key={i} x="32" y={26 + i * 15} width={i % 2 ? 44 : 56} height="7" rx="3.5" fill="#94a3b8" />))}
    <rect className="how-scan" x="22" y="10" width="76" height="14" fill="rgba(168,85,247,.45)" />
  </svg>
);
const TickArt = () => (
  <svg viewBox="0 0 120 100" width="120" height="100" aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x="22" y={14 + i * 26} width="76" height="20" rx="8" fill="#1e293b" stroke="#334155" />
        <path className="how-tick" style={{ animationDelay: `${i * 0.6}s` }} d={`M30 ${25 + i * 26} l5 5 l9 -10`} fill="none" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="54" y={21 + i * 26} width={32 - i * 6} height="6" rx="3" fill="#64748b" />
      </g>
    ))}
  </svg>
);

const STEPS = [
  { Art: PasteArt, n: 1, title: 'Paste the request', text: 'A client email, a chat message, or a few bullet points. Any format works.' },
  { Art: ScanArt, n: 2, title: 'We read it closely', text: 'Every requirement is quoted, every vague phrase flagged, every gap listed.' },
  { Art: TickArt, n: 3, title: 'Review, edit, send', text: 'Edit anything, tick the checklist, export it, and send the questions to your client.' },
];

const FAQ = [
  ['Is my request stored?', "BriefReady's server does not store or log it. The text is sent to Groq's AI API to generate the brief. Briefs you generate are saved only in your own browser (History), and you can delete them any time."],
  ['How accurate is it?', 'AI can misread things. Every quote is checked against your original text and marked verified or not found, but you should always review the brief before sending it to a client.'],
  ['Why was my first brief slow?', 'The server runs on a free tier that sleeps when idle. The first request wakes it (up to about a minute). After that it is much faster.'],
  ['What can I export?', 'A Markdown file, a PDF (via your browser’s print dialog, choose "Save as PDF"), or copy the full brief, the checklist, or the questions as an email.'],
  ['Do I need an account?', 'No. There is no login. Use the sample requests on the first screen to try it.'],
];

export default function ProductInfo({ onTryIt }) {
  return (
    <div className="info">
      {/* <section className="info-section" id="how">
        <motion.h2 {...reveal()}>How it works</motion.h2>
        <motion.p className="info-lead" {...reveal(0.05)}>Three steps from a vague message to a brief you can act on.</motion.p>
        <div className="how-grid">
          {STEPS.map(({ Art, n, title, text }, i) => (
            <motion.div key={n} className="how-card glass" {...reveal(i * 0.1)}>
              <div className="how-art"><Art /></div>
              <span className="step-chip"><b>{n}</b> Step {n}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </motion.div>
          ))}
        </div>
      </section> */}

      <section className="info-section" id="info">
        <motion.h2 {...reveal()}>What you get</motion.h2>
        <motion.p className="info-lead" {...reveal(0.05)}>Every point is labelled, so you always know what the client said and what they didn’t.</motion.p>
        <motion.div className="sample glass" {...reveal(0.1)}>
          <p className="eyebrow">Sample request</p>
          <p className="hl-text sample-req">
            Build a <mark className="hl hl-unclear">modern</mark> website for our restaurant <mark className="hl hl-unclear">quickly</mark>. We need{' '}
            <mark className="hl hl-confirmed">an online menu</mark> and <mark className="hl hl-confirmed">a reservation system</mark>. It should{' '}
            <mark className="hl hl-confirmed">work on mobile</mark>.
          </p>
          <div className="sample-grid">
            <div className="sample-card sc-confirmed">
              <span className="badge badge-low">✅ Confirmed</span>
              <h4>Online menu</h4>
              <p className="muted small">Quote: “an online menu”</p>
              <p className="done-line"><b>Done when:</b> visitors can browse dishes and prices on any screen size.</p>
            </div>
            <div className="sample-card sc-unclear">
              <span className="badge badge-medium">⚠️ Unclear</span>
              <h4>“Modern” design</h4>
              <div className="chips"><span className="read-chip">Minimal and airy</span><span className="read-chip">Bold and colourful</span></div>
              <p className="ask-line">💬 Can you share 2–3 websites you like?</p>
            </div>
            <div className="sample-card sc-missing">
              <span className="badge badge-high">❌ Missing</span>
              <h4>Deadline</h4>
              <p className="muted small">“Quickly” is not a date.</p>
              <div className="chips"><span className="opt-chip">A fixed date</span><span className="opt-chip">Within 2 weeks</span></div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="info-section">
        <motion.h2 {...reveal()}>Built to be trusted</motion.h2>
        <div className="trust-grid">
          {[
            ['🔎', 'Every quote is checked', 'We compare each quote with your original text and mark it verified or not found.'],
            ['🚫', 'Nothing is assumed', 'Open details stay "to be confirmed". Options are offered to the client, never decided for them.'],
            ['🔒', 'Your data stays yours', 'Not stored on our server. Saved briefs live only in your browser and are easy to delete.'],
          ].map(([icon, title, text], i) => (
            <motion.div key={title} className="trust-card glass" {...reveal(i * 0.1)}>
              <span className="trust-icon">{icon}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="info-section faq">
        <motion.h2 {...reveal()}>Questions</motion.h2>
        {FAQ.map(([q, a], i) => (
          <motion.details key={q} className="faq-item glass" {...reveal(i * 0.05)}>
            <summary>{q}</summary>
            <p>{a}</p>
          </motion.details>
        ))}
      </section>

      <div className="info-cta">
        <button className="cta-btn" style={{ maxWidth: 360 }} onClick={onTryIt}>↑ Back to the tool</button>
      </div>
    </div>
  );
}