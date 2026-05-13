import React, { useState } from 'react'
import HRDashboard from './HRDashboard'
import HoLDashboard from './HoLDashboard'

export default function App() {
  const [page, setPage] = useState('hr')
  return (
    <div style={{ background: page === 'hr' ? '#080810' : '#06100e', minHeight: '100vh' }}>
      <nav style={{ display:'flex', background:'#0a0a14', borderBottom:'1px solid #1a1a2e', padding:'0 20px' }}>
        <button
          onClick={() => setPage('hr')}
          style={{ background:'transparent', border:'none', borderBottom: page==='hr' ? '2px solid #7c6fcd' : '2px solid transparent', padding:'14px 22px', color: page==='hr' ? '#e2e8f0' : '#444', fontSize:13, cursor:'pointer', fontFamily:"'DM Mono',monospace" }}
        >👥 HR Metrics</button>
        <button
          onClick={() => setPage('hol')}
          style={{ background:'transparent', border:'none', borderBottom: page==='hol' ? '2px solid #2a9d8f' : '2px solid transparent', padding:'14px 22px', color: page==='hol' ? '#e2e8f0' : '#444', fontSize:13, cursor:'pointer', fontFamily:"'DM Mono',monospace" }}
        >🎯 Leadgen Metrics</button>
      </nav>
      {page === 'hr' ? <HRDashboard /> : <HoLDashboard />}
    </div>
  )
}
