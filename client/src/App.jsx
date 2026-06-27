import { useEffect, useState, useCallback } from 'react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts'
import useBIS from './store/bisStore.js'

// ─── THEME ───────────────────────────────────────────────────────────────────
const C = {
  bg:'#080C14', surface:'#0D1421', card:'#111827', border:'#1E293B',
  accent:'#00D4FF', green:'#00FF88', amber:'#FFB800', red:'#FF3366',
  purple:'#7C3AED', muted:'#64748B', text:'#E2E8F0', sub:'#94A3B8'
}
const mono = { fontFamily:"'JetBrains Mono',Consolas,monospace" }
const card = { background:C.card, border:`1px solid ${C.border}`, borderRadius:12 }
const sigCol = s => s==='green'?C.green:s==='amber'?C.amber:C.red

// ─── Kelly calculation (client-side preview) ──────────────────────────────────
function kellyStake(bankroll, kellyFraction, maxExposure, confidence, odds, sport) {
  const prob = Math.min(0.95, confidence / 100)
  const b = parseFloat(odds) - 1
  if (b <= 0) return 0
  const q = 1 - prob
  const k = Math.max(0, (b * prob - q) / b)
  const laf = sport === 'darts' ? 0.75 : 1.0
  const pct = Math.min(k * kellyFraction * laf, maxExposure)
  return Math.max(1, Math.round(pct * bankroll * 100) / 100)
}

// ─── UI ATOMS ─────────────────────────────────────────────────────────────────
function Badge({ label, color = C.accent, small }) {
  return (
    <span style={{ background:color+'18', color, border:`1px solid ${color}40`,
      borderRadius:6, padding:small?'2px 7px':'3px 10px',
      fontSize:small?10:11, fontWeight:600, ...mono, whiteSpace:'nowrap' }}>
      {label}
    </span>
  )
}

function Stat({ label, value, color = C.text, sub }) {
  return (
    <div style={{ ...card, padding:'14px 16px' }}>
      <div style={{ fontSize:10, color:C.muted, ...mono, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:4 }}>{label}</div>
      <div style={{ fontSize:22, fontWeight:800, color, ...mono }}>{value}</div>
      {sub && <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>{sub}</div>}
    </div>
  )
}

function Input({ label, value, onChange, placeholder, type='text', small }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
      {label && <label style={{ fontSize:10, color:C.muted, ...mono, textTransform:'uppercase', letterSpacing:'0.06em' }}>{label}</label>}
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} type={type}
        style={{ background:'#0A0F1A', border:`1px solid ${C.border}`, borderRadius:8,
          color:C.text, padding:small?'6px 10px':'8px 12px', fontSize:small?12:13,
          width:'100%', outline:'none', ...mono, boxSizing:'border-box' }} />
    </div>
  )
}

function Btn({ label, onClick, color = C.accent, disabled, small }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: disabled ? '#1a1a2e' : color+'20',
      border: `1px solid ${disabled ? C.border : color+'60'}`,
      color: disabled ? C.muted : color,
      borderRadius:8, padding:small?'6px 14px':'9px 22px',
      fontSize:small?11:12, fontWeight:700, cursor:disabled?'not-allowed':'pointer', ...mono
    }}>{label}</button>
  )
}

