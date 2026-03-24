'use client'

import { useState } from 'react'

interface TranslateResult {
  translated?: string
  tone_guide?: string
  what_youre_really_saying?: string
  if_it_goes_sideways?: string
  do_not_say?: string
  // decode mode
  what_they_meant?: string
  the_feeling?: string
  the_need?: string
  how_to_respond?: string
  what_not_to_say?: string
}

interface Props {
  result: TranslateResult
  direction: string
  onReset: () => void
}

export default function ResultsSection({ result, direction, onReset }: Props) {
  const [copied, setCopied] = useState<string | null>(null)

  const copyText = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  if (direction === 'decode') {
    return (
      <div className="space-y-4">
        {/* What they meant */}
        <div className="bg-white rounded-2xl border border-rose-200 shadow-sm overflow-hidden">
          <div className="bg-rose-50 px-4 py-3 border-b border-rose-100">
            <p className="text-sm font-bold text-rose-800">💡 What they actually meant</p>
          </div>
          <div className="p-4">
            <p className="text-gray-800 text-sm leading-relaxed">{result.what_they_meant}</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-gray-500 mb-1">The feeling</p>
                <p className="text-sm text-gray-700">{result.the_feeling}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-gray-500 mb-1">The need</p>
                <p className="text-sm text-gray-700">{result.the_need}</p>
              </div>
            </div>
          </div>
        </div>

        {/* How to respond */}
        <div className="bg-white rounded-2xl border border-green-200 shadow-sm overflow-hidden">
          <div className="bg-green-50 px-4 py-3 border-b border-green-100">
            <p className="text-sm font-bold text-green-800">✅ Say this</p>
            <p className="text-xs text-green-600 mt-0.5">{result.tone_guide}</p>
          </div>
          <div className="p-4">
            <p className="text-gray-800 text-sm leading-relaxed">{result.how_to_respond}</p>
            <button onClick={() => copyText(result.how_to_respond || '', 'respond')}
              className="mt-3 text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1">
              {copied === 'respond' ? '✅ Copied' : '📋 Copy'}
            </button>
          </div>
        </div>

        {/* What not to say */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">🚫 Do not say</p>
          <p className="text-sm text-gray-700">{result.what_not_to_say}</p>
        </div>

        <button onClick={onReset}
          className="w-full py-3 text-sm text-gray-500 hover:text-rose-600 transition-colors flex items-center justify-center gap-1.5">
          ← Decode something else
        </button>
      </div>
    )
  }

  // Translate mode
  return (
    <div className="space-y-4">
      {/* The translation — hero card */}
      <div className="bg-white rounded-2xl border border-rose-200 shadow-sm overflow-hidden">
        <div className="bg-rose-50 px-4 py-3 border-b border-rose-100">
          <p className="text-sm font-bold text-rose-800">💬 Say this instead</p>
          {result.tone_guide && (
            <p className="text-xs text-rose-600 mt-0.5 italic">{result.tone_guide}</p>
          )}
        </div>
        <div className="p-4">
          <p className="text-gray-800 text-base leading-relaxed">{result.translated}</p>
          <button onClick={() => copyText(result.translated || '', 'translated')}
            className="mt-3 w-full py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
            {copied === 'translated' ? '✅ Copied!' : '📋 Copy to clipboard'}
          </button>
        </div>
      </div>

      {/* What you're really saying */}
      {result.what_youre_really_saying && (
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">What you actually need</p>
          <p className="text-sm text-amber-900 leading-relaxed italic">&ldquo;{result.what_youre_really_saying}&rdquo;</p>
        </div>
      )}

      {/* Do not say */}
      {result.do_not_say && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
          <p className="text-xs font-semibold text-red-500 uppercase tracking-wider mb-2">🚫 Remove this part</p>
          <p className="text-sm text-gray-700 leading-relaxed">{result.do_not_say}</p>
        </div>
      )}

      {/* If it goes sideways */}
      {result.if_it_goes_sideways && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">🛡️ If they get defensive</p>
          <p className="text-sm text-gray-700 leading-relaxed">{result.if_it_goes_sideways}</p>
        </div>
      )}

      <button onClick={onReset}
        className="w-full py-3 text-sm text-gray-500 hover:text-rose-600 transition-colors flex items-center justify-center gap-1.5">
        ← Translate something else
      </button>
    </div>
  )
}
