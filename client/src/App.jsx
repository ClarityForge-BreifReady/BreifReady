import { useState, useRef } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import InputSection from './components/InputSection';
import BriefOutput from './components/BriefOutput';
import Loader from './components/Loader';
import { useAnalyse } from './hooks/useAnalyse';

export default function App() {
  const { loading, result, error, analyse, reset } = useAnalyse();
  const [started, setStarted] = useState(false);
  const inputRef = useRef(null);

  const handleStart = () => {
    setStarted(true);
    setTimeout(() => inputRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleReset = () => { reset(); setStarted(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <Navbar onReset={handleReset} hasResult={!!result} />

      {!started && !result && <Hero onStart={handleStart} />}

      <div ref={inputRef} style={{ paddingTop: started ? '80px' : 0 }}>
        {started && !result && !loading && (
          <InputSection onAnalyse={analyse} loading={loading} />
        )}
        {loading && <Loader />}
        {result && <BriefOutput result={result} onReset={handleReset} />}
        {error && !loading && (
          <div style={{ maxWidth: 600, margin: '2rem auto', padding: '1rem',
                        background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                        borderRadius: 12, color: '#ef4444', textAlign: 'center' }}>
            {error}
          </div>
        )}
      </div>
    </div>
  );
}