// ─── MATCH ENTRY FORM ────────────────────────────────────────────────────────
function MatchEntry() {
  const { addMatch, setView } = useBIS()
  const [sport, setSport] = useState('football')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const blank = {
    home:'', away:'', league:'', match_date: new Date().toISOString().slice(0,16),
    odds1:'', oddsX:'', odds2:'',
    ou25:'', ou35:'', ou45:'', bttsY:'', bttsN:'',
    ht_ou15:'', ht_draw:'', ht_bttsN:'',
    oddsPa:'', oddsPb:'', handicap_pa:'', handicap_pb:'',
    oddsH:'', oddsA:'', total_line:'', total_over:'', total_under:'', spread_h:'', spread_a:''
  }
  const [f, setF] = useState(blank)
  const set = (k, v) => setF(p => ({ ...p, [k]: v }))

  const submit = async () => {
    if (!f.home.trim() || !f.away.trim()) { setMsg('⚠ Enter both team / player names'); return }
    setBusy(true)
    try {
      const data = await addMatch({ ...f, sport })
      const n = data.signalCount || 0
      setMsg(`✓ Match saved to SQLite — ${n} signal${n !== 1 ? 's' : ''} generated`)
      setF(blank)
      setTimeout(() => { setMsg(''); if (n > 0) setView('signals') }, 2000)
    } catch (err) {
      setMsg(`✗ ${err.message}`)
    }
    setBusy(false)
  }

  const OddsRow = ({ cols }) => (
    <div style={{ display:'grid', gridTemplateColumns:`repeat(${cols.length},1fr)`, gap:8, marginBottom:12 }}>
      {cols.map(([k,l,p]) => <Input key={k} label={l} value={f[k]} onChange={v=>set(k,v)} placeholder={p} type="number" small/>)}
    </div>
  )

  return (
    <div style={{ maxWidth:960 }}>
      <p style={{ fontSize:12, color:C.muted, marginBottom:14 }}>
        Enter match details and odds — BIS analyses against blueprint rules (H008 CMSM, H007, H006, H003, H001, H101, H201) and saves signals to SQLite.
      </p>

      <div style={{ ...card, padding:20 }}>
        {/* Sport */}
        <div style={{ fontSize:10, color:C.muted, ...mono, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:10 }}>SPORT</div>
        <div style={{ display:'flex', gap:8, marginBottom:20 }}>
          {[['football','⚽ Football'],['darts','🎯 Darts'],['basketball','🏀 Basketball']].map(([v,l]) => (
            <button key={v} onClick={() => setSport(v)} style={{
              background:sport===v?C.accent+'20':'transparent',
              border:`1px solid ${sport===v?C.accent+'60':C.border}`,
              color:sport===v?C.accent:C.muted, borderRadius:8, padding:'6px 18px',
              fontSize:12, cursor:'pointer', ...mono
            }}>{l}</button>
          ))}
        </div>

        {/* Common */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:8, marginBottom:16 }}>
          <Input label={sport==='darts'?'Player A':'Home team'} value={f.home} onChange={v=>set('home',v)} placeholder={sport==='darts'?'MVG':'Arsenal'}/>
          <Input label={sport==='darts'?'Player B':'Away team'} value={f.away} onChange={v=>set('away',v)} placeholder={sport==='darts'?'Peter Wright':'Chelsea'}/>
          <Input label="League / Circuit" value={f.league} onChange={v=>set('league',v)} placeholder="Premier League"/>
          <Input label="Date & time" value={f.match_date} onChange={v=>set('match_date',v)} type="datetime-local"/>
        </div>

        {sport==='football' && <>
          <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:14, marginBottom:10 }}>
            <div style={{ fontSize:10, color:C.accent, ...mono, marginBottom:8 }}>1X2 MATCH ODDS</div>
            <OddsRow cols={[['odds1','Home Win (1)','2.10'],['oddsX','Draw (X)','3.40'],['odds2','Away Win (2)','3.50']]}/>
            <div style={{ fontSize:10, color:C.accent, ...mono, marginBottom:8 }}>GOAL MARKETS — triggers H007, H003, H006</div>
            <OddsRow cols={[['ou25','O/U 2.5 (Under)','1.85'],['ou35','O/U 3.5 (Under)','1.25'],['ou45','O/U 4.5 (Under)','1.08'],['bttsY','BTTS Yes','1.90'],['bttsN','BTTS No','1.85']]}/>
            <div style={{ fontSize:10, color:C.purple, ...mono, marginBottom:8 }}>HALF-TIME MARKETS — triggers H008 Controlled Match State</div>
            <OddsRow cols={[['ht_ou15','HT Under 1.5','1.75'],['ht_draw','HT Draw','1.70'],['ht_bttsN','HT BTTS No','1.55']]}/>
          </div>
        </>}

        {sport==='darts' && <>
          <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:14 }}>
            <div style={{ fontSize:10, color:C.accent, ...mono, marginBottom:8 }}>MATCH ODDS — triggers H101 Tier Gap</div>
            <OddsRow cols={[['oddsPa','Player A odds','1.75'],['oddsPb','Player B odds','2.10'],['handicap_pa','Handicap A (optional)','-1.5 @ 2.05'],['handicap_pb','Handicap B (optional)','+1.5 @ 1.80']]}/>
          </div>
        </>}

        {sport==='basketball' && <>
          <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:14 }}>
            <div style={{ fontSize:10, color:C.accent, ...mono, marginBottom:8 }}>MONEYLINE & TOTALS — triggers H201, H202</div>
            <OddsRow cols={[['oddsH','Home ML','1.85'],['oddsA','Away ML','1.95'],['total_line','Total line','215.5']]}/>
            <OddsRow cols={[['total_over','Over odds','1.90'],['total_under','Under odds','1.90'],['spread_h','Spread home','-4.5 @ 1.90'],['spread_a','Spread away','+4.5 @ 1.90']]}/>
          </div>
        </>}

        <div style={{ display:'flex', alignItems:'center', gap:12, marginTop:16 }}>
          <Btn label={busy ? 'SAVING...' : 'ANALYSE + SAVE TO SQLITE'} onClick={submit} disabled={busy}/>
          {msg && <span style={{ fontSize:12, color:msg.startsWith('✓')?C.green:C.red, ...mono }}>{msg}</span>}
        </div>
      </div>
    </div>
  )
}

