const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const db = require('./db');
const { authMiddleware } = require('./authMiddleware');

router.post('/:noteId', authMiddleware, async (req, res) => {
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

    const existingShare = await db.query(
      `SELECT * FROM public_shares WHERE note_id = $1`,
      [noteId]
    );

    if (existingShare.rows.length > 0) {
      return res.json(existingShare.rows[0]);
    }

    const shareToken = crypto.randomBytes(24).toString('hex');

    const share = await db.query(
      `INSERT INTO public_shares (note_id, share_token)
       VALUES ($1, $2)
       RETURNING *`,
      [noteId, shareToken]
    );

    res.status(201).json(share.rows[0]);
  } catch (err) {
    console.error('Create share error:', err);
    res.status(500).json({ error: 'Failed to create public share' });
  }
});

router.get('/:shareToken', async (req, res) => {
  try {
    const { shareToken } = req.params;

    const result = await db.query(
      `SELECT
         n.id,
         n.title,
         n.content,
         n.created_at,
         n.updated_at,
         s.share_token,
         s.expires_at
       FROM public_shares s
       JOIN notes n ON n.id = s.note_id
       WHERE s.share_token = $1`,
      [shareToken]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Shared note not found' });
    }

    const shared = result.rows[0];

    if (shared.expires_at && new Date(shared.expires_at) < new Date()) {
      return res.status(410).json({ error: 'Share link expired' });
    }

    res.json(shared);
  } catch (err) {
    console.error('Fetch shared note error:', err);
    res.status(500).json({ error: 'Failed to load shared note' });
  }
});

module.exports = router;