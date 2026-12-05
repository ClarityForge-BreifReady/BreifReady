const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');
const { buildPrompt } = require('../utils/prompt');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post('/', async (req, res) => {
  const { request } = req.body;

  if (!request || request.trim().length < 10) {
    return res.status(400).json({ error: 'Request too short. Please paste a full project request.' });
  }

  if (request.trim().length > 5000) {
    return res.status(400).json({ error: 'Request too long. Please keep it under 5000 characters.' });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: buildPrompt(request)
        }
      ],
      temperature: 0.3,
      max_tokens: 3000,
    });

    const rawContent = completion.choices[0]?.message?.content;
    if (!rawContent) throw new Error('Empty response from AI');

    // Strip markdown code fences if present
    const cleaned = rawContent
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.error('JSON parse error:', cleaned);
      throw new Error('AI returned invalid JSON. Please try again.');
    }

    // Validate required fields
    const required = ['confirmed', 'unclear', 'missing', 'checklist', 'questions'];
    for (const field of required) {
      if (!Array.isArray(parsed[field])) {
        throw new Error(`Missing field: ${field}`);
      }
    }

    return res.json({ success: true, data: parsed, originalRequest: request });

  } catch (err) {
    console.error('Analysis error:', err.message);
    return res.status(500).json({ error: err.message || 'Analysis failed. Please try again.' });
  }
});

module.exports = router;