// ─── SIGNAL CARD ─────────────────────────────────────────────────────────────
function SignalCard({ match, signal }) {
  const { bankroll, staking, bets, placeBet } = useBIS()
  const [open, setOpen] = useState(false)
  const [mkt, setMkt] = useState((signal.markets||[]).filter(Boolean)[0] || '')
  const [custOdds, setCustOdds] = useState('')
  const [msg, setMsg] = useState('')
  const col = sigCol(signal.color)
  const odds = parseFloat(custOdds) || parseFloat(signal.meo) || 1.90
  const stake = kellyStake(bankroll.current, staking.kellyFraction, staking.maxExposure, signal.confidence, odds, match.sport)
  const meoValid = odds >= parseFloat(signal.meo)
  const openBet = bets.find(b => b.event_id===match.id && b.signal_id===signal.id && b.market===mkt && !b.result)
  const settledBet = bets.find(b => b.event_id===match.id && b.signal_id===signal.id && b.market===mkt && b.result)

  const doBet = async () => {
    if (!meoValid && !custOdds) return
    try {
      await placeBet({
        event_id: match.id, signal_id: signal.id, market: mkt,
        odds, stake, sport: match.sport, league: match.league,
        match_name: `${match.home} vs ${match.away}`,
        signal_name: signal.name, confidence: signal.confidence, mei: signal.mei,
      })
      setMsg(`✓ Bet saved — $${stake.toFixed(2)} on ${mkt}`)
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(`✗ ${err.message}`)
    }
  }

  return (
    <div style={{ ...card, borderLeft:`3px solid ${col}`, marginBottom:8, overflow:'hidden' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 14px', cursor:'pointer' }} onClick={() => setOpen(o => !o)}>
        <div style={{ width:8, height:8, borderRadius:'50%', background:col, flexShrink:0, animation:signal.color==='green'?'pulse 2s infinite':'none' }}/>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:2 }}>
            <span style={{ fontSize:10, fontWeight:700, color:col, ...mono }}>{signal.hypothesis_id||signal.id}</span>
            <span style={{ fontSize:12, fontWeight:700, color:C.text }}>{signal.name}</span>
            <Badge label={`${signal.confidence}% CONF`} color={col} small/>
            {openBet && <Badge label="BET OPEN" color={C.amber} small/>}
            {settledBet && <Badge label={settledBet.result.toUpperCase()} color={settledBet.result==='win'?C.green:settledBet.result==='loss'?C.red:C.amber} small/>}
          </div>
          <div style={{ fontSize:11, color:C.muted }}>
            {match.home} vs {match.away} · {match.league} · {new Date(match.match_date).toLocaleDateString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}
          </div>
        </div>
        <div style={{ textAlign:'right', flexShrink:0, marginRight:8 }}>
          <div style={{ fontSize:11, color:meoValid?C.green:C.red, ...mono }}>MEO {signal.meo} {meoValid?'✓':'✗'}</div>
          <div style={{ fontSize:10, color:C.muted }}>MEI {signal.mei}</div>
        </div>
        <span style={{ color:C.muted, fontSize:14 }}>{open?'▲':'▼'}</span>
      </div>

      {/* Expanded */}
      {open && (
        <div style={{ borderTop:`1px solid ${C.border}`, padding:'14px 14px' }}>
          <div style={{ fontSize:12, color:C.sub, fontStyle:'italic', borderLeft:`2px solid ${col}`, paddingLeft:10, marginBottom:12 }}>
            {signal.narrative}
          </div>

          {/* Indexes */}
          <div style={{ display:'flex', gap:16, flexWrap:'wrap', marginBottom:12 }}>
            {signal.gci>0 && <div><span style={{ fontSize:10, color:C.muted, ...mono }}>GCI </span><span style={{ fontSize:14, fontWeight:700, color:col, ...mono }}>{signal.gci}</span></div>}
            {signal.tci>0 && <div><span style={{ fontSize:10, color:C.muted, ...mono }}>TCI </span><span style={{ fontSize:14, fontWeight:700, color:col, ...mono }}>{signal.tci}</span></div>}
            {signal.ppi>0 && <div><span style={{ fontSize:10, color:C.muted, ...mono }}>PPI </span><span style={{ fontSize:14, fontWeight:700, color:C.accent, ...mono }}>{signal.ppi}</span></div>}
            {signal.ppd>0 && <div><span style={{ fontSize:10, color:C.muted, ...mono }}>PPD </span><span style={{ fontSize:14, fontWeight:700, color:C.purple, ...mono }}>{signal.ppd}</span></div>}
            <div><span style={{ fontSize:10, color:C.muted, ...mono }}>MEI </span><span style={{ fontSize:14, fontWeight:700, ...mono, color:signal.mei<40?C.green:signal.mei<60?C.amber:C.red }}>{signal.mei}</span></div>
            <div><span style={{ fontSize:10, color:C.muted, ...mono }}>MEO </span><span style={{ fontSize:14, fontWeight:700, color:C.amber, ...mono }}>{signal.meo}</span></div>
          </div>

          {signal.dsf && <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:10 }}><span style={{ fontSize:10, color:C.muted, ...mono }}>DSF</span><Badge label={signal.dsf} color={C.accent} small/></div>}
          {signal.coc?.length > 0 && <div style={{ display:'flex', gap:6, alignItems:'center', marginBottom:12 }}><span style={{ fontSize:10, color:C.muted, ...mono }}>COC</span>{signal.coc.map(s=><Badge key={s} label={s} color={C.purple} small/>)}</div>}

          {/* Market selector */}
          <div style={{ fontSize:10, color:C.muted, ...mono, marginBottom:8 }}>SELECT MARKET TO BET</div>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:12 }}>
            {(signal.markets||[]).filter(Boolean).map(m => (
              <button key={m} onClick={() => setMkt(m)} style={{
                background:mkt===m?col+'25':'transparent', border:`1px solid ${mkt===m?col+'70':C.border}`,
                color:mkt===m?col:C.muted, borderRadius:6, padding:'5px 12px', fontSize:11, cursor:'pointer', ...mono
              }}>{m}</button>
            ))}
          </div>

          {/* Odds + stake */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:12 }}>
            <Input label="Your odds (blank = use MEO)" value={custOdds} onChange={setCustOdds} placeholder={String(signal.meo)} type="number" small/>
            <div style={{ background:'#0A0F1A', border:`1px solid ${C.border}`, borderRadius:8, padding:'8px 12px' }}>
              <div style={{ fontSize:10, color:C.muted, ...mono }}>KELLY STAKE</div>
              <div style={{ fontSize:20, fontWeight:800, color:C.green, ...mono }}>${stake.toFixed(2)}</div>
              <div style={{ fontSize:10, color:C.muted }}>of ${ bankroll.current.toFixed(2)} · {(stake/bankroll.current*100).toFixed(1)}% · kelly×{staking.kellyFraction}</div>
            </div>
          </div>

          {!meoValid && !custOdds && (
            <div style={{ background:C.red+'12', border:`1px solid ${C.red}40`, borderRadius:8, padding:'8px 12px', marginBottom:12, fontSize:12, color:C.red }}>
              ⚠ Market odds below MEO ({signal.meo}). Enter odds at or above MEO to place bet.
            </div>
          )}

          <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
            {openBet ? (
              <Badge label={`✓ OPEN — $${openBet.stake} on ${openBet.market} @ ${openBet.odds}`} color={C.green}/>
            ) : settledBet ? (
              <Badge label={`${settledBet.result.toUpperCase()} — ${settledBet.pnl>=0?'+':''}$${settledBet.pnl?.toFixed(2)}`} color={settledBet.result==='win'?C.green:C.red}/>
            ) : (
              <Btn label={`BET $${stake.toFixed(2)} on ${mkt||'select market'}`} onClick={doBet} disabled={!mkt||((!meoValid)&&!custOdds)} color={C.green}/>
            )}
            <Btn label="CLOSE" onClick={() => setOpen(false)} color={C.muted} small/>
            {msg && <span style={{ fontSize:11, color:msg.startsWith('✓')?C.green:C.red, ...mono }}>{msg}</span>}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── BET ROW (result recorder) ────────────────────────────────────────────────
