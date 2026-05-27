import { motion } from 'framer-motion'
import { Brain, Database, TrendingUp, Zap, ChevronRight, ArrowRight, BookOpen, BarChart2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import metricsData from '../data/metrics.json'

const PIE_DATA = [
  { name: 'Sarcastic', value: 13634, color: '#EF4444' },
  { name: 'Not Sarcastic', value: 13075, color: '#3B82F6' },
]

const PIPELINE_STEPS = [
  { step: '01', title: 'Data Collection', desc: 'News headlines from The Onion & HuffPost', icon: Database, color: '#3B82F6' },
  { step: '02', title: 'Preprocessing', desc: 'Tokenization, cleaning, padding', icon: Brain, color: '#8B5CF6' },
  { step: '03', title: 'Feature Extraction', desc: 'TF-IDF vectors & BERT embeddings', icon: Zap, color: '#10B981' },
  { step: '04', title: 'Model Training', desc: '5 models from LR to DistilBERT', icon: TrendingUp, color: '#F59E0B' },
  { step: '05', title: 'Evaluation', desc: 'Accuracy, F1, ROC, Confusion Matrix', icon: BarChart2, color: '#EF4444' },
]

const FACT_CARDS = [
  { value: '26,709', label: 'Headlines', sub: 'Labeled dataset', color: '#2563EB' },
  { value: '94.8%', label: 'Best F1', sub: 'Hybrid Ensemble', color: '#0D9488' },
  { value: '5', label: 'Models', sub: 'Compared', color: '#7C3AED' },
  { value: '9', label: 'Novel Features', sub: 'Research additions', color: '#D97706' },
]

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
}
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } }
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="card px-4 py-3">
        <p className="text-sm font-semibold text-slate-700">{payload[0].name}</p>
        <p className="text-lg font-bold" style={{ color: payload[0].payload.color }}>
          {payload[0].value.toLocaleString()}
        </p>
        <p className="text-xs text-slate-400">headlines</p>
      </div>
    )
  }
  return null
}

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="hero-bg min-h-screen">
      {/* Hero */}
      <div className="px-8 pt-14 pb-10 max-w-5xl mx-auto">


        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl font-black text-slate-900 leading-tight mb-4"
        >
          Sarcasm Detection
          <br />
          <span className="gradient-text">Intelligence System</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg text-slate-500 max-w-2xl leading-relaxed mb-8"
        >
          A research-grade NLP system that detects sarcasm in news headlines using
          five machine learning models — from classical TF-IDF to DistilBERT transformers —
          with explainable AI and novel analysis features.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
          className="flex items-center gap-4 flex-wrap"
        >
          <button className="btn-primary flex items-center gap-2" onClick={() => navigate('/predict')}>
            <Zap size={16} /> Try Live Prediction <ArrowRight size={16} />
          </button>
          <button className="btn-secondary flex items-center gap-2" onClick={() => navigate('/models')}>
            <BarChart2 size={16} /> View Model Comparison
          </button>
        </motion.div>
      </div>

      {/* Stats Strip */}
      <motion.div
        variants={containerVariants} initial="hidden" animate="show"
        className="px-8 pb-10 max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {FACT_CARDS.map((f, i) => (
          <motion.div key={i} variants={itemVariants} className="stat-card p-5 rounded-2xl">
            <p className="text-3xl font-black" style={{ color: f.color }}>{f.value}</p>
            <p className="text-sm font-semibold text-slate-700 mt-1">{f.label}</p>
            <p className="text-xs text-slate-400">{f.sub}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* What is sarcasm detection */}
      <div className="px-8 pb-10 max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
            className="card p-7"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-3">What is Sarcasm Detection?</h2>
            <p className="text-slate-500 text-sm leading-relaxed mb-4">
              Sarcasm is a form of verbal irony where the intended meaning is the opposite of the literal words.
              It's one of the hardest NLP challenges because it requires understanding context, tone, and world knowledge.
            </p>
            <div className="rounded-xl p-4 bg-amber-50 border border-amber-100">
              <p className="text-xs font-semibold text-amber-700 mb-1">Example Headline</p>
              <p className="text-sm text-amber-900 italic font-medium">
                "Area Man Somehow Manages to Make Coffee Wrong Every Single Morning"
              </p>
              <p className="text-xs text-amber-600 mt-1">← This is sarcasm. "Somehow" + mundane failure = irony.</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}
            className="card p-7"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-3">Why Does It Matter?</h2>
            <ul className="space-y-2.5">
              {[
                'Sentiment analysis breaks down when sarcasm inverts meaning',
                'Social media monitoring misclassifies satirical content',
                'Customer feedback analysis needs sarcasm-awareness',
                'Fake news & misinformation detection depends on tone',
                'AI chatbots must recognize irony to respond correctly',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-500">
                  <ChevronRight size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>

      {/* Dataset overview */}
      <div className="px-8 pb-10 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="card p-7"
        >
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Dataset Overview</h2>
              <p className="text-sm text-slate-400 mt-1">News Headlines for Sarcasm Detection — Rishabh Misra</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge-sarcastic px-3 py-1 rounded-full text-xs font-semibold">The Onion</span>
              <span className="badge-not-sarcastic px-3 py-1 rounded-full text-xs font-semibold">HuffPost</span>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                    paddingAngle={3} dataKey="value">
                    {PIE_DATA.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-6 mt-2">
                {PIE_DATA.map((d, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ background: d.color }}></span>
                    <span className="text-xs text-slate-500">{d.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Total Headlines', value: '26,709' },
                { label: 'Sarcastic', value: '13,634 (51.0%)' },
                { label: 'Not Sarcastic', value: '13,075 (49.0%)' },
                { label: 'Avg. Word Count', value: '8.7 words' },
                { label: 'Train Split', value: '21,367 (80%)' },
                { label: 'Test Split', value: '5,342 (20%)' },
              ].map((item, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-400">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-700 mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Pipeline Workflow */}
      <div className="px-8 pb-16 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
        >
          <h2 className="text-xl font-bold text-slate-800 mb-6">ML Pipeline Workflow</h2>
          <div className="relative">
            <div className="absolute top-8 left-8 right-8 h-px bg-gradient-to-r from-blue-200 via-teal-200 to-amber-200 hidden md:block"></div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {PIPELINE_STEPS.map((step, i) => {
                const Icon = step.icon
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + i * 0.08 }}
                    className="card p-5 text-center relative"
                  >
                    <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
                      style={{ background: `${step.color}18` }}>
                      <Icon size={18} style={{ color: step.color }} />
                    </div>
                    <p className="text-xs font-bold text-slate-300 mb-1">{step.step}</p>
                    <p className="text-sm font-semibold text-slate-700 leading-tight">{step.title}</p>
                    <p className="text-xs text-slate-400 mt-1">{step.desc}</p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Model performance preview */}
      <div className="px-8 pb-16 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="card p-7"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-slate-800">Model Leaderboard Preview</h2>
            <button className="btn-secondary text-xs px-4 py-2" onClick={() => navigate('/models')}>
              Full Comparison →
            </button>
          </div>
          <div className="space-y-3">
            {[...metricsData.models].sort((a, b) => b.f1 - a.f1).map((model, i) => (
              <div key={model.id} className="flex items-center gap-4">
                <span className="w-6 text-xs font-bold text-slate-300 text-right">#{i + 1}</span>
                <div className="flex items-center gap-2 w-36 flex-shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: model.color }}></span>
                  <span className="text-sm font-medium text-slate-600 truncate">{model.shortName}</span>
                </div>
                <div className="flex-1">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${model.f1 * 100}%` }}
                      transition={{ delay: 0.8 + i * 0.1, duration: 0.8 }}
                      className="h-full rounded-full"
                      style={{ background: model.color }}
                    />
                  </div>
                </div>
                <span className="text-sm font-bold text-slate-700 w-12 text-right">{(model.f1 * 100).toFixed(1)}%</span>
                <span className="text-xs text-slate-400 font-medium w-16">{model.type}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
