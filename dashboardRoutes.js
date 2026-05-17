const express = require('express');
const router = express.Router();

const db = require('./db');
const { authMiddleware } = require('./authMiddleware');

router.get('/insights', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const totalNotes = await db.query(
      `SELECT COUNT(*)::int AS count FROM notes WHERE user_id = $1`,
      [userId]
    );

    const recentNotes = await db.query(
      `SELECT id, title, updated_at
       FROM notes
       WHERE user_id = $1
       ORDER BY updated_at DESC
       LIMIT 5`,
      [userId]
    );

    const archivedCount = await db.query(
      `SELECT COUNT(*)::int AS count FROM notes WHERE user_id = $1 AND is_archived = true`,
      [userId]
    );

    const aiUsage = await db.query(
      `SELECT COUNT(*)::int AS count
       FROM ai_summaries s
       JOIN notes n ON n.id = s.note_id
       WHERE n.user_id = $1`,
      [userId]
    );

    const mostUsedTags = await db.query(
      `SELECT t.name, COUNT(*)::int AS count
       FROM tags t
       JOIN note_tags nt ON nt.tag_id = t.id
       JOIN notes n ON n.id = nt.note_id
       WHERE n.user_id = $1
       GROUP BY t.name
       ORDER BY count DESC, t.name ASC
       LIMIT 5`,
      [userId]
    );

    const weeklyActivity = await db.query(
      `SELECT
         DATE(created_at) AS day,
         COUNT(*)::int AS count
       FROM activity_logs
       WHERE user_id = $1
         AND created_at >= NOW() - INTERVAL '7 days'
       GROUP BY DATE(created_at)
       ORDER BY day ASC`,
      [userId]
    );

    res.json({
      total_notes: totalNotes.rows[0].count,
      archived_notes: archivedCount.rows[0].count,
      ai_summaries_generated: aiUsage.rows[0].count,
      recent_notes: recentNotes.rows,
      most_used_tags: mostUsedTags.rows,
      weekly_activity: weeklyActivity.rows,
    });
  } catch (err) {
    console.error('Dashboard insights error:', err);
    res.status(500).json({ error: 'Failed to load dashboard insights' });
  }
});

module.exports = router;