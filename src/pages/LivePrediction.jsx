import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, AlertCircle, CheckCircle, Info, ChevronDown, RefreshCw } from 'lucide-react'
import { analyzeSarcasm } from '../utils/sarcasmEngine'

const SAMPLE_HEADLINES = [
  "Area Man Somehow Manages To Make Coffee Wrong Every Single Morning",
  "Scientists Discover Breakthrough Cancer Treatment",
  "Nation's Bridges Surprisingly Still Standing",
  "Federal Reserve Raises Interest Rates For Third Time This Year",
  "Report: World's Doctors Now Recommending At Least An Hour Of Not Thinking About Work Each Day",
  "Heroic Dog Remembers Where Bone Was Buried",
]

function SarcasmGauge({ intensity }) {
  const radius = 70
  const stroke = 12
  const normalizedRadius = radius - stroke / 2
  const circumference = normalizedRadius * Math.PI
  const progress = intensity / 100
  const strokeDashoffset = circumference - progress * circumference

  const getColor = (v) => {
    if (v < 30) return '#10B981'
    if (v < 60) return '#F59E0B'
    return '#EF4444'
  }
  const color = getColor(intensity)

  return (
    <div className="flex flex-col items-center">
      <div style={{ position: 'relative', width: 160, height: 90 }}>
        <svg width="160" height="90" viewBox="0 0 160 100">
          {/* Background arc */}
          <path
            d={`M 10 90 A 70 70 0 0 1 150 90`}
            fill="none" stroke="#F1F5F9" strokeWidth={stroke} strokeLinecap="round"
          />
          {/* Colored arc */}
          <motion.path
            d={`M 10 90 A 70 70 0 0 1 150 90`}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
          {/* Center value */}
          <text x="80" y="78" textAnchor="middle" fontSize="26" fontWeight="800" fill={color}
            fontFamily="Inter, sans-serif">
            {intensity}
          </text>
          <text x="80" y="94" textAnchor="middle" fontSize="10" fill="#94A3B8"
            fontFamily="Inter, sans-serif">
            / 100
          </text>
        </svg>
      </div>
      <div className="flex items-center gap-6 mt-1">
        <span className="text-xs text-emerald-500 font-medium">0 Not Sarcastic</span>
        <span className="text-xs text-red-400 font-medium">100 Highly Sarcastic</span>
      </div>
      <p className="text-sm font-bold mt-2" style={{ color }}>
        {intensity < 30 ? 'Not Sarcastic' : intensity < 60 ? 'Possibly Sarcastic' : 'Highly Sarcastic'}
      </p>
    </div>
  )
}

function HighlightedText({ text, cueWords }) {
  if (!cueWords || cueWords.length === 0) return <span>{text}</span>

  const parts = []
  let remaining = text
  let lastIdx = 0
  const lower = text.toLowerCase()

  // Build sorted highlights
  const highlights = []
  cueWords.forEach(word => {
    let idx = lower.indexOf(word.toLowerCase(), 0)
    while (idx !== -1) {
      highlights.push({ start: idx, end: idx + word.length })
      idx = lower.indexOf(word.toLowerCase(), idx + 1)
    }
  })
  highlights.sort((a, b) => a.start - b.start)

  const merged = []
  highlights.forEach(h => {
    if (merged.length && h.start <= merged[merged.length - 1].end) {
      merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, h.end)
    } else {
      merged.push({ ...h })
    }
  })

  let cursor = 0
  merged.forEach(({ start, end }) => {
    if (start > cursor) parts.push(<span key={cursor}>{text.slice(cursor, start)}</span>)
    parts.push(<span key={start} className="highlight-word">{text.slice(start, end)}</span>)
    cursor = end
  })
  if (cursor < text.length) parts.push(<span key={cursor}>{text.slice(cursor)}</span>)

  return <>{parts}</>
}

