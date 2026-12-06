
import { useState, useRef, useEffect } from 'react';
import Navbar from './components/Navbar';
import InputSection from './components/InputSection';
import BriefOutput from './components/BriefOutput';
import Loader from './components/Loader';
import { useAnalyse } from './hooks/useAnalyse';

export default function App() {
  const { loading, result, error, analyse, reset } = useAnalyse();
  const resultRef = useRef(null);

  useEffect(() => {
    if (result && resultRef.current) {
      setTimeout(() => {
        resultRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 100);
    }
  }, [result]);

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        overflowX: 'hidden',
        position: 'relative'
      }}
    >
      <canvas id="bg-canvas" />

      <Navbar onReset={reset} hasResult={!!result} />

      {!loading && !result && (
        <InputSection onAnalyse={analyse} loading={loading} />
      )}

      {loading && <Loader />}

      {error && !loading && (
        <div style={{
          maxWidth: 600,
          margin: '2rem auto',
          padding: '1rem 2rem',
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 12,
          color: '#ef4444',
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
        }}>
          {error}
          <br />
          <button onClick={reset}>
            Try again
          </button>
        </div>
      )}

      {result && (
        <div ref={resultRef}>
          <BriefOutput result={result} onReset={reset} />
        </div>
      )}
    </div>
  );
}
