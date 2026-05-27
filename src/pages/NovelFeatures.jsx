import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlaskConical, AlertCircle, RefreshCw, Shuffle } from 'lucide-react'
import { analyzeSarcasm } from '../utils/sarcasmEngine'

const LITERAL_HIDDEN_EXAMPLES = [
  {
    headline: "Area Man Somehow Manages To Make Coffee Wrong Every Single Morning",
    literal: "A local resident repeatedly fails at making coffee each morning.",
    hidden: "The absurd framing of a trivial failure as extraordinary mocks modern helplessness and adult incompetence.",
    intensity: 88,
    cues: ["somehow", "manages", "wrong", "every single"],
  },
  {
    headline: "Nation's Bridges Surprisingly Still Standing",
    literal: "The country's bridges remain structurally intact.",
    hidden: "The word 'surprisingly' implies infrastructure is so neglected that it's remarkable they haven't collapsed — a sharp critique of government spending.",
    intensity: 82,
    cues: ["surprisingly", "still standing"],
  },
  {
    headline: "Heroic Dog Remembers Where Bone Was Buried",
    literal: "A dog successfully retrieved its buried bone.",
    hidden: "'Heroic' applied to an instinctive animal behavior mocks how humans project grand narratives onto mundane pet actions.",
    intensity: 76,
    cues: ["heroic"],
  },
]

const RELIABILITY_FACTORS = [
  { label: 'Text Length', desc: 'Longer text gives more context', weight: 30 },
  { label: 'Lexical Diversity', desc: 'Varied vocabulary improves signal', weight: 25 },
  { label: 'Sarcasm Marker Density', desc: 'Clear irony markers boost confidence', weight: 25 },
  { label: 'Prediction Margin', desc: 'Distance from decision boundary', weight: 20 },
]

function IntensityBar({ value, color = '#2563EB' }) {
  return (
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden w-full">
      <motion.div
        initial={{ width: 0 }} animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="h-full rounded-full"
        style={{ background: color }}
      />
    </div>
  )
}