function ModelVotingPanel({ modelOutputs }) {
  const sarcCount = modelOutputs.filter(m => m.prediction === 1).length
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-700">Multi-Model Voting Panel</h3>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500">{sarcCount}/{modelOutputs.length} vote Sarcastic</span>
        </div>
      </div>
      <div className="space-y-2.5">
        {modelOutputs.map((m, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-500 w-24 flex-shrink-0">{m.model}</span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${m.confidence * 100}%` }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="h-full rounded-full"
                style={{ background: m.prediction === 1 ? '#EF4444' : '#10B981' }}
              />
            </div>
            <span className="text-xs font-semibold w-10 text-right"
              style={{ color: m.prediction === 1 ? '#EF4444' : '#10B981' }}>
              {(m.confidence * 100).toFixed(0)}%
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0
              ${m.prediction === 1 ? 'badge-sarcastic' : 'badge-not-sarcastic'}`}>
              {m.prediction === 1 ? 'Sarc' : 'Real'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ReliabilityMeter({ reliability }) {
  const color = reliability.score >= 80 ? '#10B981' : reliability.score >= 60 ? '#F59E0B' : '#EF4444'
  return (
    <div className="card p-5">
      <h3 className="text-sm font-bold text-slate-700 mb-3">Confidence Reliability</h3>
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${reliability.score}%` }}
              transition={{ duration: 0.8 }}
              className="h-full rounded-full"
              style={{ background: color }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>Low</span><span>Medium</span><span>High</span>
          </div>
        </div>
        <span className="text-lg font-black" style={{ color }}>{reliability.label}</span>
      </div>
    </div>
  )
}

export default function LivePrediction() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleAnalyze = useCallback(async () => {
    if (!text.trim()) return
    setLoading(true)
    const res = await analyzeSarcasm(text)
    setResult(res)
    setLoading(false)
  }, [text])

  const handleSample = async (s) => {
    setText(s)
    setLoading(true)
    const res = await analyzeSarcasm(s)
    setResult(res)
    setLoading(false)
  }

  const isSarcastic = result?.isSarcastic

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
            <Zap size={18} className="text-blue-600" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">Live Prediction</h1>
        </div>
        <p className="text-slate-400 text-sm mb-8 ml-12">Enter any headline and get instant sarcasm analysis</p>

        {/* Input */}
        <div className="card p-6 mb-6">
          <label className="text-sm font-semibold text-slate-600 block mb-3">Headline / Text Input</label>
          <textarea
            className="premium-input w-full p-4 text-sm text-slate-700 resize-none"
            rows={3}
            placeholder="Type or paste a news headline here..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleAnalyze() }}
          />
          <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
            <div className="flex flex-wrap gap-2">
              {SAMPLE_HEADLINES.slice(0, 3).map((s, i) => (
                <button key={i} onClick={() => handleSample(s)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-500 hover:text-blue-600 border border-slate-200 hover:border-blue-200 transition-all">
                  Sample {i + 1}
                </button>
              ))}
              <button onClick={() => handleSample(SAMPLE_HEADLINES[Math.floor(Math.random() * SAMPLE_HEADLINES.length)])}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200 flex items-center gap-1 transition-all">
                <RefreshCw size={11} /> Random
              </button>
            </div>
            <button
              className="btn-primary flex items-center gap-2"
              onClick={handleAnalyze}
              disabled={loading || !text.trim()}
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> Analyzing...</>
              ) : (
                <><Zap size={15} /> Analyze</>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-300 mt-2">Tip: Press Ctrl+Enter to analyze</p>
        </div>

        {/* Results */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={result.text}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="space-y-5"
            >
              {/* Main verdict */}
              <div className={`card p-6 border-l-4 ${isSarcastic ? 'border-red-400' : 'border-emerald-400'}`}>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    {isSarcastic
                      ? <AlertCircle size={28} className="text-red-400" />
                      : <CheckCircle size={28} className="text-emerald-500" />
                    }
                    <div>
                      <p className="text-xs text-slate-400 font-medium">Prediction</p>
                      <p className={`text-2xl font-black ${isSarcastic ? 'text-red-500' : 'text-emerald-600'}`}>
                        {isSarcastic ? '⚡ Sarcastic' : '✓ Not Sarcastic'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Confidence</p>
                    <p className="text-3xl font-black text-slate-800">{(result.confidence * 100).toFixed(0)}%</p>
                  </div>
                </div>

                {/* Highlighted text */}
                {result.cueWords.length > 0 && (
                  <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1">
                      <Info size={11} /> Sarcasm cues highlighted
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">
                      <HighlightedText text={result.text} cueWords={result.cueWords} />
                    </p>
                  </div>
                )}

                {/* Context gap warning */}
                {result.contextGap && (
                  <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-100 flex items-start gap-2">
                    <AlertCircle size={14} className="text-amber-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-amber-700 font-medium">
                      <strong>Context Gap Detected:</strong> This text is very short ({result.wordCount} words).
                      Sarcasm detection is less reliable without sufficient context.
                    </p>
                  </div>
                )}
              </div>

              {/* Gauge + Meanings */}
              <div className="grid md:grid-cols-2 gap-5">
                {/* Gauge */}
                <div className="card p-6 flex flex-col items-center">
                  <h3 className="text-sm font-bold text-slate-700 mb-4 self-start">Sarcasm Intensity Meter</h3>
                  <SarcasmGauge intensity={result.intensity} />
                </div>

                {/* Literal vs Hidden */}
                <div className="card p-6">
                  <h3 className="text-sm font-bold text-slate-700 mb-4">Literal vs Hidden Meaning</h3>
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                      <p className="text-xs font-bold text-blue-600 mb-1">📖 Literal Reading</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{result.literalMeaning}</p>
                    </div>
                    {result.hiddenMeaning ? (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-100">
                        <p className="text-xs font-bold text-red-600 mb-1">🎭 Hidden / Ironic Meaning</p>
                        <p className="text-xs text-slate-600 leading-relaxed">{result.hiddenMeaning}</p>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                        <p className="text-xs font-bold text-emerald-600 mb-1">✓ No Hidden Irony</p>
                        <p className="text-xs text-slate-500">This statement appears to be straightforward with no detected sarcastic subtext.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Model outputs + reliability */}
              {result.modelOutputs.length > 0 && (
                <div className="grid md:grid-cols-2 gap-5">
                  <ModelVotingPanel modelOutputs={result.modelOutputs} />
                  <ReliabilityMeter reliability={result.reliability} />
                </div>
              )}

              {/* Cue word badges */}
              {result.cueWords.length > 0 && (
                <div className="card p-5">
                  <h3 className="text-sm font-bold text-slate-700 mb-3">Detected Sarcasm Cues</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.cueWords.map((w, i) => (
                      <span key={i} className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                        "{w}"
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
