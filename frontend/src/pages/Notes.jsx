import { useCallback, useEffect, useMemo, useState } from 'react'
import Navbar from '../components/Navbar'
import API from '../services/api'

function Notes() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loadingId, setLoadingId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchNotes = useCallback(async () => {
    try {
      const res = await API.get('/notes')
      setNotes(res.data)
    } catch (err) {
      console.log(err)
      setError('Unable to load notes. Check that the backend is running.')
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    API.get('/notes')
      .then((res) => {
        if (isMounted) {
          setNotes(res.data)
        }
      })
      .catch((err) => {
        console.log(err)
        if (isMounted) {
          setError('Unable to load notes. Check that the backend is running.')
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const summaryCount = useMemo(
    () => notes.filter((note) => note.ai_summary).length,
    [notes]
  )

  const createNote = async () => {
    if (!title.trim() || !content.trim()) {
      setError('Add a title and note content before saving.')
      return
    }

    try {
      setIsSaving(true)
      setError('')

      await API.post('/notes', {
        title: title.trim(),
        content: content.trim(),
      })

      setTitle('')
      setContent('')

      fetchNotes()
    } catch (err) {
      console.log(err)
      setError('Note could not be saved. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const deleteNote = async (noteId) => {
    const confirmed = window.confirm('Are you sure you want to delete this note?')

    if (!confirmed) {
      return
    }

    try {
      setError('')
      await API.delete(`/notes/${noteId}`)
      setNotes((currentNotes) => currentNotes.filter((note) => note.id !== noteId))
    } catch (err) {
      console.log(err)
      setError(err.response?.data?.error || 'Note could not be deleted. Please try again.')
    }
  }

  const generateSummary = async (noteId) => {
    try {
      setLoadingId(noteId)
      setError('')

      const res = await API.post(`/ai/summarize/${noteId}`)

      const updatedNotes = notes.map((note) => {
        if (note.id === noteId) {
          return {
            ...note,
            ai_summary: res.data.summary,
            action_items: res.data.action_items,
            suggested_title: res.data.suggested_title,
          }
        }

        return note
      })

      setNotes(updatedNotes)
    } catch (err) {
      console.log(err)

      const apiError = err.response?.data?.error || err.message || ''
      const normalizedError = apiError.toLowerCase()

      if (
        err.response?.status === 429 ||
        normalizedError.includes('rate limit') ||
        normalizedError.includes('rate_limit')
      ) {
        const message = 'AI summary rate limit exceeded. Please wait a bit and try again.'
        window.alert(message)
        setError(message)
      } else if (
        err.response?.status === 402 ||
        normalizedError.includes('insufficient') ||
        normalizedError.includes('quota') ||
        normalizedError.includes('credit') ||
        normalizedError.includes('no credits')
      ) {
        const message = 'OpenAI credits are exhausted. Please add credits to your OpenAI account before generating AI summaries.'
        window.alert(message)
        setError(message)
      } else {
        const message = 'AI summary generation failed. This may be due to OpenAI credits or rate limits. Please try again later.'
        window.alert(message)
        setError(message)
      }
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[380px_1fr] lg:px-8">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-slate-950/40 backdrop-blur">
            <div className="mb-5">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-200">
                New note
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight">
                Capture the thought while it is warm.
              </h1>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-300/20 bg-red-500/10 p-4 text-sm text-red-100">
                {error}
              </div>
            )}

            <label className="mb-2 block text-sm font-semibold text-slate-300">
              Title
            </label>
            <input
              type="text"
              placeholder="Meeting recap, product idea..."
              className="mb-4 w-full rounded-lg border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/60 focus:ring-4 focus:ring-cyan-300/10"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <label className="mb-2 block text-sm font-semibold text-slate-300">
              Note
            </label>
            <textarea
              placeholder="Write the raw version here..."
              className="mb-4 min-h-[180px] w-full resize-y rounded-lg border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/60 focus:ring-4 focus:ring-cyan-300/10"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />

            <button
              onClick={createNote}
              disabled={isSaving}
              className="w-full rounded-lg bg-cyan-300 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-cyan-300/20 transition hover:-translate-y-0.5 hover:bg-cyan-200 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
            >
              {isSaving ? 'Saving...' : 'Create Note'}
            </button>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm font-semibold text-slate-400">Notes</p>
              <p className="mt-2 text-3xl font-black text-white">{notes.length}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm font-semibold text-slate-400">Summaries</p>
              <p className="mt-2 text-3xl font-black text-violet-300">{summaryCount}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm font-semibold text-slate-400">Focus</p>
              <p className="mt-2 text-3xl font-black text-emerald-300">AI</p>
            </div>
          </div>

          {notes.length === 0 ? (
            <div className="grid min-h-[420px] place-items-center rounded-lg border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
              <div className="max-w-md">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Empty workspace
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight">
                  Your first note will appear here.
                </h2>
                <p className="mt-3 text-slate-400">
                  Add a title and content on the left, then turn it into an AI summary when you are ready.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-5">
              {notes.map((note) => (
                <article
                  key={note.id}
                  className="rounded-lg border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-slate-950/25"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="break-words text-2xl font-black tracking-tight text-white">
                        {note.title}
                      </h2>
                      <p className="mt-3 whitespace-pre-wrap break-words leading-7 text-slate-300">
                        {note.content}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        onClick={() => generateSummary(note.id)}
                        disabled={loadingId === note.id}
                        className="rounded-full border border-violet-300/25 bg-violet-400/10 px-4 py-2 text-sm font-bold text-violet-100 transition hover:bg-violet-400/20 disabled:cursor-not-allowed disabled:border-slate-700 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {loadingId === note.id ? 'Generating...' : 'AI Summary'}
                      </button>

                      <button
                        onClick={() => deleteNote(note.id)}
                        className="rounded-full border border-red-300/25 bg-red-400/10 px-4 py-2 text-sm font-bold text-red-100 transition hover:bg-red-400/20"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {note.ai_summary && (
                    <div className="mt-5 rounded-lg border border-cyan-300/15 bg-slate-950/70 p-5">
                      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-200">
                        AI Summary
                      </p>

                      <p className="mt-3 leading-7 text-slate-200">
                        {note.ai_summary}
                      </p>

                      {note.action_items?.length > 0 && (
                        <div className="mt-5">
                          <h3 className="font-bold text-emerald-200">
                            Action items
                          </h3>
                          <ul className="mt-2 space-y-2 text-slate-300">
                            {note.action_items.map((item, index) => (
                              <li key={index} className="flex gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {note.suggested_title && (
                        <div className="mt-5 rounded-lg bg-white/[0.04] p-4">
                          <h3 className="text-sm font-bold text-amber-200">
                            Suggested title
                          </h3>
                          <p className="mt-1 text-slate-200">
                            {note.suggested_title}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Notes
