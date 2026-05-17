const express = require('express');
const router = express.Router();

const db = require('./db');
const { authMiddleware } = require('./authMiddleware');

async function syncTagsForNote(userId, noteId, tags = []) {
  await db.query('DELETE FROM note_tags WHERE note_id = $1', [noteId]);

  for (const rawTag of tags) {
    const tagName = String(rawTag).trim();
    if (!tagName) continue;

    const tagResult = await db.query(
      `INSERT INTO tags (user_id, name)
       VALUES ($1, $2)
       ON CONFLICT (user_id, name)
       DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [userId, tagName]
    );

    const tagId = tagResult.rows[0].id;

    await db.query(
      `INSERT INTO note_tags (note_id, tag_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [noteId, tagId]
    );
  }
}

async function getTagsForNote(noteId) {
  const result = await db.query(
    `SELECT t.id, t.name, t.color
     FROM tags t
     JOIN note_tags nt ON nt.tag_id = t.id
     WHERE nt.note_id = $1
     ORDER BY t.name ASC`,
    [noteId]
  );

  return result.rows;
}

async function logActivity(userId, action, noteId = null) {
  await db.query(
    `INSERT INTO activity_logs (user_id, action, note_id)
     VALUES ($1, $2, $3)`,
    [userId, action, noteId]
  );
}

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { q, archived, tag } = req.query;
    const userId = req.user.id;

    let query = `
      SELECT n.*
      FROM notes n
      WHERE n.user_id = $1
    `;
    const params = [userId];

    if (typeof archived !== 'undefined') {
      params.push(archived === 'true');
      query += ` AND n.is_archived = $${params.length}`;
    }

    if (q) {
      params.push(`%${q}%`);
      query += ` AND (n.title ILIKE $${params.length} OR n.content ILIKE $${params.length})`;
    }

    if (tag) {
      params.push(tag);
      query += `
        AND EXISTS (
          SELECT 1
          FROM note_tags nt
          JOIN tags t ON t.id = nt.tag_id
          WHERE nt.note_id = n.id AND t.name = $${params.length}
        )
      `;
    }

    query += ` ORDER BY n.updated_at DESC`;

    const result = await db.query(query, params);

    const notesWithTags = await Promise.all(
      result.rows.map(async (note) => ({
        ...note,
        tags: await getTagsForNote(note.id),
      }))
    );

    res.json(notesWithTags);
  } catch (err) {
    console.error('Get notes error:', err);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await db.query(
      `SELECT * FROM notes WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const note = result.rows[0];
    note.tags = await getTagsForNote(note.id);

    res.json(note);
  } catch (err) {
    console.error('Get note error:', err);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, content = '', tags = [] } = req.body;
    const userId = req.user.id;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = await db.query(
      `INSERT INTO notes (user_id, title, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, title.trim(), content]
    );

    const note = result.rows[0];

    await syncTagsForNote(userId, note.id, tags);
    await logActivity(userId, 'note_created', note.id);

    note.tags = await getTagsForNote(note.id);

    res.status(201).json(note);
  } catch (err) {
    console.error('Create note error:', err);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { title, content, is_archived, tags } = req.body;

    const existing = await db.query(
      `SELECT * FROM notes WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const current = existing.rows[0];

    const updatedTitle = typeof title === 'string' ? title.trim() : current.title;
    const updatedContent = typeof content === 'string' ? content : current.content;
    const updatedArchived =
      typeof is_archived === 'boolean' ? is_archived : current.is_archived;

    const result = await db.query(
      `UPDATE notes
       SET title = $1,
           content = $2,
           is_archived = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [updatedTitle, updatedContent, updatedArchived, id, userId]
    );

    const note = result.rows[0];

    if (Array.isArray(tags)) {
      await syncTagsForNote(userId, note.id, tags);
    }

    await logActivity(userId, 'note_updated', note.id);

    note.tags = await getTagsForNote(note.id);

    res.json(note);
  } catch (err) {
    console.error('Update note error:', err);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const note = await db.query(
      `SELECT id FROM notes WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (note.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    await db.query(
      `UPDATE activity_logs
       SET note_id = NULL
       WHERE note_id = $1 AND user_id = $2`,
      [id, userId]
    );

    await db.query(
      `DELETE FROM notes WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    await logActivity(userId, 'note_deleted');

    res.json({ message: 'Note deleted successfully' });
  } catch (err) {
    console.error('Delete note error:', err);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

module.exports = router;
