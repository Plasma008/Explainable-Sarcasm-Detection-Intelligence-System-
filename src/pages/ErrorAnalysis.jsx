import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Filter, ChevronDown } from 'lucide-react'
import errorData from '../data/error_analysis.json'

const TYPE_OPTIONS = ['All', 'False Positives', 'False Negatives', 'Hard Samples']
const DIFFICULTY_COLORS = { hard: '#EF4444', medium: '#F59E0B', easy: '#10B981' }

function ErrorCard({ item, type, index }) {
  const [expanded, setExpanded] = useState(false)
  const isFP = type === 'fp'
  const isHard = type === 'hard'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="card overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {!isHard && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                  ${isFP ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-yellow-50 text-yellow-600 border border-yellow-200'}`}>
                  {isFP ? '⬆ False Positive' : '⬇ False Negative'}
                </span>
              )}
              {isHard && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 border border-purple-200">
                  💎 Hard Sample
                </span>
              )}
              {item.difficulty && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: `${DIFFICULTY_COLORS[item.difficulty]}18`, color: DIFFICULTY_COLORS[item.difficulty] }}>
                  Difficulty: {item.difficulty}
                </span>
              )}
              {!isHard && (
                <span className="text-xs text-slate-400 border border-slate-200 px-2 py-0.5 rounded-full">{item.model}</span>
              )}
            </div>
            <p className="text-sm font-semibold text-slate-700 italic">"{item.text}"</p>
          </div>
          {!isHard && (
            <div className="text-right flex-shrink-0">
              <p className="text-xs text-slate-400">Confidence</p>
              <p className="text-xl font-black text-slate-700">{(item.confidence * 100).toFixed(0)}%</p>
            </div>
          )}
          {isHard && (
            <div className="text-right flex-shrink-0">
              <p className="text-xs text-slate-400">Difficulty</p>
              <p className="text-xl font-black text-red-500">{(item.difficulty_score * 100).toFixed(0)}</p>
            </div>
          )}
        </div>

        {!isHard && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">True:</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.true_label === 'sarcastic' ? 'badge-sarcastic' : 'badge-not-sarcastic'}`}>
                {item.true_label.replace('_', ' ')}
              </span>
            </div>
            <span className="text-slate-200">→</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Predicted:</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.predicted_label === 'sarcastic' ? 'badge-sarcastic' : 'badge-not-sarcastic'}`}>
                {item.predicted_label.replace('_', ' ')}
              </span>
            </div>
          </div>
        )}

        {isHard && (
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs text-slate-400">
              {item.models_correct.length}/{item.models_correct.length + item.models_wrong.length} models correct
            </span>
            <div className="flex gap-1 flex-wrap">
              {item.models_correct.map((m, i) => (
                <span key={i} className="text-xs px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200">{m} ✓</span>
              ))}
              {item.models_wrong.map((m, i) => (
                <span key={i} className="text-xs px-1.5 py-0.5 rounded bg-red-50 text-red-500 border border-red-200">{m} ✗</span>
              ))}
            </div>
          </div>
        )}

        <button onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 mt-3 transition-colors">
          {expanded ? 'Hide explanation' : 'Show explanation'}
          <ChevronDown size={12} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-5 pb-5 pt-0">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-semibold text-slate-500 mb-1">🔍 Why the model erred:</p>
                <p className="text-xs text-slate-600 leading-relaxed">{item.reason || `This sample had high ambiguity with ${item.disagreement} models disagreeing. True label: ${item.true_label}.`}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function ErrorAnalysis() {
  const [activeType, setActiveType] = useState('All')

  const all = [
    ...errorData.false_positives.map(i => ({ ...i, _type: 'fp' })),
    ...errorData.false_negatives.map(i => ({ ...i, _type: 'fn' })),
    ...errorData.hard_samples.map(i => ({ ...i, _type: 'hard' })),
  ]

  const filtered = all.filter(item => {
    if (activeType === 'All') return true
    if (activeType === 'False Positives') return item._type === 'fp'
    if (activeType === 'False Negatives') return item._type === 'fn'
    if (activeType === 'Hard Samples') return item._type === 'hard'
    return true
  })

  const counts = {
    'False Positives': errorData.false_positives.length,
    'False Negatives': errorData.false_negatives.length,
    'Hard Samples': errorData.hard_samples.length,
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center">
            <AlertTriangle size={18} className="text-red-500" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">Error Analysis</h1>
        </div>
        <p className="text-slate-400 text-sm mb-8 ml-12">Understanding where and why models fail — False Positives, Negatives & Hard Samples</p>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'False Positives', count: errorData.false_positives.length, desc: 'Sarcasm missed', color: '#F97316', bg: '#FFF7ED', border: '#FED7AA' },
            { label: 'False Negatives', count: errorData.false_negatives.length, desc: 'Real news flagged', color: '#EAB308', bg: '#FEFCE8', border: '#FDE68A' },
            { label: 'Hard Samples', count: errorData.hard_samples.length, desc: 'Multi-model disagree', color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="p-4 rounded-2xl border cursor-pointer transition-all hover:shadow-md"
              style={{ background: s.bg, borderColor: s.border }}
              onClick={() => setActiveType(s.label)}>
              <p className="text-3xl font-black" style={{ color: s.color }}>{s.count}</p>
              <p className="text-sm font-semibold text-slate-700 mt-1">{s.label}</p>
              <p className="text-xs text-slate-500">{s.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* What these errors mean */}
        <div className="card p-5 mb-6">
          <h2 className="text-sm font-bold text-slate-700 mb-3">Understanding Error Types</h2>
          <div className="grid md:grid-cols-2 gap-4 text-xs text-slate-500 leading-relaxed">
            <div className="p-3 rounded-xl bg-orange-50 border border-orange-100">
              <p className="font-bold text-orange-600 mb-1">⬆ False Positive</p>
              <p>Model predicts <strong>Sarcastic</strong> but it's actually <strong>Not Sarcastic</strong>.
              Often happens with unusual phrasing, alarmist news titles, or domain shift.</p>
            </div>
            <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-100">
              <p className="font-bold text-yellow-600 mb-1">⬇ False Negative</p>
              <p>Model predicts <strong>Not Sarcastic</strong> but it's actually <strong>Sarcastic</strong>.
              Happens when sarcasm is subtle, requires world knowledge, or lacks surface markers.</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          <Filter size={14} className="text-slate-400" />
          {TYPE_OPTIONS.map(t => (
            <button key={t} onClick={() => setActiveType(t)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-all
                ${activeType === t ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}>
              {t} {t !== 'All' && `(${counts[t] || errorData.false_positives.length})`}
            </button>
          ))}
          <span className="text-xs text-slate-400 ml-2">{filtered.length} samples</span>
        </div>

        {/* Error cards */}
        <div className="space-y-4">
          {filtered.map((item, i) => (
            <ErrorCard key={item.id} item={item} type={item._type} index={i} />
          ))}
        </div>

        {/* Insights */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="card p-6 mt-8">
          <h2 className="text-base font-bold text-slate-700 mb-4">💡 Key Insights from Error Analysis</h2>
          <div className="space-y-3">
            {[
              { icon: '🧠', text: 'Classical models (TF-IDF, SVM) fail on subtler sarcasm that lacks explicit irony markers like "somehow" or "surprisingly".' },
              { icon: '📏', text: 'Very short headlines (< 5 words) are unreliable for all models — insufficient linguistic signal.' },
              { icon: '🌍', text: 'World-knowledge-dependent sarcasm (requiring understanding of social context) remains the hardest category.' },
              { icon: '🔄', text: 'DistilBERT and Ensemble make fewer errors on hard samples due to rich contextual embeddings.' },
              { icon: '⚖️', text: 'Model calibration is imperfect in the 40–60 intensity zone — predictions in this range should be treated as uncertain.' },
            ].map((ins, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                <span className="text-base flex-shrink-0">{ins.icon}</span>
                <p className="text-xs text-slate-600 leading-relaxed">{ins.text}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
