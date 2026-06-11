import { StrictMode, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, Clapperboard, Headphones, Plus, Star, Trash2, Tv } from 'lucide-react'
import './styles.css'

const STORAGE_KEY = 'media-tracker-items-v1'

const mediaTypes = {
  book: {
    label: '书籍',
    unit: '页',
    gradient: 'from-emerald-400 to-teal-500',
    icon: BookOpen,
  },
  movie: {
    label: '电影',
    unit: '部',
    gradient: 'from-rose-400 to-orange-500',
    icon: Clapperboard,
  },
  show: {
    label: '电视剧',
    unit: '集',
    gradient: 'from-sky-400 to-indigo-500',
    icon: Tv,
  },
  music: {
    label: '音乐',
    unit: '首',
    gradient: 'from-violet-400 to-fuchsia-500',
    icon: Headphones,
  },
}

const initialForm = {
  title: '',
  type: 'book',
  progress: 1,
  rating: 4,
  date: new Date().toISOString().slice(0, 10),
  note: '',
}

function loadItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function getWeekStart(date) {
  const target = new Date(date)
  target.setHours(0, 0, 0, 0)
  const day = target.getDay() || 7
  target.setDate(target.getDate() - day + 1)
  return target
}

function isThisWeek(date) {
  const start = getWeekStart(new Date())
  const end = new Date(start)
  end.setDate(start.getDate() + 7)
  const current = new Date(date)
  return current >= start && current < end
}

function formatDate(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date(date))
}

