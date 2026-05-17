const express = require('express');
const router = express.Router();

const db = require('./db');
const { authMiddleware } = require('./authMiddleware');
const { generateAIInsights } = require('./aiService');

router.post('/summarize/:noteId', authMiddleware, async (req, res) => {
  try {
    const { noteId } = req.params;
    const userId = req.user.id;

    const noteResult = await db.query(
      `SELECT * FROM notes WHERE id = $1 AND user_id = $2`,
      [noteId, userId]
    );

    if (noteResult.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const note = noteResult.rows[0];

    const aiResult = await generateAIInsights({
      title: note.title,
      content: note.content || '',
    });

    const saved = await db.query(
      `INSERT INTO ai_summaries (note_id, summary, action_items, suggested_title, updated_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
       ON CONFLICT (note_id)
       DO UPDATE SET
         summary = EXCLUDED.summary,
         action_items = EXCLUDED.action_items,
         suggested_title = EXCLUDED.suggested_title,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [noteId, aiResult.summary, aiResult.action_items, aiResult.suggested_title]
    );

    await db.query(
      `INSERT INTO activity_logs (user_id, action, note_id)
       VALUES ($1, $2, $3)`,
      [userId, 'ai_summary_generated', noteId]
    );

    res.json({
      success: true,
      message: 'AI summary generated successfully',
      data: saved.rows[0],
    });
  } catch (err) {
    console.error('AI summary error:', err);
    
    if (err.status === 429 || err.message.toLowerCase().includes('rate limit')) {
      return res.status(429).json({
        error: 'OpenAI API Error: Rate limit exceeded. Please wait a bit and try again.'
      });
    }

    if (
      err.status === 402 ||
      err.message.toLowerCase().includes('insufficient credits') ||
      err.message.toLowerCase().includes('credits are exhausted') ||
      err.message.toLowerCase().includes('no credits') ||
      err.message.includes('401')
    ) {
      return res.status(402).json({
        error: 'OpenAI API Error: Your OpenAI credits are exhausted. Please add credits to continue using AI summaries.'
      });
    }

    res.status(500).json({ 
      error: 'AI generation failed. Please try again later or use manual summary.' 
    });
  }
});

module.exports = router;
