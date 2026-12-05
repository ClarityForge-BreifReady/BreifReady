import { useState } from 'react';
import BriefCard from './BriefCard';
import Checklist from './Checklist';
import QuestionList from './QuestionList';
import { copyToClipboard, formatBriefAsText } from '../utils/copyToClipboard';

const TABS = [
  { id: 'confirmed', label: '✅ Confirmed',  color: '#10b981' },
  { id: 'unclear',   label: '⚠️ Unclear',    color: '#f59e0b' },
  { id: 'missing',   label: '❌ Missing',     color: '#ef4444' },
  { id: 'checklist', label: '📋 Checklist',   color: '#533483' },
  { id: 'questions', label: '❓ Questions',   color: '#e94560' },
];

export default function BriefOutput({ result, onReset }) {
  const [activeTab, setActiveTab] = useState('confirmed');
  const [showOriginal, setShowOriginal] = useState(false);

  const riskColor = result.riskLevel === 'high' ? '#ef4444'
                  : result.riskLevel === 'medium' ? '#f59e0b' : '#10b981';

  const counts = {
    confirmed: result.confirmed?.length || 0,
    unclear:   result.unclear?.length   || 0,
    missing:   result.missing?.length   || 0,
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '1rem 1rem 4rem' }}>

      {/* Project header */}
      <div className="glass" style={{ padding: '1.5rem 2rem', marginBottom: '1.5rem',
                                       animation: 'fadeInUp 0.5s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between',
                      alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)',
                          textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
              Generated Brief
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 6 }}>
              {result.projectTitle || 'Project Brief'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem',
                        lineHeight: 1.6, maxWidth: 600 }}>
              {result.summary}
            </p>
          </div>

          {/* Risk badge */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)',
                          marginBottom: 4, textTransform: 'uppercase' }}>Risk Level</div>
            <div style={{
              padding: '8px 20px', borderRadius: 10,
              background: `${riskColor}15`, border: `1px solid ${riskColor}40`,
              color: riskColor, fontWeight: 800, fontSize: '1rem',
              textTransform: 'uppercase',
            }}>
              {result.riskLevel}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)',
                          maxWidth: 140, marginTop: 4, lineHeight: 1.4 }}>
              {result.riskReason}
            </div>
          </div>
        </div>

        {/* Summary stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
                      gap: '1rem', marginTop: '1.5rem' }}>
          {[
            { label: 'Confirmed', count: counts.confirmed, color: '#10b981', icon: '✅' },
            { label: 'Unclear',   count: counts.unclear,   color: '#f59e0b', icon: '⚠️' },
            { label: 'Missing',   count: counts.missing,   color: '#ef4444', icon: '❌' },
          ].map(s => (
            <div key={s.label} style={{
              background: `${s.color}10`, border: `1px solid ${s.color}25`,
              borderRadius: 10, padding: '0.75rem 1rem', textAlign: 'center',
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onClick={() => setActiveTab(s.label.toLowerCase())}
            onMouseEnter={e => e.currentTarget.style.transform='scale(1.03)'}
            onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: s.color }}>
                {s.count}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {s.icon} {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Vague terms */}
        {result.vagueTerms?.length > 0 && (
          <div style={{ marginTop: '1rem', padding: '0.75rem 1rem',
                        background: 'rgba(245,158,11,0.05)',
                        border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10 }}>
            <span style={{ fontSize: '0.8rem', color: '#f59e0b', fontWeight: 600 }}>
              🚩 Vague terms detected:{' '}
            </span>
            {result.vagueTerms?.map((vt, i) => (
              <span key={i} title={vt.suggestion} style={{
                display: 'inline-block', margin: '2px 4px',
                padding: '2px 10px', borderRadius: 20,
                background: 'rgba(245,158,11,0.1)', color: '#f59e0b',
                fontSize: '0.78rem', border: '1px solid rgba(245,158,11,0.3)',
                cursor: 'help',
              }}>
                "{vt.term}"
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8, marginTop: '1rem', flexWrap: 'wrap' }}>
          <button className="copy-btn" onClick={() => copyToClipboard(formatBriefAsText(result), 'Full brief copied!')}>
            📄 Copy Full Brief
          </button>
          <button className="copy-btn" onClick={() => setShowOriginal(!showOriginal)}>
            {showOriginal ? '🔼 Hide' : '🔽 Show'} Original Request
          </button>
          <button className="copy-btn" onClick={onReset}>
            🔄 New Brief
          </button>
        </div>

        {/* Original request */}
        {showOriginal && (
          <div style={{ marginTop: '1rem', padding: '1rem',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid var(--border)', borderRadius: 10 }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)',
                          marginBottom: 6, textTransform: 'uppercase',
                          letterSpacing: '0.06em' }}>Original Request</div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.7,
                        fontFamily: 'JetBrains Mono, monospace',
                        color: 'var(--text-muted)' }}>
              {result.originalRequest}
            </p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: '1rem',
                    flexWrap: 'wrap', animation: 'fadeInUp 0.5s ease 0.1s both' }}>
        {TABS.map(tab => (
          <button key={tab.id}
                  className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                  style={activeTab === tab.id ? {
                    background: `${tab.color}15`,
                    borderColor: `${tab.color}50`,
                    color: tab.color,
                  } : {}}>
            {tab.label}
            {['confirmed','unclear','missing'].includes(tab.id) && (
              <span style={{
                marginLeft: 6, background: 'rgba(255,255,255,0.1)',
                padding: '1px 6px', borderRadius: 20, fontSize: '0.72rem',
              }}>
                {counts[tab.id] || 0}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="glass" style={{ padding: '1.5rem', animation: 'fadeInUp 0.4s ease' }}>
        {activeTab === 'confirmed' && (
          <div>
            <div className="section-title" style={{ color: '#10b981' }}>
              ✅ Confirmed Requirements
              <span className="badge badge-confirmed">{counts.confirmed} items</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              These are explicitly stated in your request and cited directly.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {result.confirmed?.map((item, i) => <BriefCard key={i} item={item} type="confirmed" />)}
            </div>
          </div>
        )}
        {activeTab === 'unclear' && (
          <div>
            <div className="section-title" style={{ color: '#f59e0b' }}>
              ⚠️ Unclear Items
              <span className="badge badge-unclear">{counts.unclear} items</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Mentioned but ambiguous — needs client clarification before proceeding.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {result.unclear?.map((item, i) => <BriefCard key={i} item={item} type="unclear" />)}
            </div>
          </div>
        )}
        {activeTab === 'missing' && (
          <div>
            <div className="section-title" style={{ color: '#ef4444' }}>
              ❌ Missing Decisions
              <span className="badge badge-missing">{counts.missing} items</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              These are not mentioned at all — critical gaps before work can begin.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {result.missing?.map((item, i) => <BriefCard key={i} item={item} type="missing" />)}
            </div>
          </div>
        )}
        {activeTab === 'checklist' && (
          <div>
            <div className="section-title" style={{ color: '#533483' }}>
              📋 Deliverables Checklist
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              All tasks and deliverables. Click to check off, click text to edit.
            </p>
            <Checklist items={result.checklist || []} />
          </div>
        )}
        {activeTab === 'questions' && (
          <div>
            <div className="section-title" style={{ color: '#e94560' }}>
              ❓ Client Questions
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Copy these and send directly to your client. Ordered by impact.
            </p>
            <QuestionList questions={result.questions || []} />
          </div>
        )}
      </div>
    </div>
  );
}