function App() {
  const [items, setItems] = useState(loadItems)
  const [form, setForm] = useState(initialForm)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const weeklyItems = useMemo(() => items.filter((item) => isThisWeek(item.date)), [items])

  const stats = useMemo(() => {
    const base = Object.fromEntries(
      Object.keys(mediaTypes).map((type) => [type, { count: 0, progress: 0 }]),
    )

    weeklyItems.forEach((item) => {
      base[item.type].count += 1
      base[item.type].progress += Number(item.progress)
    })

    return base
  }, [weeklyItems])

  const filteredItems = useMemo(() => {
    const selected = filter === 'all' ? items : items.filter((item) => item.type === filter)
    return [...selected].sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [filter, items])

  const totalProgress = weeklyItems.reduce((sum, item) => sum + Number(item.progress), 0)
  const averageRating = weeklyItems.length
    ? (weeklyItems.reduce((sum, item) => sum + Number(item.rating), 0) / weeklyItems.length).toFixed(1)
    : '0.0'

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!form.title.trim()) return

    const item = {
      ...form,
      id: crypto.randomUUID(),
      title: form.title.trim(),
      progress: Math.max(1, Number(form.progress)),
      rating: Number(form.rating),
      createdAt: new Date().toISOString(),
    }

    setItems((current) => [item, ...current])
    setForm({ ...initialForm, date: new Date().toISOString().slice(0, 10) })
  }

  function removeItem(id) {
    setItems((current) => current.filter((item) => item.id !== id))
  }

  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="absolute inset-0 -z-0 bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.22),_transparent_35%),radial-gradient(circle_at_80%_0%,_rgba(168,85,247,0.18),_transparent_30%)]" />
      <section className="relative mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
        <header className="mb-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="mb-3 inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-teal-100 shadow-lg shadow-teal-900/20 backdrop-blur">
              浏览器本地保存 · 每周统计
            </p>
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
              你的私人媒体追踪仪表盘
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">
              添加书籍、电影、电视剧和音乐记录，查看本周完成量、评分趋势和最近的媒体消费足迹。
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/10 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <p className="text-sm text-slate-300">本周概览</p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <Metric label="条记录" value={weeklyItems.length} />
              <Metric label="总进度" value={totalProgress} />
              <Metric label="均分" value={averageRating} />
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
          <form onSubmit={handleSubmit} className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-2xl bg-teal-400 p-3 text-slate-950">
                <Plus size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">添加媒体</h2>
                <p className="text-sm text-slate-300">记录今天看过、听过或读过的内容。</p>
              </div>
            </div>

            <label className="field-label" htmlFor="title">标题</label>
            <input
              id="title"
              className="field-input"
              placeholder="例如：三体、沙丘、Severance..."
              value={form.title}
              onChange={(event) => updateForm('title', event.target.value)}
            />

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <label className="field-label" htmlFor="type">类型</label>
                <select
                  id="type"
                  className="field-input"
                  value={form.type}
                  onChange={(event) => updateForm('type', event.target.value)}
                >
                  {Object.entries(mediaTypes).map(([key, type]) => (
                    <option key={key} value={key}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="date">日期</label>
                <input
                  id="date"
                  className="field-input"
                  type="date"
                  value={form.date}
                  onChange={(event) => updateForm('date', event.target.value)}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <label className="field-label" htmlFor="progress">进度 / 数量</label>
                <input
                  id="progress"
                  className="field-input"
                  min="1"
                  type="number"
                  value={form.progress}
                  onChange={(event) => updateForm('progress', event.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="rating">评分</label>
                <select
                  id="rating"
                  className="field-input"
                  value={form.rating}
                  onChange={(event) => updateForm('rating', event.target.value)}
                >
                  {[5, 4, 3, 2, 1].map((score) => (
                    <option key={score} value={score}>{score} 星</option>
                  ))}
                </select>
              </div>
            </div>

            <label className="field-label mt-4" htmlFor="note">备注</label>
            <textarea
              id="note"
              className="field-input min-h-28 resize-none"
              placeholder="写下感想、章节、集数或播放列表..."
              value={form.note}
              onChange={(event) => updateForm('note', event.target.value)}
            />

            <button className="mt-5 w-full rounded-2xl bg-teal-400 px-5 py-4 text-base font-bold text-slate-950 shadow-lg shadow-teal-500/30 transition hover:-translate-y-0.5 hover:bg-teal-300" type="submit">
              保存到本地
            </button>
          </form>

          <div className="space-y-6">
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Object.entries(mediaTypes).map(([key, type]) => (
                <StatCard key={key} type={type} stats={stats[key]} />
              ))}
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold">媒体记录</h2>
                  <p className="text-sm text-slate-300">所有数据会自动同步到浏览器 localStorage。</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <FilterButton active={filter === 'all'} onClick={() => setFilter('all')}>全部</FilterButton>
                  {Object.entries(mediaTypes).map(([key, type]) => (
                    <FilterButton key={key} active={filter === key} onClick={() => setFilter(key)}>
                      {type.label}
                    </FilterButton>
                  ))}
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/20 p-10 text-center text-slate-300">
                  还没有记录。添加第一条媒体，让仪表盘动起来。
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredItems.map((item) => (
                    <MediaItem key={item.id} item={item} onRemove={removeItem} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  )
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-950/50 p-4">
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="mt-1 text-xs text-slate-400">{label}</div>
    </div>
  )
}

function StatCard({ type, stats }) {
  const Icon = type.icon
  return (
    <article className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/10">
      <div className={`mb-4 inline-flex rounded-2xl bg-gradient-to-br ${type.gradient} p-3 text-white`}>
        <Icon size={24} />
      </div>
      <h3 className="text-lg font-bold text-white">{type.label}</h3>
      <p className="mt-3 text-3xl font-black">{stats.progress}</p>
      <p className="text-sm text-slate-400">本周 {stats.count} 条 · {type.unit}</p>
    </article>
  )
}

function FilterButton({ active, children, onClick }) {
  return (
    <button
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? 'bg-white text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
      }`}
      type="button"
      onClick={onClick}
    >
      {children}
    </button>
  )
}

function MediaItem({ item, onRemove }) {
  const type = mediaTypes[item.type]
  const Icon = type.icon

  return (
    <article className="group flex gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4 transition hover:bg-slate-900/80">
      <div className={`h-fit rounded-2xl bg-gradient-to-br ${type.gradient} p-3 text-white`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-lg font-bold text-white">{item.title}</h3>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">{type.label}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-300">
          <span>{formatDate(item.date)}</span>
          <span>{item.progress} {type.unit}</span>
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Star size={15} fill="currentColor" /> {item.rating}
          </span>
        </div>
        {item.note && <p className="mt-3 text-sm leading-6 text-slate-300">{item.note}</p>}
      </div>
      <button
        aria-label={`删除 ${item.title}`}
        className="h-fit rounded-xl p-2 text-slate-400 opacity-100 transition hover:bg-rose-500/20 hover:text-rose-200 sm:opacity-0 sm:group-hover:opacity-100"
        type="button"
        onClick={() => onRemove(item.id)}
      >
        <Trash2 size={18} />
      </button>
    </article>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
