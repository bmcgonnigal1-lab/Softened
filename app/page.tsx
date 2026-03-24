'use client'

import { useState, useRef } from 'react'
import ResultsSection from './components/ResultsSection'

interface FormState {
  message: string
  direction: 'translate' | 'decode'
  context: string
  recurring: boolean
  stakes: string
}

const STAKES = [
  { value: 'low', label: '😌 Low key' },
  { value: 'medium', label: '😤 Tense' },
  { value: 'high', label: '😡 Serious' },
  { value: 'critical', label: '🔥 Crisis' },
]

export default function Home() {
  const [form, setForm] = useState<FormState>({
    message: '',
    direction: 'translate',
    context: '',
    recurring: false,
    stakes: 'medium',
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<object | null>(null)
  const [error, setError] = useState('')
  const resultsRef = useRef<HTMLDivElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.message.trim().length < 5) { setError('Type something first.'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Something went wrong.'); return }
      setResult(data)
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch { setError('Network error.') } finally { setLoading(false) }
  }

  const handleReset = () => { setResult(null); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <main className="min-h-screen bg-rose-50">
      <header className="bg-white border-b border-rose-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💌</span>
            <span className="font-bold text-gray-900 text-lg">Softened</span>
          </div>
          <span className="text-sm text-gray-400 hidden sm:block">Free · No account needed</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 leading-tight">
            Say what you mean.<br />
            <span className="text-rose-500">Without starting a fight.</span>
          </h1>
          <p className="text-gray-500 text-base max-w-md mx-auto">
            Type what you want to say — or what they just said.
            Get back something that might actually work.
          </p>
        </div>

        {!result && (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-rose-100 overflow-hidden">

            {/* Direction toggle */}
            <div className="flex border-b border-gray-100">
              <button type="button" onClick={() => setForm(f => ({ ...f, direction: 'translate' }))}
                className={`flex-1 py-3.5 px-4 text-sm font-semibold transition-colors ${
                  form.direction === 'translate'
                    ? 'bg-rose-50 text-rose-700 border-b-2 border-rose-500'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}>
                💬 What I want to say
              </button>
              <button type="button" onClick={() => setForm(f => ({ ...f, direction: 'decode' }))}
                className={`flex-1 py-3.5 px-4 text-sm font-semibold transition-colors ${
                  form.direction === 'decode'
                    ? 'bg-rose-50 text-rose-700 border-b-2 border-rose-500'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}>
                🔍 What they said
              </button>
            </div>

            <div className="p-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {form.direction === 'translate'
                  ? 'What do you want to say? (be honest) *'
                  : 'What did your partner say? *'}
              </label>
              <textarea
                value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                placeholder={form.direction === 'translate'
                  ? "You never listen to me and I'm exhausted from carrying everything..."
                  : "Fine. Whatever. Do what you want."}
                className="w-full min-h-[120px] p-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent"
                maxLength={1500}
              />
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">Your message never leaves this session</span>
                <span className="text-xs text-gray-400">{form.message.length}/1500</span>
              </div>
            </div>

            <div className="border-t border-gray-100 bg-gray-50 p-5 space-y-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Context (helps a lot)</p>

              {/* Stakes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">How heated is this?</label>
                <div className="flex gap-2">
                  {STAKES.map(s => (
                    <button key={s.value} type="button" onClick={() => setForm(f => ({ ...f, stakes: s.value }))}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                        form.stakes === s.value
                          ? 'bg-rose-500 text-white'
                          : 'bg-white border border-gray-200 text-gray-600 hover:border-rose-300'
                      }`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recurring + context */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Any background? <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input type="text" value={form.context} onChange={e => setForm(f => ({ ...f, context: e.target.value }))}
                    placeholder="e.g. we've been stressed about money lately"
                    className="w-full p-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400"
                    maxLength={200}
                  />
                </div>
                <div className="flex items-center gap-3 pt-5">
                  <button type="button" onClick={() => setForm(f => ({ ...f, recurring: !f.recurring }))}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      form.recurring ? 'bg-rose-500' : 'bg-gray-200'
                    }`} role="switch" aria-checked={form.recurring}>
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      form.recurring ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                  <label className="text-sm text-gray-700">This happens <span className="font-medium">repeatedly</span></label>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-gray-100">
              {error && <p className="text-red-500 text-sm mb-3">⚠️ {error}</p>}
              <button type="submit" disabled={loading}
                className="w-full py-3.5 px-6 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-semibold rounded-xl transition-colors text-base flex items-center justify-center gap-2">
                {loading ? (
                  <><svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>Finding the right words...</>
                ) : form.direction === 'translate' ? <>💌 Translate It</> : <>🔍 Decode It</>}
              </button>
              <p className="text-center text-xs text-gray-400 mt-2">8 free translations/day · Nothing is stored</p>
            </div>
          </form>
        )}

        {result && (
          <div ref={resultsRef}>
            <ResultsSection result={result as Parameters<typeof ResultsSection>[0]['result']} direction={form.direction} onReset={handleReset} />
          </div>
        )}

        <footer className="mt-12 pb-8 text-center">
          <p className="text-xs text-gray-400">Softened · Built on Gottman Method + NVC principles · Free forever</p>
        </footer>
      </div>
    </main>
  )
}
