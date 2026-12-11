const express = require('express');
const Groq = require('groq-sdk');
const { buildMessages } = require('../utils/prompt');
const { sanitizeRequest } = require('../utils/sanitize');
const { createSectionStream, parseLooseJson } = require('../utils/sectionStream');
const { normalizeBrief, normalizeSection, SECTION_ORDER, REQUIRED_KEYS } = require('../utils/normalize');

const router = express.Router();
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

let client = null;
function getClient() {
  if (!process.env.GROQ_API_KEY) return null;
  if (!client) client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return client;
}

function buildParams(request, stream) {
  const params = {
    model: MODEL,
    messages: buildMessages(request),
    temperature: 0.3,
    max_tokens: 4000,
    stream,
  };
  // Faster answers from the reasoning model. Set GROQ_REASONING_EFFORT=off to omit.
  const effort = process.env.GROQ_REASONING_EFFORT || 'low';
  if (effort !== 'off') params.reasoning_effort = effort;
  return params;
}

function userFacingError(err) {
  if (err?.userFacing) return err.message;
  const status = err?.status || err?.response?.status;
  if (status === 429) return 'The AI provider is busy right now. Please wait a few seconds and try again.';
  if (status === 401 || status === 403) return 'The AI service is not authorised. Please contact the site owner.';
  if (status === 400 || status === 404) return 'The AI service rejected the request. Please try again.';
  if (status >= 500) return 'The AI provider is having problems. Please try again shortly.';
  return 'Something went wrong while analysing your request. Please try again.';
}

const fail = (message) => Object.assign(new Error(message), { userFacing: true });

// Standard (non-streaming) route: also used by the frontend as a fallback
router.post('/', async (req, res) => {
  const v = sanitizeRequest(req.body?.request);
  if (!v.ok) return res.status(400).json({ error: v.error });

  const groq = getClient();
  if (!groq) return res.status(503).json({ error: 'The AI service is not configured on the server.' });

  try {
    const completion = await groq.chat.completions.create(buildParams(v.request, false));
    const parsed = parseLooseJson(completion.choices?.[0]?.message?.content);
    if (!parsed) throw fail('The AI returned an unreadable answer. Please try again.');
    return res.json({ success: true, data: normalizeBrief(parsed, v.request), originalRequest: v.request });
  } catch (err) {
    console.error('[analyse] failed:', err?.status || '', err?.message || err); // never log the request text
    return res.status(500).json({ error: userFacingError(err) });
  }
});

// Streaming route (Server-Sent Events)
router.post('/stream', async (req, res) => {
  const v = sanitizeRequest(req.body?.request);
  if (!v.ok) return res.status(400).json({ error: v.error });

  const groq = getClient();
  if (!groq) return res.status(503).json({ error: 'The AI service is not configured on the server.' });

  res.status(200).set({
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();

  let closed = false;
  let stream = null;

  const heartbeat = setInterval(() => {
    if (!closed && !res.writableEnded) res.write(': ping\n\n');
  }, 10000);

  res.on('close', () => {
    closed = true;
    clearInterval(heartbeat);
    try {
      stream?.controller?.abort(); // stop paying for tokens nobody will read
    } catch {
      /* ignore */
    }
  });

  const send = (event, data) => {
    if (closed || res.writableEnded) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const sections = {};
  const extractor = createSectionStream((key, value) => {
    const norm = normalizeSection(key, value, v.request);
    if (norm === undefined || sections[key] !== undefined) return;
    sections[key] = norm;
    send('section', { key, value: norm });
  });

  try {
    send('status', { stage: 'started' });
    stream = await groq.chat.completions.create(buildParams(v.request, true));

    let full = '';
    let announcedThinking = false;
    for await (const chunk of stream) {
      if (closed) return;
      const delta = chunk.choices?.[0]?.delta || {};
      if (delta.content) {
        full += delta.content;
        extractor.push(delta.content);
      } else if (delta.reasoning && !announcedThinking) {
        announcedThinking = true;
        send('status', { stage: 'thinking' });
      }
    }

    // Reconcile: anything the incremental scanner missed, take from the full text
    const parsed = parseLooseJson(full);
    if (parsed) {
      for (const key of SECTION_ORDER) {
        if (sections[key] === undefined && parsed[key] !== undefined) {
          const norm = normalizeSection(key, parsed[key], v.request);
          if (norm !== undefined) {
            sections[key] = norm;
            send('section', { key, value: norm });
          }
        }
      }
    }

    if (Object.keys(sections).length === 0) throw fail('The AI returned an unreadable answer. Please try again.');

    const missing = REQUIRED_KEYS.filter((k) => sections[k] === undefined);
    const brief = { ...normalizeBrief({}, v.request), ...sections };
    send('done', { brief, missing });
  } catch (err) {
    console.error('[analyse/stream] failed:', err?.status || '', err?.message || err);
    send('error', { message: userFacingError(err) });
  } finally {
    clearInterval(heartbeat);
    if (!res.writableEnded) res.end();
  }
});

module.exports = router;