function RobustnessPlayground() {
  const SAMPLES = [
    "Area Man Somehow Manages To Make Coffee Wrong Every Single Morning",
    "Nation's Bridges Surprisingly Still Standing",
    "Scientists Discover Breakthrough Cancer Treatment",
    "Heroic Dog Remembers Where Bone Was Buried",
  ]
  const [input, setInput] = useState(SAMPLES[0])
  const [result, setResult] = useState(null)

  useEffect(() => {
    analyzeSarcasm(SAMPLES[0]).then(setResult)
  }, [])

  const handleAnalyze = async (text) => {
    setInput(text)
    const res = await analyzeSarcasm(text)
    setResult(res)
  }

  const getIntensityColor = (v) => v >= 60 ? '#EF4444' : v >= 35 ? '#F59E0B' : '#10B981'

  if (!result) return <div className="card p-6">Loading...</div>

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Shuffle size={16} className="text-purple-500" />
        <h3 className="text-sm font-bold text-slate-700">Robustness Testing Playground</h3>
      </div>
      <p className="text-xs text-slate-400 mb-4">See how predictions shift when text is transformed</p>

      <div className="flex gap-2 flex-wrap mb-4">
        {SAMPLES.map((s, i) => (
          <button key={i} onClick={() => handleAnalyze(s)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all
              ${input === s ? 'bg-purple-50 text-purple-600 border-purple-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}>
            Sample {i + 1}
          </button>
        ))}
      </div>

      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 mb-4">
        <p className="text-xs text-slate-400 mb-1">Current Input</p>
        <p className="text-sm text-slate-700 font-medium italic">"{input}"</p>
      </div>

      <div className="space-y-3">
        {result.robustnessPredictions.map((r, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`p-4 rounded-xl border ${i === 0 ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50/50'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: i === 0 ? '#EFF6FF' : '#F1F5F9', color: i === 0 ? '#2563EB' : '#64748B' }}>
                    {r.transform}
                  </span>
                  {i > 0 && (
                    <span className="text-xs text-slate-400">
                      Δ {result.robustnessPredictions[0].intensity - r.intensity > 0 ? '-' : '+'}
                      {Math.abs(result.robustnessPredictions[0].intensity - r.intensity)} points
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 italic truncate">"{r.text}"</p>
              </div>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.isSarcastic ? 'badge-sarcastic' : 'badge-not-sarcastic'}`}>
                  {r.isSarcastic ? 'Sarcastic' : 'Not Sarcastic'}
                </span>
                <span className="text-lg font-black" style={{ color: getIntensityColor(r.intensity) }}>
                  {r.intensity}
                </span>
              </div>
            </div>
            <div className="mt-2">
              <IntensityBar value={r.intensity} color={getIntensityColor(r.intensity)} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function ContextGapDetector() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)

  const analyze = async () => {
    if (!input.trim()) return
    const res = await analyzeSarcasm(input)
    setResult(res)
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle size={16} className="text-amber-500" />
        <h3 className="text-sm font-bold text-slate-700">Context Gap Detector</h3>
      </div>
      <p className="text-xs text-slate-400 mb-4">
        Detects when a sentence lacks sufficient context for reliable sarcasm detection.
        Short or ambiguous inputs trigger a warning.
      </p>
      <textarea
        className="premium-input w-full p-3 text-sm text-slate-700 resize-none mb-3"
        rows={2}
        placeholder="Enter a short or ambiguous statement…"
        value={input}
        onChange={e => setInput(e.target.value)}
      />
      <button className="btn-primary w-full" onClick={analyze}>Check Context</button>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="mt-4 space-y-3 overflow-hidden">
            <div className={`p-4 rounded-xl border ${result.contextGap ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'}`}>
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle size={14} className={result.contextGap ? 'text-amber-500' : 'text-emerald-500'} />
                <p className={`text-xs font-bold ${result.contextGap ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {result.contextGap ? '⚠ Insufficient Context' : '✓ Adequate Context'}
                </p>
              </div>
              <p className={`text-xs ${result.contextGap ? 'text-amber-600' : 'text-emerald-600'}`}>
                {result.contextGap
                  ? `Only ${result.wordCount} words detected. Sarcasm detection requires richer linguistic context (≥ 5 words recommended).`
                  : `${result.wordCount} words — sufficient context for analysis. Reliability: ${result.reliability.label}.`}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-lg bg-slate-50">
                <p className="text-xs text-slate-400">Words</p>
                <p className="text-base font-black text-slate-700">{result.wordCount}</p>
              </div>
              <div className="p-2 rounded-lg bg-slate-50">
                <p className="text-xs text-slate-400">Reliability</p>
                <p className="text-base font-black text-slate-700">{result.reliability.label}</p>
              </div>
              <div className="p-2 rounded-lg bg-slate-50">
                <p className="text-xs text-slate-400">Intensity</p>
                <p className="text-base font-black text-slate-700">{result.intensity}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ReliabilityMeterPanel() {
  const [wordCount, setWordCount] = useState(10)
  const [intensity, setIntensity] = useState(75)

  const ambiguous = intensity > 30 && intensity < 60
  const score = Math.max(20,
    100 - (wordCount < 4 ? 35 : wordCount < 7 ? 15 : 0)
        - (ambiguous ? 20 : 0)
  )
  const label = score >= 80 ? 'High' : score >= 60 ? 'Medium' : 'Low'
  const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444'

  return (
    <div className="card p-6">
      <h3 className="text-sm font-bold text-slate-700 mb-4">Confidence Reliability Meter</h3>
      <p className="text-xs text-slate-400 mb-5">
        Reliability measures how much you can trust the model's confidence score,
        considering text length, ambiguity zone, and marker clarity.
      </p>
      <div className="space-y-5">
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Word Count</span><span className="font-bold">{wordCount} words</span>
          </div>
          <input type="range" min={1} max={30} value={wordCount}
            onChange={e => setWordCount(+e.target.value)} className="w-full accent-blue-600" />
        </div>
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Sarcasm Intensity</span><span className="font-bold">{intensity} / 100</span>
          </div>
          <input type="range" min={0} max={100} value={intensity}
            onChange={e => setIntensity(+e.target.value)} className="w-full accent-purple-600" />
        </div>

        <div className="p-4 rounded-xl" style={{ background: `${color}12`, border: `1px solid ${color}30` }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-600">Reliability Score</span>
            <span className="text-2xl font-black" style={{ color }}>{label}</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <motion.div className="h-full rounded-full" style={{ width: `${score}%`, background: color }}
              animate={{ width: `${score}%` }} transition={{ duration: 0.5 }} />
          </div>
          <p className="text-xs text-slate-400 mt-2">{score}/100</p>
        </div>

        <div className="space-y-2">
          {RELIABILITY_FACTORS.map((f, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-xs text-slate-500 w-36 flex-shrink-0">{f.label}</span>
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-300 rounded-full" style={{ width: `${f.weight * 3}%` }} />
              </div>
              <span className="text-xs font-semibold text-slate-400 w-8 text-right">{f.weight}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function NovelFeatures() {
  const [selectedExample, setSelectedExample] = useState(0)
  const ex = LITERAL_HIDDEN_EXAMPLES[selectedExample]

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
            <FlaskConical size={18} className="text-purple-600" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">Novel Features Lab</h1>
        </div>
        <p className="text-slate-400 text-sm mb-8 ml-12">Research-grade sarcasm analysis widgets beyond basic classification</p>

        {/* Literal vs Hidden Meaning */}
        <div className="card p-6 mb-6">
          <h2 className="text-base font-bold text-slate-700 mb-2">📖 Literal vs Hidden Meaning Analyzer</h2>
          <p className="text-xs text-slate-400 mb-4">Surface reading vs. true ironic intent — the cognitive gap sarcasm exploits.</p>

          <div className="flex gap-2 flex-wrap mb-5">
            {LITERAL_HIDDEN_EXAMPLES.map((e, i) => (
              <button key={i} onClick={() => setSelectedExample(i)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all font-medium
                  ${selectedExample === i ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}>
                Example {i + 1}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 mb-5">
            <p className="text-xs font-bold text-amber-700 mb-1">📰 Headline</p>
            <p className="text-sm text-amber-900 font-semibold italic">"{ex.headline}"</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <motion.div key={`lit-${selectedExample}`}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              className="p-4 rounded-xl bg-blue-50 border border-blue-200">
              <p className="text-xs font-bold text-blue-600 mb-2">📘 Literal Reading</p>
              <p className="text-sm text-slate-600 leading-relaxed">{ex.literal}</p>
            </motion.div>
            <motion.div key={`hid-${selectedExample}`}
              initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
              className="p-4 rounded-xl bg-red-50 border border-red-200">
              <p className="text-xs font-bold text-red-600 mb-2">🎭 Hidden / Ironic Meaning</p>
              <p className="text-sm text-slate-600 leading-relaxed">{ex.hidden}</p>
            </motion.div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-500">Sarcasm Intensity</span>
              <span className="font-black text-red-500">{ex.intensity}/100</span>
            </div>
            <IntensityBar value={ex.intensity} color="#EF4444" />
            <div className="flex flex-wrap gap-1.5 mt-3">
              {ex.cues.map((c, i) => (
                <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 font-medium">⚡ "{c}"</span>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Context Gap + Reliability */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <ContextGapDetector />
          <ReliabilityMeterPanel />
        </div>

        {/* Robustness Playground */}
        <RobustnessPlayground />
      </motion.div>
    </div>
  )
}
