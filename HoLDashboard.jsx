import React, { useState, useEffect } from 'react'

const METRICS = [
  { id:'mql', label:'MQL на місяць', target:150, unit:'', hi:true, risk:50, warn:100, desc:'Кваліфікованих лідів' },
  { id:'mql_sql', label:'MQL→SQL', target:45, unit:'%', hi:true, risk:20, warn:30, desc:'% лідів що стали SQL' },
  { id:'cpl', label:'CPL', target:21, unit:'$', hi:false, risk:60, warn:40, desc:'Вартість одного ліда' },
  { id:'channels', label:'Активних каналів', target:5, unit:'', hi:true, risk:2, warn:3, desc:'К-сть каналів' },
  { id:'hyp', label:'Гіпотез протестовано', target:2, unit:'/міс', hi:true, risk:0, warn:1, desc:'Нові тести' },
  { id:'resp_time', label:'Перша відповідь', target:30, unit:' хв', hi:false, risk:120, warn:60, desc:'Середній час відповіді' },
  { id:'resp_rate', label:'Response Rate', target:15, unit:'%', hi:true, risk:3, warn:7, desc:'% відповідей на аутріч' },
  { id:'bids', label:'Бідів на день', target:20, unit:'', hi:true, risk:5, warn:10, desc:'Середня к-сть бідів' },
  { id:'lost', label:'Загублених чатів', target:0, unit:'', hi:false, risk:3, warn:1, desc:'Втрачені ліди' },
  { id:'returned', label:'Повернених лідів', target:5, unit:'/міс', hi:true, risk:0, warn:2, desc:'Реактивованих' },
  { id:'roi', label:'Marketing ROI', target:1500, unit:'%', hi:true, risk:300, warn:800, desc:'ROI маркетингу' },
]

const KEY = 'u1_hol_v4'

function getStatus(m, val) {
  if (val === null || val === undefined || val === '') return 'empty'
  if (m.target === null || m.hi === null) return 'info'
  const v = parseFloat(val)
  if (isNaN(v)) return 'info'
  if (m.hi) {
    if (v >= m.target) return 'good'
    if (m.risk !== undefined && v <= m.risk) return 'risk'
    if (m.warn !== undefined && v <= m.warn) return 'warn'
    return 'good'
  } else {
    if (v <= m.target) return 'good'
    if (m.risk !== undefined && v >= m.risk) return 'risk'
    if (m.warn !== undefined && v >= m.warn) return 'warn'
    return 'good'
  }
}

const ST = {
  good:  { bg:'#051a10', border:'#0f4a28', color:'#4ade80', label:'НОРМА' },
  warn:  { bg:'#1a1200', border:'#6a4000', color:'#fbbf24', label:'УВАГА' },
  risk:  { bg:'#1a0606', border:'#6a1212', color:'#f87171', label:'РИЗИК' },
  info:  { bg:'#0a0a18', border:'#1e1e3e', color:'#7dd3fc', label:'ІНФО' },
  empty: { bg:'#0d1a18', border:'#1a2e2a', color:'#1a6a60', label:'—' },
}

