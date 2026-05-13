import React, { useState, useEffect } from 'react'

const METRICS = [
  { id:'enps', label:'eNPS', target:4.5, unit:'/5', hi:true, risk:3.5, warn:4.0, desc:'Employee Net Promoter Score' },
  { id:'ttf', label:'Time to Fill', target:14, unit:' днів', hi:false, risk:21, warn:17, desc:'Середній час закриття вакансії' },
  { id:'turnover', label:'Turnover Rate', target:0, unit:'%', hi:false, risk:15, warn:10, desc:'Незаплановані звільнення' },
  { id:'util', label:'Utilization Rate', target:85, unit:'%', hi:true, risk:50, warn:65, desc:'% комерційного часу' },
  { id:'exits', label:'Незаплан. звільнення', target:0, unit:'', hi:false, risk:2, warn:1, desc:'К-сть за місяць' },
  { id:'overhead', label:'Overhead/Employee', target:350, unit:'$', hi:false, risk:500, warn:420, desc:'Витрати на людину' },
  { id:'rev_emp', label:'Revenue/Employee', target:2000, unit:'$', hi:true, risk:1000, warn:1400, desc:'Виручка на людину' },
  { id:'headcount', label:'Headcount', target:null, unit:' осіб', hi:null, desc:'Загальна к-сть людей' },
  { id:'vacancies', label:'Відкриті вакансії', target:null, unit:'', hi:null, desc:'К-сть зараз' },
  { id:'pip', label:'Активні PIP', target:0, unit:'', hi:false, risk:2, warn:1, desc:'Люди на плані покращення' },
]

const KEY = 'u1_hr_v4'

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
  good:  { bg:'#0a1f12', border:'#16532e', color:'#4ade80', label:'НОРМА' },
  warn:  { bg:'#1f1600', border:'#7a4f00', color:'#fbbf24', label:'УВАГА' },
  risk:  { bg:'#1f0808', border:'#7a1a1a', color:'#f87171', label:'РИЗИК' },
  info:  { bg:'#0f0f1f', border:'#2a2a4a', color:'#94a3b8', label:'ІНФО' },
  empty: { bg:'#111',    border:'#222',    color:'#374151', label:'—' },
}

