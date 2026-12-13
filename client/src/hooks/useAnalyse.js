import { useCallback, useEffect, useRef, useState } from 'react';
import { API_URL } from '../utils/api';
import { readEventStream } from '../utils/sse';
import { ensureBriefShape } from '../utils/briefShape';
import { setPending, clearPending, clearSession } from '../utils/session';
import { clearUi } from '../utils/uiState';

export const SECTION_ORDER = [
  'projectTitle', 'projectType', 'summary', 'coverage', 'confirmed', 'unclear', 'missing',
  'checklist', 'questions', 'vagueTerms', 'riskLevel', 'riskReason',
];

const STATUS_TEXT = {
  started: 'Analysis started…',
  thinking: 'The model is reading your request…',
  retrying: 'The AI service is busy. Retrying in a moment…',
};

const CONNECT_TIMEOUT_MS = 90_000; // allows a free-tier cold start
const IDLE_TIMEOUT_MS = 45_000;
const SLOW_AFTER_MS = 8_000;

class ApiError extends Error {
  constructor(message, status = 0, retryable = false) {
    super(message);
    this.status = status;
    this.retryable = retryable;
  }
}

const newId = () =>
  globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : `b-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function postJson(url, body, signal) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const json = await res.json().catch(() => null);
    const fallbackMsg = [502, 503, 504].includes(res.status)
      ? 'The server is starting up. Please try again in about 30 seconds.'
      : `Server error (${res.status}). Please try again.`;
    throw new ApiError(json?.error || fallbackMsg, res.status, res.status >= 500);
  }
  return res;
}

// `restore` = the snapshot of the brief that was on screen before a refresh (or null).
export function useAnalyse(restore = null) {
  const [phase, setPhase] = useState(restore ? 'done' : 'idle'); // idle | connecting | streaming | done | error
  const [brief, setBrief] = useState(() => (restore ? ensureBriefShape(restore.brief) : null));
  const [briefId, setBriefId] = useState(restore ? restore.id : null);
  const [originalRequest, setOriginalRequest] = useState(restore ? restore.request : '');
  const [received, setReceived] = useState(restore ? SECTION_ORDER : []);
  const [missingSections, setMissingSections] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState(null);
  const [slow, setSlow] = useState(false);

  const controllerRef = useRef(null);
  const busyRef = useRef(false);
  const cancelledRef = useRef(false);
  const lastRequestRef = useRef('');

  useEffect(() => () => controllerRef.current?.abort(), []);

  const analyse = useCallback(async (request) => {
    if (busyRef.current) return; // the same action twice is ignored
    busyRef.current = true;
    cancelledRef.current = false;
    lastRequestRef.current = request;

    setPending(); // so a refresh mid-generation can explain itself
    clearSession();
    clearUi();

    const controller = new AbortController();
    controllerRef.current = controller;
    let timedOut = false;
    let gotData = false;
    let idleTimer;

    const arm = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(
        () => {
          timedOut = true;
          controller.abort();
        },
        gotData ? IDLE_TIMEOUT_MS : CONNECT_TIMEOUT_MS
      );
    };
    const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);

    setPhase('connecting');
    setBrief(null);
    setReceived([]);
    setMissingSections([]);
    setError(null);
    setStatusMsg('');
    setSlow(false);
    setOriginalRequest(request);
    setBriefId(newId());

    const applySection = (key, value) => {
      gotData = true;
      setBrief((b) => ({ ...(b || {}), [key]: value }));
      setReceived((r) => (r.includes(key) ? r : [...r, key]));
    };

    const streamOnce = async () => {
      arm();
      const res = await postJson(`${API_URL}/api/analyse/stream`, { request }, controller.signal);
      setPhase('streaming');
      let finished = false;
      await readEventStream(
        res,
        ({ event, data }) => {
          arm();
          if (event === 'status') {
            setStatusMsg(STATUS_TEXT[data.stage] || 'Working…');
          } else if (event === 'section') {
            applySection(data.key, data.value);
          } else if (event === 'done') {
            finished = true;
            const missing = Array.isArray(data.missing) ? data.missing : [];
            const got = Array.isArray(data.received)
              ? data.received.filter((k) => SECTION_ORDER.includes(k))
              : SECTION_ORDER.filter((k) => !missing.includes(k));
            // Local state wins, so edits made while later sections streamed are kept
            setBrief((b) => ensureBriefShape({ ...data.brief, ...(b || {}) }));
            setReceived(got);
            setMissingSections(missing);
            setStatusMsg('');
            setPhase('done');
          } else if (event === 'error') {
            throw new ApiError(data.message || 'The analysis failed. Please try again.', 500, false);
          }
        },
        arm // heartbeat pings also count as activity
      );
      if (!finished) {
        throw new ApiError('The connection closed before the brief was complete.', 0, !gotData);
      }
    };

    const fallbackOnce = async () => {
      setStatusMsg('Streaming unavailable, using standard mode…');
      arm();
      const res = await postJson(`${API_URL}/api/analyse`, { request }, controller.signal);
      const json = await res.json();
      if (!json?.success || !json.data) throw new ApiError('The server returned an unexpected response.', 500, false);
      setBrief(ensureBriefShape(json.data));
      setReceived(SECTION_ORDER);
      setStatusMsg('');
      setPhase('done');
    };

    try {
      try {
        await streamOnce();
      } catch (err) {
        const retryable = err instanceof ApiError ? err.retryable : err?.name !== 'AbortError';
        if (gotData || cancelledRef.current || timedOut || !retryable) throw err;
        await new Promise((r) => setTimeout(r, 1200));
        await fallbackOnce();
      }
    } catch (err) {
      if (cancelledRef.current) {
        setBrief(null);
        setReceived([]);
        setStatusMsg('');
        setPhase('idle');
      } else {
        setError(
          timedOut
            ? 'The server took too long to respond. It may be waking up, so please try again.'
            : err instanceof ApiError
            ? err.message
            : 'Could not reach the server. Check your connection and try again.'
        );
        setPhase('error');
      }
    } finally {
      clearTimeout(idleTimer);
      clearTimeout(slowTimer);
      setSlow(false);
      clearPending();
      busyRef.current = false;
    }
  }, []);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    controllerRef.current?.abort();
  }, []);

  const retry = useCallback(() => {
    if (lastRequestRef.current) analyse(lastRequestRef.current);
  }, [analyse]);

  const reset = useCallback(() => {
    cancelledRef.current = true;
    controllerRef.current?.abort();
    clearSession();
    clearUi();
    clearPending();
    setPhase('idle');
    setBrief(null);
    setBriefId(null);
    setOriginalRequest('');
    setReceived([]);
    setMissingSections([]);
    setError(null);
    setStatusMsg('');
    setSlow(false);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const loadBrief = useCallback((entry) => {
    if (busyRef.current) return;
    setBrief(ensureBriefShape(entry.brief));
    setBriefId(entry.id);
    setOriginalRequest(entry.request || '');
    setReceived(SECTION_ORDER);
    setMissingSections([]);
    setError(null);
    setStatusMsg('');
    setPhase('done');
  }, []);

  // Editing lives here (not inside tabs) so edits survive tab switches and reach exports, history and refresh
  const updateItem = useCallback((section, index, patch) => {
    setBrief((b) => {
      if (!b || !Array.isArray(b[section])) return b;
      return { ...b, [section]: b[section].map((it, i) => (i === index ? { ...it, ...patch } : it)) };
    });
  }, []);

  return {
    phase, brief, briefId, originalRequest, received, missingSections,
    statusMsg, error, slow,
    analyse, cancel, retry, reset, clearError, loadBrief, updateItem,
  };
}