export default function HoLDashboard() {
  const [data, setData] = useState({ latest:{}, history:{}, subs:[] })
  const [form, setForm] = useState({})
  const [name, setName] = useState('')
  const [period, setPeriod] = useState('weekly')
  const [channel, setChannel] = useState('')
  const [issues, setIssues] = useState('')
  const [next, setNext] = useState('')
  const [tab, setTab] = useState('dash')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setData(JSON.parse(s)) } catch(e) {}
  }, [])

  const persist = (d) => { setData(d); try { localStorage.setItem(KEY, JSON.stringify(d)) } catch(e) {} }

  const submit = () => {
    if (!name.trim()) return alert('Вкажи своє ім\'я')
    if (!Object.values(form).some(v => v !== '')) return alert('Заповни хоча б одну метрику')
    const ts = new Date().toISOString()
    const nd = JSON.parse(JSON.stringify(data))
    Object.entries(form).forEach(([k,v]) => {
      if (v !== '') {
        nd.latest[k] = v
        if (!nd.history[k]) nd.history[k] = []
        nd.history[k].push({ value:v, date:ts })
        if (nd.history[k].length > 20) nd.history[k].shift()
      }
    })
    nd.subs = [{ name, form:{...form}, period, channel, issues, next, date:ts }, ...(nd.subs||[])].slice(0,100)
    persist(nd)
    setForm({}); setChannel(''); setIssues(''); setNext(''); setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const risks = METRICS.filter(m => getStatus(m, data.latest[m.id]) === 'risk')
  const warns = METRICS.filter(m => getStatus(m, data.latest[m.id]) === 'warn')

  return (
    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:13, background:'#06100e', minHeight:'100vh', color:'#e2e8f0', padding:24 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <div style={{ fontSize:10, letterSpacing:4, color:'#1a4a44', marginBottom:4 }}>U1CORE</div>
          <div style={{ fontSize:22, fontWeight:700, color:'#fff' }}>Head of Leadgen</div>
          <div style={{ fontSize:12, color:'#1a6a60', marginTop:4 }}>Подає: Юрій · Щоп'ятниці до 17:00</div>
        </div>
        <div style={{ background:'#0d1f1c', border:'1px solid #2a9d8f', borderRadius:8, padding:'6px 14px', fontSize:11, color:'#2a9d8f', letterSpacing:2, alignSelf:'flex-start' }}>LEADGEN METRICS</div>
      </div>

      {risks.length > 0 && (
        <div style={{ background:'#1a0606', border:'1px solid #6a1212', borderRadius:10, padding:'12px 16px', marginBottom:12 }}>
          <div style={{ fontSize:10, letterSpacing:3, color:'#f87171', marginBottom:8 }}>⚠ РИЗИК — ПОТРІБНА ДІЯ CEO / COO</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {risks.map(m => (
              <div key={m.id} style={{ background:'#250808', border:'1px solid #6a1212', borderRadius:6, padding:'4px 12px', fontSize:12, color:'#f87171' }}>
                {m.label}{data.latest[m.id] ? ` = ${data.latest[m.id]}${m.unit}` : ''}
              </div>
            ))}
          </div>
        </div>
      )}
      {warns.length > 0 && (
        <div style={{ background:'#1a1200', border:'1px solid #6a4000', borderRadius:10, padding:'12px 16px', marginBottom:12 }}>
          <div style={{ fontSize:10, letterSpacing:3, color:'#fbbf24', marginBottom:8 }}>! УВАГА</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {warns.map(m => (
              <div key={m.id} style={{ background:'#1a1200', border:'1px solid #6a4000', borderRadius:6, padding:'4px 12px', fontSize:12, color:'#fbbf24' }}>
                {m.label}{data.latest[m.id] ? ` = ${data.latest[m.id]}${m.unit}` : ''}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display:'flex', gap:8, marginBottom:24 }}>
        {[['dash','📊 Дашборд'],['submit','✏️ Внести'],['history','📋 Історія']].map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)}
            style={{ background: tab===t ? '#2a9d8f' : '#0d1a18', border:`1px solid ${tab===t ? '#2a9d8f' : '#1a2e2a'}`, borderRadius:8, padding:'8px 18px', color: tab===t ? '#fff' : '#4a7a74', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'dash' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:12 }}>
          {METRICS.map(m => {
            const val = data.latest[m.id]
            const st = getStatus(m, val)
            const s = ST[st]
            const hist = (data.history[m.id]||[]).map(h => parseFloat(h.value)).filter(Boolean)
            const maxV = Math.max(...hist, 1)
            return (
              <div key={m.id} style={{ background:s.bg, border:`1px solid ${s.border}`, borderRadius:10, padding:'14px 16px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontSize:11, color:'#1a6a60', letterSpacing:1, textTransform:'uppercase' }}>{m.label}</span>
                  <span style={{ fontSize:9, fontWeight:700, letterSpacing:2, color:s.color, background:s.border+'55', padding:'2px 6px', borderRadius:4 }}>{s.label}</span>
                </div>
                <div style={{ display:'flex', alignItems:'baseline', gap:6, margin:'4px 0' }}>
                  <span style={{ fontSize:26, fontWeight:700, color:s.color, fontFamily:'monospace' }}>{val ?? '—'}</span>
                  <span style={{ fontSize:12, color:'#1a4a44' }}>{m.unit}</span>
                </div>
                {m.target !== null && <div style={{ fontSize:11, color:'#1a4a44', marginTop:2 }}>Ціль: {m.target}{m.unit}{m.risk !== undefined ? ` · Ризик: ${m.risk}${m.unit}` : ''}</div>}
                <div style={{ fontSize:10, color:'#1a3a34', marginTop:4 }}>{m.desc}</div>
                {hist.length > 1 && (
                  <div style={{ display:'flex', gap:2, alignItems:'flex-end', height:24, marginTop:6 }}>
                    {hist.slice(-8).map((v,i) => {
                      const bs = ST[getStatus(m,v)]
                      return <div key={i} style={{ width:7, height:Math.max(3,Math.round((v/maxV)*24)), background:bs.color+'88', borderRadius:2 }} />
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {tab === 'submit' && (
        <div style={{ background:'#0a1814', border:'1px solid #1a3a34', borderRadius:12, padding:20 }}>
          <div style={{ fontSize:13, color:'#2a9d8f', letterSpacing:1, marginBottom:16 }}>ВНЕСТИ НОВІ МЕТРИКИ</div>
          <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
            <div style={{ flex:1, minWidth:200 }}>
              <label style={{ fontSize:11, color:'#4a7a74', display:'block', marginBottom:4 }}>Твоє ім'я *</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Head of Leadgen"
                style={{ width:'100%', background:'#0d1a18', border:'1px solid #1a3a34', borderRadius:6, padding:'8px 10px', color:'#e2e8f0', fontSize:13, fontFamily:'inherit', outline:'none' }} />
            </div>
            <div>
              <label style={{ fontSize:11, color:'#4a7a74', display:'block', marginBottom:4 }}>Тип звіту</label>
              <select value={period} onChange={e => setPeriod(e.target.value)}
                style={{ background:'#0d1a18', border:'1px solid #1a3a34', borderRadius:6, padding:'8px 10px', color:'#e2e8f0', fontSize:13, fontFamily:'inherit', outline:'none' }}>
                <option value="weekly">Тижневий</option>
                <option value="monthly">Місячний</option>
              </select>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:12, marginBottom:16 }}>
            {METRICS.map(m => (
              <div key={m.id}>
                <label style={{ fontSize:11, color:'#4a7a74', display:'block', marginBottom:4 }}>{m.label}{m.target !== null ? ` (ціль: ${m.target}${m.unit})` : ''}</label>
                <input type="number" value={form[m.id]||''} onChange={e => setForm(p => ({...p,[m.id]:e.target.value}))} placeholder="Значення"
                  style={{ width:'100%', background:'#0d1a18', border:'1px solid #1a3a34', borderRadius:6, padding:'8px 10px', color:'#e2e8f0', fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
              </div>
            ))}
          </div>
          {[['channel','Топ канал тижня','Behance / Upwork...'],['issues','Блокери / що не спрацювало','...'],['next','Що запускаємо наступного тижня','...']].map(([id,lbl,ph]) => (
            <div key={id} style={{ marginBottom:12 }}>
              <label style={{ fontSize:11, color:'#4a7a74', display:'block', marginBottom:4 }}>{lbl}</label>
              {id === 'channel'
                ? <input value={channel} onChange={e => setChannel(e.target.value)} placeholder={ph} style={{ maxWidth:300, width:'100%', background:'#0d1a18', border:'1px solid #1a3a34', borderRadius:6, padding:'8px 10px', color:'#e2e8f0', fontSize:13, fontFamily:'inherit', outline:'none' }} />
                : <textarea value={id==='issues'?issues:next} onChange={e => id==='issues'?setIssues(e.target.value):setNext(e.target.value)} placeholder={ph}
                    style={{ width:'100%', background:'#0d1a18', border:'1px solid #1a3a34', borderRadius:6, padding:'8px 10px', color:'#e2e8f0', fontSize:13, fontFamily:'inherit', outline:'none', height:70, resize:'vertical' }} />
              }
            </div>
          ))}
          <button onClick={submit}
            style={{ background: saved ? '#051a10' : '#2a9d8f', border:`1px solid ${saved ? '#0f4a28' : '#2a9d8f'}`, borderRadius:8, padding:'10px 24px', color: saved ? '#4ade80' : '#fff', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
            {saved ? '✓ Збережено' : 'Зберегти метрики'}
          </button>
        </div>
      )}

      {tab === 'history' && (
        <div>
          {!(data.subs||[]).length
            ? <div style={{ color:'#1a4a44', padding:40, textAlign:'center' }}>Ще немає подань</div>
            : (data.subs||[]).map((s,i) => (
              <div key={i} style={{ background:'#0a1814', border:'1px solid #1a3a34', borderRadius:8, padding:'12px 16px', marginBottom:8 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                  <span style={{ color:'#2a9d8f', fontWeight:600 }}>{s.name} <span style={{ color:'#1a6a60', fontSize:11 }}>({s.period==='weekly'?'тижневий':'місячний'})</span></span>
                  <span style={{ color:'#1a4a44', fontSize:11 }}>{new Date(s.date).toLocaleString('uk-UA')}</span>
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {Object.entries(s.form).filter(([k,v]) => v).map(([k,v]) => {
                    const m = METRICS.find(x => x.id===k); if (!m) return null
                    const st = ST[getStatus(m,v)]
                    return <div key={k} style={{ background:st.bg, border:`1px solid ${st.border}`, borderRadius:6, padding:'3px 10px', fontSize:11, color:st.color }}>{m.label}: {v}{m.unit}</div>
                  })}
                </div>
                {s.channel && <div style={{ fontSize:11, color:'#2a9d8f', marginTop:6 }}>Топ канал: {s.channel}</div>}
                {s.issues && <div style={{ fontSize:11, color:'#555', marginTop:4 }}>Блокери: {s.issues}</div>}
                {s.next && <div style={{ fontSize:11, color:'#1a6a60', marginTop:4 }}>Далі: {s.next}</div>}
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
