/**
 * Sample API Responses
 * Example responses for all major endpoints
 */

// ==============================================
// AUTHENTICATION ENDPOINTS
// ==============================================

// POST /api/auth/signup - Success
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "john@example.com",
  "name": "John Doe",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "User registered successfully"
}

// POST /api/auth/login - Success
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "john@example.com",
  "name": "John Doe",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Login successful"
}

// POST /api/auth/signup - Error (email exists)
{
  "error": "User already exists"
}

// POST /api/auth/login - Error (invalid credentials)
{
  "error": "Invalid credentials"
}


// ==============================================
// NOTES ENDPOINTS
// ==============================================

// POST /api/notes - Success (Create Note)
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "title": "Project Planning",
  "content": "Discussed Q2 roadmap with the team...",
  "tags": ["work", "meeting"]
}

// GET /api/notes - Success (List Notes)
[
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Project Planning",
    "content": "Discussed Q2 roadmap with the team...",
    "is_archived": false,
    "created_at": "2026-05-14T10:30:00Z",
    "updated_at": "2026-05-14T12:00:00Z"
  },
  {
    "id": "660e8400-e29b-41d4-a716-446655440002",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Weekly Standup",
    "content": "Reviewed progress on API optimization...",
    "is_archived": false,
    "created_at": "2026-05-13T09:00:00Z",
    "updated_at": "2026-05-13T14:30:00Z"
  }
]

// GET /api/notes?tag=work - Filtered by tag
[
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Project Planning",
    "content": "Discussed Q2 roadmap with the team...",
    "is_archived": false,
    "created_at": "2026-05-14T10:30:00Z",
    "updated_at": "2026-05-14T12:00:00Z"
  }
]

// GET /api/notes?search=roadmap - Searched notes
[
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Project Planning",
    "content": "Discussed Q2 roadmap with the team...",
    "is_archived": false,
    "created_at": "2026-05-14T10:30:00Z",
    "updated_at": "2026-05-14T12:00:00Z"
  }
]

// GET /api/notes/:id - Single Note
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Project Planning",
  "content": "Discussed Q2 roadmap with the team. Key decisions: prioritize API optimization and mobile app improvements. Timeline: Q2 ends June 30th.",
  "tags": ["work", "meeting", "planning"],
  "is_archived": false,
  "created_at": "2026-05-14T10:30:00Z",
  "updated_at": "2026-05-14T12:00:00Z"
}

// PATCH /api/notes/:id - Update Note
{
  "message": "Note updated successfully"
}

// DELETE /api/notes/:id - Archive Note
{
  "message": "Note archived successfully"
}


// ==============================================
// AI ENDPOINTS
// ==============================================

// POST /api/ai/summarize/:noteId - Generate Summary
{
  "id": "770e8400-e29b-41d4-a716-446655440001",
  "note_id": "660e8400-e29b-41d4-a716-446655440001",
  "summary": "The team discussed Q2 roadmap priorities and decided to focus on API optimization and mobile application improvements, with a deadline of June 30th.",
  "action_items": [
    "Prepare API optimization proposal",
    "Schedule mobile team kickoff meeting",
    "Review performance metrics and bottlenecks",
    "Create project timeline for Q2"
  ],
  "suggested_title": "Q2 Roadmap Planning - API & Mobile Priorities",
  "created_at": "2026-05-14T12:05:00Z",
  "updated_at": "2026-05-14T12:05:00Z"
}

// GET /api/ai/summary/:noteId - Get Existing Summary
{
  "id": "770e8400-e29b-41d4-a716-446655440001",
  "note_id": "660e8400-e29b-41d4-a716-446655440001",
  "summary": "The team discussed Q2 roadmap priorities and decided to focus on API optimization and mobile application improvements.",
  "action_items": [
    "Prepare API optimization proposal",
    "Schedule mobile team kickoff meeting",
    "Review performance metrics and bottlenecks"
  ],
  "suggested_title": "Q2 Roadmap Planning",
  "created_at": "2026-05-14T12:05:00Z",
  "updated_at": "2026-05-14T12:05:00Z"
}


// ==============================================
// PUBLIC SHARING ENDPOINTS
// ==============================================

// POST /api/share/:noteId - Generate Share Link
{
  "shareToken": "a7f8c9e2b1d3f4e5a6b7c8d9e0f1a2b3"
}

// GET /api/share/:shareToken - Access Shared Note (Public)
{
  "title": "Project Planning",
  "content": "Discussed Q2 roadmap with the team. Key decisions: prioritize API optimization and mobile app improvements.",
  "tags": ["work", "meeting", "planning"],
  "created_at": "2026-05-14T10:30:00Z",
  "updated_at": "2026-05-14T12:00:00Z"
}

// DELETE /api/share/:noteId - Revoke Share Link
{
  "message": "Share link revoked"
}


// ==============================================
// DASHBOARD ENDPOINTS
// ==============================================

// GET /api/dashboard/insights - Full Insights
{
  "totalNotes": 24,
  "recentNotes": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "title": "Project Planning",
      "updated_at": "2026-05-14T12:00:00Z"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440002",
      "title": "Weekly Standup",
      "updated_at": "2026-05-13T14:30:00Z"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440003",
      "title": "Client Feedback",
      "updated_at": "2026-05-12T16:45:00Z"
    }
  ],
  "topTags": [
    { "name": "work", "count": 12 },
    { "name": "meeting", "count": 8 },
    { "name": "planning", "count": 6 },
    { "name": "personal", "count": 4 }
  ],
  "aiUsage": {
    "summariesGenerated": 7
  },
  "weeklyActivity": [
    { "date": "2026-05-08T00:00:00Z", "count": 3 },
    { "date": "2026-05-09T00:00:00Z", "count": 2 },
    { "date": "2026-05-10T00:00:00Z", "count": 4 },
    { "date": "2026-05-11T00:00:00Z", "count": 5 },
    { "date": "2026-05-12T00:00:00Z", "count": 3 },
    { "date": "2026-05-13T00:00:00Z", "count": 2 },
    { "date": "2026-05-14T00:00:00Z", "count": 4 }
  ],
  "aiInsights": "Great productivity this week! You've created 23 notes and generated 7 AI summaries. Your most active day was May 11th with 5 notes. Keep maintaining this momentum!"
}

// GET /api/dashboard/stats - Basic Statistics
{
  "total_notes": 24,
  "notes_today": 3,
  "notes_this_week": 19
}


// ==============================================
// ERROR RESPONSES
// ==============================================

// 400 Bad Request
{
  "error": "Missing required fields"
}

// 401 Unauthorized
{
  "error": "Missing authentication token"
}

// 404 Not Found
{
  "error": "Note not found"
}

// 409 Conflict
{
  "error": "User already exists"
}

// 429 Too Many Requests
{
  "error": "Too many requests, please try again later"
}

// 500 Internal Server Error
{
  "error": "Internal server error"
}
