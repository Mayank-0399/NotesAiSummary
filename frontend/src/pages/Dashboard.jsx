import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const stats = [
  { label: 'Total Notes', value: '0', accent: 'text-cyan-300', meta: 'Your saved ideas' },
  { label: 'AI Summaries', value: '0', accent: 'text-violet-300', meta: 'Generated insights' },
  { label: 'Tags', value: '0', accent: 'text-emerald-300', meta: 'Organized topics' },
]

const workflow = [
  'Capture raw thoughts without formatting friction.',
  'Turn long notes into short summaries and action items.',
  'Return to the workspace with the next move already visible.',
]

function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-72 bg-[linear-gradient(135deg,rgba(34,211,238,0.16),transparent_42%),linear-gradient(315deg,rgba(167,139,250,0.14),transparent_38%)]" />
        <div className="absolute inset-x-0 top-0 h-72 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:42px_42px]" />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40 backdrop-blur sm:p-8">
              <div className="mb-10 flex flex-wrap items-start justify-between gap-6">
                <div>
                  <p className="mb-3 inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-sm font-semibold text-cyan-100">
                    Command center
                  </p>
                  <h1 className="max-w-3xl text-4xl font-black tracking-tight text-white sm:text-5xl">
                    A cleaner place to collect, summarize, and act on your notes.
                  </h1>
                </div>

                <Link
                  to="/notes"
                  className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-cyan-300/20 transition hover:-translate-y-0.5 hover:bg-cyan-200"
                >
                  Open notes
                </Link>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {stats.map((stat) => (
                  <article
                    key={stat.label}
                    className="rounded-lg border border-white/10 bg-slate-950/55 p-5"
                  >
                    <p className="text-sm font-semibold text-slate-400">
                      {stat.label}
                    </p>
                    <p className={`mt-4 text-5xl font-black ${stat.accent}`}>
                      {stat.value}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      {stat.meta}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <aside className="rounded-lg border border-white/10 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/30">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                Today
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white">
                Build momentum from a blank page.
              </h2>
              <div className="mt-6 space-y-3">
                {workflow.map((item, index) => (
                  <div
                    key={item}
                    className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4"
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-sm font-black text-slate-950">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-6 text-slate-300">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </aside>
          </section>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