export default function HRDashboard() {
  const [data, setData] = useState({ latest:{}, history:{}, subs:[] })
  const [form, setForm] = useState({})
  const [name, setName] = useState('')
  const [comment, setComment] = useState('')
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
    nd.subs = [{ name, form:{...form}, comment, date:ts }, ...(nd.subs||[])].slice(0,100)
    persist(nd)
    setForm({}); setComment(''); setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const risks = METRICS.filter(m => getStatus(m, data.latest[m.id]) === 'risk')
  const warns = METRICS.filter(m => getStatus(m, data.latest[m.id]) === 'warn')

  const base = { fontFamily:"'DM Mono',monospace", fontSize:13 }

  return (
    <div style={{ ...base, background:'#080810', minHeight:'100vh', color:'#e2e8f0', padding:24 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <div style={{ fontSize:10, letterSpacing:4, color:'#333', marginBottom:4 }}>U1CORE</div>
          <div style={{ fontSize:22, fontWeight:700, color:'#fff' }}>HR People Partner</div>
          <div style={{ fontSize:12, color:'#555', marginTop:4 }}>Подає: HR · До 5 числа кожного місяця</div>
        </div>
        <div style={{ background:'#1a1a2e', border:'1px solid #7c6fcd', borderRadius:8, padding:'6px 14px', fontSize:11, color:'#7c6fcd', letterSpacing:2, alignSelf:'flex-start' }}>HR METRICS</div>
      </div>

      {risks.length > 0 && (
        <div style={{ background:'#1f0808', border:'1px solid #7a1a1a', borderRadius:10, padding:'12px 16px', marginBottom:12 }}>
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
        <div style={{ background:'#1f1600', border:'1px solid #7a4f00', borderRadius:10, padding:'12px 16px', marginBottom:12 }}>
          <div style={{ fontSize:10, letterSpacing:3, color:'#fbbf24', marginBottom:8 }}>! УВАГА</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {warns.map(m => (
              <div key={m.id} style={{ background:'#1f1600', border:'1px solid #6a4000', borderRadius:6, padding:'4px 12px', fontSize:12, color:'#fbbf24' }}>
                {m.label}{data.latest[m.id] ? ` = ${data.latest[m.id]}${m.unit}` : ''}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display:'flex', gap:8, marginBottom:24 }}>
        {[['dash','📊 Дашборд'],['submit','✏️ Внести'],['history','📋 Історія']].map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)}
            style={{ background: tab===t ? '#7c6fcd' : '#111', border:`1px solid ${tab===t ? '#7c6fcd' : '#222'}`, borderRadius:8, padding:'8px 18px', color: tab===t ? '#fff' : '#666', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>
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
                  <span style={{ fontSize:11, color:'#666', letterSpacing:1, textTransform:'uppercase' }}>{m.label}</span>
                  <span style={{ fontSize:9, fontWeight:700, letterSpacing:2, color:s.color, background:s.border+'55', padding:'2px 6px', borderRadius:4 }}>{s.label}</span>
                </div>
                <div style={{ display:'flex', alignItems:'baseline', gap:6, margin:'4px 0' }}>
                  <span style={{ fontSize:26, fontWeight:700, color:s.color, fontFamily:'monospace' }}>{val ?? '—'}</span>
                  <span style={{ fontSize:12, color:'#444' }}>{m.unit}</span>
                </div>
                {m.target !== null && <div style={{ fontSize:11, color:'#444', marginTop:2 }}>Ціль: {m.target}{m.unit}{m.risk !== undefined ? ` · Ризик: ${m.risk}${m.unit}` : ''}</div>}
                <div style={{ fontSize:10, color:'#333', marginTop:4 }}>{m.desc}</div>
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
        <div style={{ background:'#0f0f18', border:'1px solid #1a1a2e', borderRadius:12, padding:20 }}>
          <div style={{ fontSize:13, color:'#666', letterSpacing:1, marginBottom:16 }}>ВНЕСТИ НОВІ МЕТРИКИ</div>
          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:11, color:'#555', display:'block', marginBottom:4 }}>Твоє ім'я *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="HR People Partner"
              style={{ maxWidth:300, width:'100%', background:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:6, padding:'8px 10px', color:'#e2e8f0', fontSize:13, fontFamily:'inherit', outline:'none' }} />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:12, marginBottom:16 }}>
            {METRICS.map(m => (
              <div key={m.id}>
                <label style={{ fontSize:11, color:'#555', display:'block', marginBottom:4 }}>{m.label}{m.target !== null ? ` (ціль: ${m.target}${m.unit})` : ''}</label>
                <input type="number" value={form[m.id]||''} onChange={e => setForm(p => ({...p,[m.id]:e.target.value}))} placeholder="Значення"
                  style={{ width:'100%', background:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:6, padding:'8px 10px', color:'#e2e8f0', fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
              </div>
            ))}
          </div>
          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:11, color:'#555', display:'block', marginBottom:4 }}>Коментарі і ризики</label>
            <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Що викликає занепокоєння..."
              style={{ width:'100%', background:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:6, padding:'8px 10px', color:'#e2e8f0', fontSize:13, fontFamily:'inherit', outline:'none', height:80, resize:'vertical' }} />
          </div>
          <button onClick={submit}
            style={{ background: saved ? '#0a1f12' : '#7c6fcd', border:`1px solid ${saved ? '#16532e' : '#7c6fcd'}`, borderRadius:8, padding:'10px 24px', color: saved ? '#4ade80' : '#fff', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
            {saved ? '✓ Збережено' : 'Зберегти метрики'}
          </button>
        </div>
      )}

      {tab === 'history' && (
        <div>
          {!(data.subs||[]).length
            ? <div style={{ color:'#333', padding:40, textAlign:'center' }}>Ще немає подань</div>
            : (data.subs||[]).map((s,i) => (
              <div key={i} style={{ background:'#111', border:'1px solid #1a1a1a', borderRadius:8, padding:'12px 16px', marginBottom:8 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                  <span style={{ color:'#7c6fcd', fontWeight:600 }}>{s.name}</span>
                  <span style={{ color:'#444', fontSize:11 }}>{new Date(s.date).toLocaleString('uk-UA')}</span>
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {Object.entries(s.form).filter(([k,v]) => v).map(([k,v]) => {
                    const m = METRICS.find(x => x.id===k); if (!m) return null
                    const st = ST[getStatus(m,v)]
                    return <div key={k} style={{ background:st.bg, border:`1px solid ${st.border}`, borderRadius:6, padding:'3px 10px', fontSize:11, color:st.color }}>{m.label}: {v}{m.unit}</div>
                  })}
                </div>
                {s.comment && <div style={{ fontSize:11, color:'#555', marginTop:6, fontStyle:'italic' }}>"{s.comment}"</div>}
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