function BetRow({ bet }) {
  const recordResult = useBIS(s => s.recordResult)
  const [res, setRes] = useState('')
  const [score, setScore] = useState('')
  const [cashout, setCashout] = useState('')
  const [msg, setMsg] = useState('')
  const col = bet.result ? (bet.result==='win'?C.green:bet.result==='loss'?C.red:bet.result==='cashout'?C.amber:C.muted) : C.amber

  const save = async () => {
    try {
      await recordResult(bet.id, res, score, res==='cashout'?parseFloat(cashout)||0:null)
      setMsg('✓ Saved to SQLite')
      setTimeout(() => setMsg(''), 2000)
    } catch (err) {
      setMsg(`✗ ${err.message}`)
    }
  }

  return (
    <div style={{ ...card, padding:'12px 14px', borderLeft:`3px solid ${col}`, marginBottom:8 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom: bet.result ? 0 : 10 }}>
        <div>
          <div style={{ fontSize:12, fontWeight:700, color:C.text }}>{bet.match_name}</div>
          <div style={{ fontSize:11, color:C.muted }}>{bet.signal_name} · <span style={{ color:C.text }}>{bet.market}</span> @ <span style={{ color:C.accent, ...mono }}>{bet.odds}</span></div>
          <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>
            Stake: <span style={{ color:C.text, ...mono }}>${bet.stake}</span> ·
            To win: <span style={{ color:C.green, ...mono }}> +${((bet.odds-1)*bet.stake).toFixed(2)}</span> ·
            {new Date(bet.placed_at).toLocaleDateString('en-GB',{day:'2-digit',month:'short'})}
          </div>
          {bet.score && <div style={{ fontSize:11, color:C.sub, marginTop:2 }}>Result: {bet.score}</div>}
        </div>
        <div style={{ textAlign:'right', flexShrink:0 }}>
          {bet.result ? (
            <>
              <Badge label={bet.result.toUpperCase()} color={col}/>
              <div style={{ fontSize:16, fontWeight:800, color:bet.pnl>=0?C.green:C.red, ...mono, marginTop:4 }}>
                {bet.pnl>=0?'+':''}{parseFloat(bet.pnl||0).toFixed(2)}
              </div>
            </>
          ) : <Badge label="PENDING" color={C.amber}/>}
        </div>
      </div>

      {!bet.result && (
        <div style={{ display:'flex', gap:8, alignItems:'flex-end', flexWrap:'wrap' }}>
          <div style={{ flex:'0 0 160px' }}>
            <Input label="Score / notes" value={score} onChange={setScore} placeholder="1-0 or MVG wins" small/>
          </div>
          {res==='cashout' && (
            <div style={{ width:110 }}>
              <Input label="Cashout $" value={cashout} onChange={setCashout} placeholder="45.00" type="number" small/>
            </div>
          )}
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {['win','loss','cashout','void'].map(r => (
              <button key={r} onClick={() => setRes(r)} style={{
                background:res===r?(r==='win'?C.green:r==='loss'?C.red:r==='cashout'?C.amber:C.muted)+'22':'transparent',
                border:`1px solid ${res===r?(r==='win'?C.green:r==='loss'?C.red:r==='cashout'?C.amber:C.muted)+'60':C.border}`,
                color:res===r?(r==='win'?C.green:r==='loss'?C.red:r==='cashout'?C.amber:C.muted):C.muted,
                borderRadius:6, padding:'5px 10px', fontSize:11, cursor:'pointer', ...mono, textTransform:'uppercase'
              }}>{r}</button>
            ))}
            {res && <Btn label="SAVE TO DB" onClick={save} color={C.accent} small/>}
          </div>
          {msg && <span style={{ fontSize:11, color:msg.startsWith('✓')?C.green:C.red, ...mono }}>{msg}</span>}
        </div>
      )}
    </div>
  )
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard() {
  const { matches, bets, bankroll, stats, history, sport, setView } = useBIS()
  const allSigs = matches.flatMap(m => (m.signals||[]).map(s => ({ ...s, match: m })))
  const sigs = sport==='all' ? allSigs : allSigs.filter(s => s.match?.sport===sport)
  const pending = bets.filter(b => !b.result)
  const chartData = history.length > 0 ? history : [{ date:'Now', balance:bankroll.current }]
  const roiData = ['football','darts','basketball'].map(sp => {
    const sb = bets.filter(b => b.result && b.sport===sp)
    const staked = sb.reduce((a,b)=>a+b.stake,0)
    const pnl = sb.reduce((a,b)=>a+(b.pnl||0),0)
    return { sport: sp==='football'?'⚽':sp==='darts'?'🎯':'🏀', roi: staked>0?parseFloat((pnl/staked*100).toFixed(1)):0 }
  })

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:10 }}>
        <Stat label="Bankroll" value={`$${bankroll.current.toFixed(2)}`} color={C.accent} sub={`from $${bankroll.initial.toFixed(2)}`}/>
        <Stat label="ROI" value={`${stats.roi>=0?'+':''}${(stats.roi||0).toFixed(1)}%`} color={stats.roi>=0?C.green:C.red} sub={`${stats.settled||0} settled`}/>
        <Stat label="P&L" value={`${stats.totalPnL>=0?'+':''}$${Math.abs(stats.totalPnL||0).toFixed(2)}`} color={(stats.totalPnL||0)>=0?C.green:C.red}/>
        <Stat label="Win Rate" value={`${(stats.winRate||0).toFixed(1)}%`} color={C.amber} sub={`${stats.wins||0}/${stats.settled||0}`}/>
        <Stat label="Signals" value={sigs.filter(s=>s.color==='green').length} color={C.green} sub="GREEN today"/>
        <Stat label="Amber" value={sigs.filter(s=>s.color==='amber').length} color={C.amber} sub="Moderate"/>
        <Stat label="Open Bets" value={pending.length} color={C.accent} sub="In SQLite"/>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'5fr 4fr 3fr', gap:12 }}>
        {/* Signal preview */}
        <div style={{ ...card, padding:14 }}>
          <div style={{ fontSize:11, color:C.green, ...mono, marginBottom:10, display:'flex', justifyContent:'space-between' }}>
            <span>● LIVE SIGNALS (SQLite)</span>
            <button onClick={() => setView('signals')} style={{ background:'transparent', border:'none', color:C.accent, fontSize:11, cursor:'pointer', ...mono }}>View all →</button>
          </div>
          {sigs.length===0 ? (
            <div style={{ color:C.muted, fontSize:12, padding:'30px 0', textAlign:'center' }}>
              <div style={{ fontSize:28, marginBottom:8 }}>📊</div>
              No signals — <button onClick={()=>setView('add')} style={{ background:'transparent', border:'none', color:C.accent, cursor:'pointer', fontSize:12, ...mono }}>add a match</button>
            </div>
          ) : sigs.slice(0,6).map((s,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'7px 0', borderBottom:`1px solid ${C.border}` }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:sigCol(s.color), flexShrink:0 }}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:11, color:C.text, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.match?.home} vs {s.match?.away}</div>
                <div style={{ fontSize:10, color:C.muted }}>{s.hypothesis_id} · {(s.markets||[])[0]}</div>
              </div>
              <Badge label={`${s.confidence}%`} color={sigCol(s.color)} small/>
            </div>
          ))}
        </div>

        {/* Equity curve */}
        <div style={{ ...card, padding:14 }}>
          <div style={{ fontSize:11, color:C.muted, ...mono, marginBottom:8 }}>BANKROLL EQUITY CURVE</div>
          <ResponsiveContainer width="100%" height={175}>
            <AreaChart data={chartData} margin={{top:4,right:4,bottom:0,left:0}}>
              <defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.accent} stopOpacity={0.25}/><stop offset="95%" stopColor={C.accent} stopOpacity={0}/></linearGradient></defs>
              <XAxis dataKey="date" tick={{fill:C.muted,fontSize:9,...mono}} axisLine={false} tickLine={false} interval="preserveStartEnd"/>
              <YAxis tick={{fill:C.muted,fontSize:9,...mono}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`} width={52}/>
              <Tooltip contentStyle={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,fontSize:11,...mono}} formatter={v=>[`$${parseFloat(v).toFixed(2)}`,'Balance']}/>
              <Area type="monotone" dataKey="balance" stroke={C.accent} strokeWidth={2} fill="url(#bg1)" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* ROI by sport */}
        <div style={{ ...card, padding:14 }}>
          <div style={{ fontSize:11, color:C.muted, ...mono, marginBottom:8 }}>ROI BY SPORT</div>
          <ResponsiveContainer width="100%" height={175}>
            <BarChart data={roiData} margin={{top:4,right:4,bottom:0,left:0}}>
              <XAxis dataKey="sport" tick={{fill:C.muted,fontSize:12}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:C.muted,fontSize:9,...mono}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`} width={30}/>
              <Tooltip contentStyle={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,fontSize:11,...mono}} formatter={v=>[`${parseFloat(v).toFixed(1)}%`,'ROI']}/>
              <ReferenceLine y={0} stroke={C.border}/>
              <Bar dataKey="roi" radius={[4,4,0,0]}>{roiData.map((e,i)=><Cell key={i} fill={e.roi>=0?C.green:C.red} fillOpacity={0.8}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Open bets strip */}
      {pending.length > 0 && (
        <div style={{ ...card, padding:14 }}>
          <div style={{ fontSize:11, color:C.amber, ...mono, marginBottom:10, display:'flex', justifyContent:'space-between' }}>
            <span>● OPEN BETS — RECORD RESULTS</span>
            <button onClick={()=>setView('bets')} style={{ background:'transparent', border:'none', color:C.accent, fontSize:11, cursor:'pointer', ...mono }}>Record all →</button>
          </div>
          {pending.slice(0,4).map(b => (
            <div key={b.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'7px 0', borderBottom:`1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize:12, fontWeight:600, color:C.text }}>{b.match_name}</div>
                <div style={{ fontSize:11, color:C.muted }}>{b.market} @ {b.odds}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:13, fontWeight:700, color:C.accent, ...mono }}>${b.stake}</div>
                <div style={{ fontSize:10, color:C.muted }}>→ +${((b.odds-1)*b.stake).toFixed(2)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── SIGNALS PAGE ─────────────────────────────────────────────────────────────
function SignalsPage() {
  const { matches, sport, setView } = useBIS()
  const all = matches.flatMap(m => (m.signals||[]).map(s => ({ ...s, match: m })))
  const sigs = sport==='all' ? all : all.filter(s => s.match?.sport===sport)
  const green = sigs.filter(s => s.color==='green')
  const amber = sigs.filter(s => s.color==='amber')

  if (!sigs.length) return (
    <div style={{ textAlign:'center', padding:'80px 20px' }}>
      <div style={{ fontSize:40, marginBottom:12 }}>📊</div>
      <div style={{ fontSize:14, color:C.muted, marginBottom:16 }}>No signals. Add matches with odds — signals save to SQLite automatically.</div>
      <Btn label="+ ADD MATCH" onClick={() => setView('add')}/>
    </div>
  )

  return (
    <div>
      <div style={{ display:'flex', gap:8, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
        <Badge label={`${green.length} GREEN`} color={C.green}/>
        <Badge label={`${amber.length} AMBER`} color={C.amber}/>
        <span style={{ fontSize:12, color:C.muted }}>{sigs.length} total across {matches.length} matches — all in SQLite</span>
      </div>
      {green.length>0 && <>
        <div style={{ fontSize:11, color:C.green, ...mono, marginBottom:8 }}>● GREEN — STRONG EDGE (≥70% confidence)</div>
        {green.map((s,i) => <SignalCard key={`g${i}`} match={s.match} signal={s}/>)}
      </>}
      {amber.length>0 && <>
        <div style={{ fontSize:11, color:C.amber, ...mono, margin:'14px 0 8px' }}>● AMBER — MODERATE EDGE (55–69%)</div>
        {amber.map((s,i) => <SignalCard key={`a${i}`} match={s.match} signal={s}/>)}
      </>}
    </div>
  )
}

// ─── ACTIVE BETS PAGE ─────────────────────────────────────────────────────────
function ActiveBetsPage() {
  const bets = useBIS(s => s.bets)
  const pending = bets.filter(b => !b.result)
  return (
    <div>
      <p style={{ fontSize:12, color:C.muted, marginBottom:12 }}>
        Record the outcome of each bet. Every result is saved to SQLite and updates your bankroll and hypothesis learning models.
      </p>
      {pending.length===0 ? (
        <div style={{ textAlign:'center', padding:'40px', color:C.muted }}>No open bets. Place bets from the Signals page.</div>
      ) : pending.map(b => <BetRow key={b.id} bet={b}/>)}
    </div>
  )
}

// ─── HISTORY PAGE ─────────────────────────────────────────────────────────────
function HistoryPage() {
  const bets = useBIS(s => s.bets)
  const settled = bets.filter(b => b.result).slice().reverse()
  const staked = settled.reduce((a,b)=>a+b.stake,0)
  const pnl = settled.reduce((a,b)=>a+(b.pnl||0),0)
  const roi = staked>0 ? (pnl/staked*100) : 0
  const wr = settled.length>0 ? (settled.filter(b=>b.result==='win').length/settled.length*100) : 0

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10, marginBottom:16 }}>
        <Stat label="Total Settled" value={settled.length} color={C.text}/>
        <Stat label="ROI" value={`${roi>=0?'+':''}${roi.toFixed(1)}%`} color={roi>=0?C.green:C.red}/>
        <Stat label="Total P&L" value={`${pnl>=0?'+$':'-$'}${Math.abs(pnl).toFixed(2)}`} color={pnl>=0?C.green:C.red}/>
        <Stat label="Win Rate" value={`${wr.toFixed(1)}%`} color={C.amber} sub={`${settled.filter(b=>b.result==='win').length}/${settled.length}`}/>
        <Stat label="Total Staked" value={`$${staked.toFixed(2)}`} color={C.text}/>
      </div>
      {settled.length===0 ? (
        <div style={{ textAlign:'center', padding:'40px', color:C.muted }}>No settled bets yet.</div>
      ) : settled.map(b => <BetRow key={b.id} bet={b}/>)}
    </div>
  )
}

// ─── BANKROLL PAGE ────────────────────────────────────────────────────────────
function BankrollPage() {
  const { bankroll, staking, stats, history, deposit, withdraw, updateStaking } = useBIS()
  const [dep, setDep] = useState('')
  const [wit, setWit] = useState('')
  const [depMsg, setDepMsg] = useState('')
  const [witMsg, setWitMsg] = useState('')
  const chartData = history.length>0 ? history : [{ date:'Now', balance:bankroll.current }]
  const growth = bankroll.initial>0 ? (bankroll.current/bankroll.initial-1)*100 : 0

  const doDeposit = async () => {
    const a = parseFloat(dep); if (!a||a<=0) return
    try { await deposit(a); setDep(''); setDepMsg('✓ Deposited') } catch(e) { setDepMsg('✗ '+e.message) }
    setTimeout(()=>setDepMsg(''),3000)
  }
  const doWithdraw = async () => {
    const a = parseFloat(wit); if (!a||a<=0) return
    try { await withdraw(a); setWit(''); setWitMsg('✓ Withdrawn') } catch(e) { setWitMsg('✗ '+e.message) }
    setTimeout(()=>setWitMsg(''),3000)
  }

  return (
    <div style={{ maxWidth:900 }}>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:14 }}>
        <Stat label="Current Balance" value={`$${bankroll.current.toFixed(2)}`} color={C.accent}/>
        <Stat label="Initial Bankroll" value={`$${bankroll.initial.toFixed(2)}`} color={C.text}/>
        <Stat label="Growth" value={`${growth>=0?'+':''}${growth.toFixed(1)}%`} color={growth>=0?C.green:C.red}/>
        <Stat label="P&L" value={`${stats.totalPnL>=0?'+':''}$${Math.abs(stats.totalPnL||0).toFixed(2)}`} color={(stats.totalPnL||0)>=0?C.green:C.red} sub={`ROI ${(stats.roi||0).toFixed(1)}%`}/>
      </div>

      {/* Chart */}
      <div style={{ ...card, padding:16, marginBottom:14 }}>
        <div style={{ fontSize:11, color:C.muted, ...mono, marginBottom:8 }}>EQUITY CURVE — from SQLite bankroll_ledger</div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={chartData} margin={{top:4,right:4,bottom:0,left:0}}>
            <defs><linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.accent} stopOpacity={0.25}/><stop offset="95%" stopColor={C.accent} stopOpacity={0}/></linearGradient></defs>
            <XAxis dataKey="date" tick={{fill:C.muted,fontSize:9,...mono}} axisLine={false} tickLine={false} interval="preserveStartEnd"/>
            <YAxis tick={{fill:C.muted,fontSize:9,...mono}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`} width={52}/>
            <Tooltip contentStyle={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,fontSize:11,...mono}} formatter={v=>[`$${parseFloat(v).toFixed(2)}`,'Balance']}/>
            <Area type="monotone" dataKey="balance" stroke={C.accent} strokeWidth={2} fill="url(#bg2)" dot={false}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Deposit / Withdraw */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
        <div style={{ ...card, padding:16 }}>
          <div style={{ fontSize:11, color:C.green, ...mono, marginBottom:10 }}>DEPOSIT FUNDS → SQLite</div>
          <div style={{ display:'flex', gap:8 }}>
            <div style={{ flex:1 }}><Input label="Amount ($)" value={dep} onChange={setDep} placeholder="500.00" type="number"/></div>
            <button onClick={doDeposit} style={{ alignSelf:'flex-end', background:C.green+'20', border:`1px solid ${C.green}60`, color:C.green, borderRadius:8, padding:'8px 16px', fontSize:12, fontWeight:700, cursor:'pointer', ...mono }}>+ DEPOSIT</button>
          </div>
          {depMsg && <div style={{ fontSize:11, color:depMsg.startsWith('✓')?C.green:C.red, marginTop:6, ...mono }}>{depMsg}</div>}
        </div>
        <div style={{ ...card, padding:16 }}>
          <div style={{ fontSize:11, color:C.red, ...mono, marginBottom:10 }}>WITHDRAW FUNDS → SQLite</div>
          <div style={{ display:'flex', gap:8 }}>
            <div style={{ flex:1 }}><Input label="Amount ($)" value={wit} onChange={setWit} placeholder="200.00" type="number"/></div>
            <button onClick={doWithdraw} style={{ alignSelf:'flex-end', background:C.red+'20', border:`1px solid ${C.red}60`, color:C.red, borderRadius:8, padding:'8px 16px', fontSize:12, fontWeight:700, cursor:'pointer', ...mono }}>- WITHDRAW</button>
          </div>
          {witMsg && <div style={{ fontSize:11, color:witMsg.startsWith('✓')?C.green:C.red, marginTop:6, ...mono }}>{witMsg}</div>}
        </div>
      </div>

      {/* Kelly config */}
      <div style={{ ...card, padding:16 }}>
        <div style={{ fontSize:11, color:C.muted, ...mono, marginBottom:14 }}>STAKING ENGINE — KELLY CONFIGURATION (saved to SQLite)</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:14 }}>
          <div>
            <div style={{ fontSize:10, color:C.muted, ...mono, marginBottom:6 }}>KELLY FRACTION — {(staking.kellyFraction*100).toFixed(0)}%</div>
            <input type="range" min={5} max={50} step={5} value={staking.kellyFraction*100}
              onChange={e => updateStaking({ ...staking, kellyFraction: e.target.value/100 })}
              style={{ width:'100%', accentColor:C.accent }}/>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:C.muted, marginTop:4, ...mono }}>
              <span>5% safe</span><span>25% recommended</span><span>50% aggressive</span>
            </div>
          </div>
          <div>
            <div style={{ fontSize:10, color:C.muted, ...mono, marginBottom:6 }}>MAX SINGLE BET — {(staking.maxExposure*100).toFixed(0)}%</div>
            <input type="range" min={5} max={25} step={5} value={staking.maxExposure*100}
              onChange={e => updateStaking({ ...staking, maxExposure: e.target.value/100 })}
              style={{ width:'100%', accentColor:C.accent }}/>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:C.muted, marginTop:4, ...mono }}>
              <span>5%</span><span>15% default</span><span>25%</span>
            </div>
          </div>
        </div>
        <div style={{ background:'#0A0F1A', borderRadius:8, border:`1px solid ${C.border}`, padding:'10px 14px', fontSize:12, color:C.muted }}>
          Example: 75% confidence @ 1.90 odds = <span style={{ color:C.green, fontWeight:700, ...mono }}>${kellyStake(bankroll.current,staking.kellyFraction,staking.maxExposure,75,1.90,'football').toFixed(2)}</span> stake on ${bankroll.current.toFixed(0)} bankroll
        </div>
      </div>
    </div>
  )
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const { view, sport, setSport, setView, init, serverLive, loading, error, bets, matches } = useBIS()

  useEffect(() => { init() }, [])

  const [clock, setClock] = useState(new Date())
  useEffect(() => { const t = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(t) }, [])

  const allSigs = matches.flatMap(m => (m.signals||[]))
  const pending = bets.filter(b => !b.result)

  const navItems = [
    { id:'dashboard', label:'Dashboard' },
    { id:'add',       label:'Add Match' },
    { id:'signals',   label:`Signals (${allSigs.length})` },
    { id:'bets',      label:`Active Bets (${pending.length})` },
    { id:'history',   label:'History' },
    { id:'bankroll',  label:'Bankroll' },
  ]

  const bankroll = useBIS.getState().bankroll

  if (loading) return (
    <div style={{ background:C.bg, color:C.text, height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', ...mono }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:11, color:C.accent, letterSpacing:'0.2em', marginBottom:8 }}>BIS v5.4</div>
        <div style={{ fontSize:12, color:C.muted }}>Connecting to SQLite server...</div>
      </div>
    </div>
  )

  return (
    <div style={{ background:C.bg, color:C.text, minHeight:'100vh', display:'flex', flexDirection:'column', fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        *{box-sizing:border-box}
        body,#root{background:${C.bg};margin:0;padding:0}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        input::placeholder{color:${C.muted}}
        input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-track{background:${C.surface}}
        ::-webkit-scrollbar-thumb{background:${C.border};border-radius:2px}
        select option{background:${C.card}}
      `}</style>

      {/* TOP BAR */}
      <div style={{ background:'#0A0F1A', borderBottom:`1px solid ${C.border}`, height:46, display:'flex', alignItems:'center', padding:'0 12px', gap:0, flexShrink:0 }}>
        <div style={{ background:C.purple+'20', border:`1px solid ${C.purple}50`, borderRadius:8, padding:'3px 10px', ...mono, fontSize:12, fontWeight:800, color:C.purple, marginRight:14, flexShrink:0 }}>BIS v5.4</div>

        {/* Nav */}
        <div style={{ display:'flex', height:'100%', overflowX:'auto' }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setView(n.id)} style={{
              background: view===n.id ? C.accent+'12' : 'transparent',
              border:'none', borderBottom:`2px solid ${view===n.id?C.accent:'transparent'}`,
              color: view===n.id ? C.accent : C.muted,
              padding:'0 14px', height:'100%', fontSize:12, cursor:'pointer', ...mono, whiteSpace:'nowrap'
            }}>{n.label}</button>
          ))}
        </div>

        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
          {/* Sport filters */}
          {[['all','All'],['football','⚽'],['darts','🎯'],['basketball','🏀']].map(([v,l]) => (
            <button key={v} onClick={() => setSport(v)} style={{
              background:sport===v?C.accent+'18':'transparent', border:`1px solid ${sport===v?C.accent+'50':C.border}`,
              color:sport===v?C.accent:C.muted, borderRadius:6, padding:'3px 10px', fontSize:11, cursor:'pointer', ...mono
            }}>{l}</button>
          ))}

          {/* Server status */}
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:7, height:7, borderRadius:'50%', background:serverLive?C.green:C.red, animation:serverLive?'pulse 2s infinite':'none' }}/>
            <span style={{ fontSize:11, color:serverLive?C.green:C.red, ...mono }}>{serverLive?'LIVE':'OFFLINE'}</span>
          </div>

          {error && <span style={{ fontSize:10, color:C.red, ...mono }}>{error}</span>}
          <div style={{ fontSize:11, color:C.muted, ...mono }}>{clock.toLocaleTimeString('en-GB')}</div>
          <div style={{ fontSize:12, fontWeight:700, color:C.accent, ...mono }}>${bankroll.current.toFixed(2)}</div>
        </div>
      </div>

      {/* PAGE CONTENT */}
      <div style={{ flex:1, overflow:'auto', padding:14 }}>
        {view==='dashboard' && <Dashboard/>}
        {view==='add'       && <MatchEntry/>}
        {view==='signals'   && <SignalsPage/>}
        {view==='bets'      && <ActiveBetsPage/>}
        {view==='history'   && <HistoryPage/>}
        {view==='bankroll'  && <BankrollPage/>}
      </div>
    </div>
  )
}
