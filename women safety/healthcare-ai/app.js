
/* ================================================================
   WELLHER AI — PROFESSIONAL HEALTHCARE DASHBOARD
   services/ → hooks/ → components/ → pages/ → App
   ================================================================ */
const { useState, useEffect, useRef, useCallback, useReducer } = React;

/* ────────────────────────────────────────────
   services/api.js — Service Layer
──────────────────────────────────────────── */
const HealthAPI = {
  /** Simulates Fitbit / Google Fit wearable data stream */
  fetchVitals: async () => {
    await new Promise(r => setTimeout(r, 300));
    return {
      temp:      +(36.0 + Math.random() * 1.8).toFixed(1),
      hr:        Math.round(54 + Math.random() * 62),
      spo2:      +(92 + Math.random() * 8).toFixed(1),
      sleep:     +(4.0 + Math.random() * 5.0).toFixed(1),
      stress:    Math.round(10 + Math.random() * 80),
      hydration: Math.round(25 + Math.random() * 75),
    };
  },
  /** Simulates OpenWeatherMap API */
  fetchWeather: async () => {
    await new Promise(r => setTimeout(r, 200));
    return [
      { icon: '☀️', desc: 'Clear Sky',     temp: 28, humidity: 42, uv: 7  },
      { icon: '⛅', desc: 'Partly Cloudy', temp: 23, humidity: 58, uv: 4  },
      { icon: '🌧️', desc: 'Light Rain',   temp: 18, humidity: 84, uv: 2  },
      { icon: '🌤️', desc: 'Mostly Sunny', temp: 30, humidity: 36, uv: 8  },
    ][Math.floor(Math.random() * 4)];
  },
  /** Simulates Geolocation API */
  fetchLocation: async () => {
    await new Promise(r => setTimeout(r, 150));
    return { lat: 28.6139, lng: 77.2090, city: 'New Delhi', country: 'India' };
  },
};

/* ────────────────────────────────────────────
   services/aiService.js — AI Analysis Engine
──────────────────────────────────────────── */
const AIEngine = {
  /** Generates clinical-style health insights */
  generateInsights: (vitals) => {
    const { temp, hr, spo2, sleep, stress, hydration } = vitals;
    const insights = [];

    if (hr > 100)
      insights.push({ level: 'crit', title: 'Tachycardia Detected', text: `Heart rate of ${hr} BPM exceeds the normal threshold. Immediate rest is advised. Consult a physician if this persists.`, tag: 'Critical' });
    else if (hr > 90)
      insights.push({ level: 'warn', title: 'Elevated Heart Rate', text: `Heart rate at ${hr} BPM is above the normal range (60–100 BPM). Consider reducing physical exertion and monitoring closely.`, tag: 'Warning' });
    else if (hr < 55)
      insights.push({ level: 'warn', title: 'Bradycardia Indicator', text: `Heart rate at ${hr} BPM is below normal. If accompanied by dizziness or fatigue, medical evaluation is recommended.`, tag: 'Monitor' });
    else
      insights.push({ level: 'ok', title: 'Heart Rate Within Normal Range', text: `Current heart rate of ${hr} BPM is within the healthy range of 60–100 BPM.`, tag: 'Normal' });

    if (temp > 37.5)
      insights.push({ level: 'crit', title: 'Elevated Body Temperature', text: `Temperature of ${temp}°C indicates a febrile state. Maintain hydration and rest. Seek medical attention if temperature exceeds 39°C.`, tag: 'Alert' });
    else if (temp < 36.0)
      insights.push({ level: 'warn', title: 'Subnormal Temperature', text: `Temperature of ${temp}°C is below the normal range. Monitor for hypothermia symptoms.`, tag: 'Monitor' });

    if (spo2 < 92)
      insights.push({ level: 'crit', title: 'Critical Oxygen Saturation', text: `SpO2 at ${spo2}% is critically low. Seek immediate medical attention.`, tag: 'Critical' });
    else if (spo2 < 95)
      insights.push({ level: 'warn', title: 'Reduced Oxygen Saturation', text: `SpO2 at ${spo2}% is below the optimal range (95–100%). Practice deep diaphragmatic breathing.`, tag: 'Warning' });

    if (sleep < 5)
      insights.push({ level: 'warn', title: 'Insufficient Sleep Duration', text: `Sleep duration of ${sleep} hours is significantly below the recommended 7–9 hours. Chronic sleep deprivation affects immune function and cognitive performance.`, tag: 'Attention' });
    else if (sleep >= 7)
      insights.push({ level: 'ok', title: 'Adequate Sleep Duration', text: `Sleep duration of ${sleep} hours meets the recommended guidelines. Consistent sleep supports hormonal balance and recovery.`, tag: 'Optimal' });

    if (stress > 70)
      insights.push({ level: 'warn', title: 'Elevated Stress Index', text: `Stress level at ${stress}/100 is high. Chronic stress elevates cortisol, impacting cardiovascular and immune health. Structured relaxation techniques are recommended.`, tag: 'High' });

    if (hydration < 50)
      insights.push({ level: 'warn', title: 'Inadequate Hydration', text: `Hydration at ${hydration}% is below optimal levels. Increase fluid intake to at least 2–3 litres per day.`, tag: 'Low' });

    return insights.slice(0, 4);
  },

  /** Calculates composite wellness score (0–100) */
  computeWellnessScore: (vitals) => {
    let score = 100;
    const { hr, spo2, sleep, stress, hydration, temp } = vitals;
    if (hr > 100 || hr < 55) score -= 20; else if (hr > 90) score -= 10;
    if (spo2 < 92) score -= 25; else if (spo2 < 95) score -= 12;
    if (sleep < 5) score -= 18; else if (sleep < 7) score -= 8;
    if (stress > 70) score -= 15; else if (stress > 50) score -= 7;
    if (hydration < 40) score -= 12; else if (hydration < 60) score -= 5;
    if (temp > 37.5 || temp < 36.0) score -= 15;
    return Math.max(0, Math.min(100, Math.round(score)));
  },

  /** Mock OpenAI — clinical-tone chat responses */
  chat: async (message, vitals) => {
    await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
    const m = message.toLowerCase();
    const { hr, temp, spo2, sleep, stress, hydration } = vitals;
    const score = AIEngine.computeWellnessScore(vitals);

    if (m.includes('hello') || m.includes('hi') || m.includes('good'))
      return `Good day. I am ARIA, your AI Health Advisor.\n\nYour current wellness score is **${score}/100**. ${score >= 75 ? 'Your vitals are largely within normal parameters.' : score >= 50 ? 'Several metrics require monitoring.' : 'Multiple vitals are outside normal ranges and require attention.'}\n\nHow may I assist you today?`;

    if (m.includes('heart') || m.includes('bpm') || m.includes('pulse'))
      return `**Heart Rate Assessment**\n\nCurrent reading: ${hr} BPM\nNormal range: 60–100 BPM\n\n${hr > 100 ? 'Status: Tachycardia. Your heart rate is significantly elevated. Rest immediately and avoid strenuous activity. If this persists beyond 30 minutes, seek medical evaluation.' : hr > 90 ? 'Status: Mildly elevated. Consider reducing caffeine intake, practising slow breathing (4-7-8 technique), and monitoring over the next hour.' : hr < 55 ? 'Status: Bradycardia indicator. If you experience dizziness, shortness of breath, or fatigue, consult your physician.' : 'Status: Normal. Your cardiovascular function appears healthy.'}`;

    if (m.includes('sleep'))
      return `**Sleep Quality Assessment**\n\nDuration recorded: ${sleep} hours\nRecommended: 7–9 hours\n\n${sleep < 6 ? `Deficit: ${(7.5 - sleep).toFixed(1)} hours below target.\n\nClinical implications: Sleep deprivation impairs immune function, elevates cortisol, and reduces cognitive performance.\n\nRecommendations:\n• Establish a consistent sleep schedule\n• Avoid screens 60 minutes before bedtime\n• Limit caffeine after 14:00\n• Consider a 20-minute relaxation protocol before sleep` : 'Your sleep duration is within the recommended range. Consistent sleep supports hormonal regulation, immune function, and cognitive health.'}`;

    if (m.includes('stress'))
      return `**Stress Level Assessment**\n\nCurrent index: ${stress}/100\n\n${stress > 60 ? `Status: Elevated\n\nChronic stress activates the HPA axis, elevating cortisol and adrenaline. This can impact cardiovascular health, immune function, and sleep quality.\n\nEvidence-based interventions:\n• Diaphragmatic breathing (5 minutes, 3× daily)\n• Progressive muscle relaxation\n• Structured physical activity (30 min/day)\n• Cognitive reframing techniques` : 'Status: Within manageable range. Continue practising stress management techniques to maintain this level.'}`;

    if (m.includes('water') || m.includes('hydrat'))
      return `**Hydration Assessment**\n\nCurrent level: ${hydration}%\n\n${hydration < 60 ? `Status: Suboptimal\n\nDehydration affects cognitive function, cardiovascular efficiency, and thermoregulation.\n\nRecommendations:\n• Target 2.5–3 litres of fluid daily\n• Set reminders every 90 minutes\n• Monitor urine colour (pale yellow indicates adequate hydration)\n• Increase intake during physical activity or heat exposure` : 'Status: Adequate. Maintain current fluid intake and adjust based on activity level and ambient temperature.'}`;

    if (m.includes('temp') || m.includes('fever') || m.includes('temperature'))
      return `**Body Temperature Assessment**\n\nCurrent reading: ${temp}°C\nNormal range: 36.1–37.2°C\n\n${temp > 37.5 ? 'Status: Febrile\n\nA temperature above 37.5°C indicates a febrile response, typically associated with infection or inflammation.\n\nManagement:\n• Maintain adequate hydration\n• Rest and avoid exertion\n• Antipyretics (paracetamol) if temperature exceeds 38°C\n• Seek medical attention if temperature exceeds 39°C or persists beyond 48 hours' : temp < 36.0 ? 'Status: Hypothermic tendency. Warm the body gradually. Seek medical attention if temperature drops below 35°C or symptoms worsen.' : 'Status: Normal. Body temperature is within the physiological range.'}`;

    if (m.includes('oxygen') || m.includes('spo2'))
      return `**Oxygen Saturation Assessment**\n\nCurrent SpO2: ${spo2}%\nNormal range: 95–100%\n\n${spo2 < 92 ? 'Status: Critical. SpO2 below 92% constitutes hypoxaemia. Seek immediate medical attention.' : spo2 < 95 ? 'Status: Reduced. Practise slow, deep diaphragmatic breathing. If SpO2 does not improve within 10 minutes, consult a physician.' : 'Status: Normal. Oxygen saturation is within the healthy range, indicating adequate pulmonary function.'}`;

    if (m.includes('sos') || m.includes('emergency') || m.includes('danger') || m.includes('help'))
      return `**Emergency Protocol**\n\nIf you are in immediate danger or experiencing a medical emergency:\n\n1. Activate the SOS button in the Safety section\n2. Your location will be shared with emergency contacts\n3. Contact emergency services:\n   • India: 112\n   • US/Canada: 911\n   • UK: 999\n\nAre you currently safe? Please confirm your status.`;

    if (m.includes('wellness') || m.includes('score') || m.includes('overall'))
      return `**Comprehensive Wellness Report**\n\nOverall Score: **${score}/100**\n\n• Heart Rate: ${hr > 90 ? '⚠ Elevated' : '✓ Normal'} — ${hr} BPM\n• Temperature: ${temp > 37.5 ? '⚠ Elevated' : '✓ Normal'} — ${temp}°C\n• SpO2: ${spo2 < 95 ? '⚠ Reduced' : '✓ Normal'} — ${spo2}%\n• Sleep: ${sleep < 7 ? '⚠ Insufficient' : '✓ Adequate'} — ${sleep}h\n• Stress: ${stress > 60 ? '⚠ Elevated' : '✓ Managed'} — ${stress}/100\n• Hydration: ${hydration < 60 ? '⚠ Low' : '✓ Adequate'} — ${hydration}%\n\n${score >= 75 ? 'Assessment: Your health indicators are predominantly within normal parameters.' : score >= 50 ? 'Assessment: Several indicators require attention. Review the recommendations above.' : 'Assessment: Multiple indicators are outside normal ranges. Medical consultation is advised.'}`;

    return `Thank you for your query regarding "${message}".\n\nBased on your current vitals (Wellness Score: ${score}/100), I can provide detailed analysis of:\n\n• Heart rate and cardiovascular health\n• Sleep quality and duration\n• Stress levels and management\n• Hydration status\n• Body temperature\n• Oxygen saturation\n\nPlease specify which area you would like to explore.`;
  },
};

/* ────────────────────────────────────────────
   utils/sosSound.js — Ambulance Siren (Web Audio API)
   Authentic two-tone European ambulance wail:
   HI-LO alternating sweep, exactly like a real
   emergency vehicle siren.
──────────────────────────────────────────── */
const SOSSound = (() => {
  let ctx = null;
  let masterGain = null;
  let osc1 = null, osc2 = null;
  let lfo = null, lfoGain = null;
  let running = false;

  const getCtx = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      masterGain.connect(ctx.destination);
      masterGain.gain.setValueAtTime(0, ctx.currentTime);
    }
    return ctx;
  };

  const buildSiren = () => {
    const ac = getCtx();
    const now = ac.currentTime;

    // ── Oscillator 1: main siren tone (sawtooth — harsh, realistic) ──
    osc1 = ac.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(660, now);

    // ── Oscillator 2: second harmonic layer (square — adds body) ──
    osc2 = ac.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(660, now);

    // ── LFO: sweeps frequency up/down (HI-LO ambulance pattern) ──
    lfo = ac.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.9, now); // 0.9 Hz = ~1.1s per full cycle

    lfoGain = ac.createGain();
    lfoGain.gain.setValueAtTime(180, now); // ±180 Hz sweep (660±180 = 480–840 Hz)

    // ── Gain shaping for osc2 (quieter, blended) ──
    const osc2Gain = ac.createGain();
    osc2Gain.gain.setValueAtTime(0.25, now);

    // ── Distortion for realism ──
    const waveshaper = ac.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = (Math.PI + 200) * x / (Math.PI + 200 * Math.abs(x));
    }
    waveshaper.curve = curve;
    waveshaper.oversample = '4x';

    // ── Connect graph ──
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);

    osc1.connect(waveshaper);
    osc2.connect(osc2Gain);
    osc2Gain.connect(waveshaper);
    waveshaper.connect(masterGain);

    // ── Fade in ──
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.7, now + 0.3);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);
  };

  return {
    start() {
      if (running) return;
      running = true;
      buildSiren();
    },

    stop() {
      if (!running) return;
      running = false;
      if (!ctx) return;
      const now = ctx.currentTime;
      // Fade out smoothly
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0, now + 0.4);
      setTimeout(() => {
        try { osc1.stop(); osc2.stop(); lfo.stop(); } catch {}
        try { osc1.disconnect(); osc2.disconnect(); lfo.disconnect(); lfoGain.disconnect(); masterGain.disconnect(); } catch {}
        ctx = null; masterGain = null; osc1 = null; osc2 = null; lfo = null; lfoGain = null;
      }, 500);
    },

    isRunning() { return running; },
  };
})();
const getVitalStatus = (type, value) => {
  const ranges = {
    temp:      { ok: [36.1, 37.2], warn: [35.0, 38.0] },
    hr:        { ok: [60, 100],    warn: [50, 110]     },
    spo2:      { ok: [95, 100],    warn: [90, 95]      },
    sleep:     { ok: [7, 9],       warn: [5, 7]        },
    stress:    { ok: [0, 40],      warn: [40, 70]      },
    hydration: { ok: [60, 100],    warn: [40, 60]      },
  };
  const r = ranges[type];
  if (!r) return 'ok';
  if (value >= r.ok[0] && value <= r.ok[1]) return 'ok';
  if (value >= r.warn[0] && value <= r.warn[1]) return 'warn';
  return 'crit';
};

const STATUS_LABELS = { ok: 'Normal', warn: 'Warning', crit: 'Critical' };
const fmtTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const avg = arr => (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1);

/* ────────────────────────────────────────────
   State Management — Context + useReducer
──────────────────────────────────────────── */
const defaultState = {
  vitals:   { temp: 36.6, hr: 72, spo2: 98, sleep: 7.5, stress: 35, hydration: 72 },
  wellness: JSON.parse(localStorage.getItem('wellness_data') || '{"water":6,"exercise":30,"calories":1600,"mood":"Content","energy":70}'),
  weather:  { icon: '☀️', desc: 'Clear Sky', temp: 28, humidity: 42, uv: 7 },
  theme:    localStorage.getItem('app_theme') || 'light',
  chatOpen: false,
  page:     'Dashboard',
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_VITALS':   return { ...state, vitals:   action.payload };
    case 'SET_WELLNESS': return { ...state, wellness: action.payload };
    case 'SET_WEATHER':  return { ...state, weather:  action.payload };
    case 'SET_THEME':    return { ...state, theme:    action.payload };
    case 'SET_CHAT':     return { ...state, chatOpen: action.payload };
    case 'SET_PAGE':     return { ...state, page:     action.payload };
    default: return state;
  }
}

/* ────────────────────────────────────────────
   hooks/useToast.js
──────────────────────────────────────────── */
function useToast() {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const addToast = useCallback((toast) => {
    const id = ++counter.current;
    setToasts(prev => [...prev.slice(-4), { ...toast, id }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5500);
  }, []);

  const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id));
  return { toasts, addToast, removeToast };
}

/* ────────────────────────────────────────────
   components/Loader.js
──────────────────────────────────────────── */
function Loader({ done }) {
  return (
    <div className={`loader-screen ${done ? 'done' : ''}`} role="status" aria-label="Loading application">
      <div className="loader-spinner" />
      <div className="loader-title">WellHer AI</div>
      <div className="loader-sub">Initialising Healthcare Dashboard</div>
      <div className="loader-bar"><div className="loader-fill" /></div>
    </div>
  );
}

/* ────────────────────────────────────────────
   components/Toast.js
──────────────────────────────────────────── */
function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="toast-container" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.level || 'info'}`} role="alert">
          <span className="toast-icon">{t.icon}</span>
          <div>
            <div className="toast-title">{t.title}</div>
            <div className="toast-msg">{t.message}</div>
          </div>
          <button className="toast-close" onClick={() => removeToast(t.id)} aria-label="Dismiss notification">✕</button>
        </div>
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────
   components/SOSModal.js
──────────────────────────────────────────── */
function SOSModal({ onClose, onConfirm }) {
  // Play warning beeps as soon as modal opens
  useEffect(() => {
    SOSSound.start();
    return () => SOSSound.stop(); // stop if modal unmounts without confirming
  }, []);

  const handleCancel = () => {
    SOSSound.stop();
    onClose();
  };

  const handleConfirm = () => {
    // Keep sound running after confirm — App will stop it via stopSOSSound
    onConfirm();
  };

  return (
    <div className="modal-overlay" onClick={handleCancel} role="dialog" aria-modal="true" aria-labelledby="sos-title">
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-icon" style={{ animation: 'sos-icon-pulse 0.6s ease-in-out infinite alternate' }}>🚨</div>
        <div className="modal-title" id="sos-title">Confirm Emergency SOS</div>
        <div className="modal-text">
          This action will immediately alert all your emergency contacts and share your current location.
          Please confirm only in a genuine emergency.
        </div>
        <div style={{ marginBottom: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '.78rem', color: 'var(--red)', fontWeight: 600 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--red)', display: 'inline-block', animation: 'pulse-dot 0.6s ease-in-out infinite' }} />
            Alarm Active
          </span>
        </div>
        <div className="modal-btns">
          <button className="btn btn-secondary" onClick={handleCancel}>Cancel &amp; Stop Alarm</button>
          <button className="btn btn-danger" onClick={handleConfirm}>Send SOS Alert</button>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   components/MetricCard.js
──────────────────────────────────────────── */
function MetricCard({ icon, label, value, unit, type, color, bgColor, grad }) {
  const status = getVitalStatus(type, parseFloat(value));
  const ranges = { temp:[35,40], hr:[40,140], spo2:[85,100], sleep:[0,12], stress:[0,100], hydration:[0,100] };
  const [mn, mx] = ranges[type] || [0, 100];
  const pct = Math.min(Math.max((parseFloat(value) - mn) / (mx - mn) * 100, 0), 100);

  return (
    <div className="card metric-card interactive" role="article" aria-label={`${label}: ${value} ${unit}`}>
      <div className="metric-top">
        <div className="metric-icon" style={{ background: grad || bgColor }}>
          <span role="img" aria-hidden="true">{icon}</span>
        </div>
        <span className={`metric-status ${status}`}>{STATUS_LABELS[status]}</span>
      </div>
      <div>
        <div className="metric-value" style={{ color }}>
          {value}<span className="metric-unit">{unit}</span>
        </div>
        <div className="metric-label">{label}</div>
      </div>
      <div className="metric-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="metric-bar-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }} />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   components/GlowChart.js → CleanChart.js
──────────────────────────────────────────── */
function CleanChart({ id, type, labels, datasets, title, dotColor, height = 190 }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  useEffect(() => {
    if (chartRef.current) chartRef.current.destroy();
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,.05)' : 'rgba(99,102,241,.06)';
    const tickColor = isDark ? '#5a6890' : '#94a3b8';

    chartRef.current = new Chart(canvasRef.current.getContext('2d'), {
      type,
      data: { labels, datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: {
            display: datasets.length > 1,
            labels: { color: tickColor, font: { size: 11, family: 'Inter' }, boxWidth: 12 },
          },
        },
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 11, family: 'Inter' } } },
          y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 11, family: 'Inter' } } },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [labels, datasets, type]);

  return (
    <div className="card chart-card">
      <div className="chart-title">
        <span className="chart-dot" style={{ background: dotColor }} aria-hidden="true" />
        {title}
      </div>
      <div className="chart-wrap" style={{ height }}>
        <canvas ref={canvasRef} id={id} role="img" aria-label={`${title} chart`} />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   components/Sidebar.js
──────────────────────────────────────────── */
const NAV_ITEMS = [
  { id: 'Dashboard', icon: '⊞', label: 'Dashboard'      },
  { id: 'Health',    icon: '♥', label: 'Health Monitor'  },
  { id: 'Tracker',   icon: '◈', label: 'Daily Tracker'   },
  { id: 'Reports',   icon: '▤', label: 'Reports'         },
  { id: 'Safety',    icon: '⚑', label: 'Safety'          },
  { id: 'Profile',   icon: '⊙', label: 'Profile'         },
];

function Sidebar({ page, setPage, theme, toggleTheme, chatOpen, toggleChat }) {
  return (
    <>
      <aside className="sidebar" role="navigation" aria-label="Main navigation">
        <div className="sb-logo">
          <div className="sb-logo-icon" aria-hidden="true">🏥</div>
          <div>
            <div className="sb-logo-text">WellHer AI</div>
            <div className="sb-logo-sub">Healthcare Dashboard</div>
          </div>
        </div>
        <nav className="sb-nav">
          <div className="sb-section-label">Navigation</div>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
              aria-current={page === item.id ? 'page' : undefined}
            >
              <span className="ni" aria-hidden="true">{item.icon}</span>
              <span className="nl">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sb-footer">
          <button className="sb-footer-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '◑'}</span>
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button className="sb-footer-btn teal" onClick={toggleChat} aria-label="Toggle AI assistant">
            <span aria-hidden="true">🤖</span>
            <span>AI Assistant</span>
          </button>
        </div>
      </aside>
      <nav className="mob-nav" role="navigation" aria-label="Mobile navigation">
        {NAV_ITEMS.map(item => (
          <button key={item.id} className={`mob-btn ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)} aria-current={page === item.id ? 'page' : undefined}>
            <span className="ni" aria-hidden="true">{item.icon}</span>
            <span>{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

/* ────────────────────────────────────────────
   components/AIChat.js
──────────────────────────────────────────── */
function AIChat({ open, onClose, vitals }) {
  const [messages, setMessages] = useState([{
    role: 'ai',
    text: 'Good day. I am ARIA, your AI Health Advisor.\n\nI provide clinical-grade analysis of your health metrics and evidence-based recommendations. How may I assist you today?',
    time: fmtTime(),
  }]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping]   = useState(false);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  const sendMessage = async (text) => {
    const msg = (text || inputText).trim();
    if (!msg) return;
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text: msg, time: fmtTime() }]);
    setIsTyping(true);
    try {
      const reply = await AIEngine.chat(msg, vitals);
      setMessages(prev => [...prev, { role: 'ai', text: reply, time: fmtTime() }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: 'I apologise — a system error occurred. Please try again.', time: fmtTime() }]);
    }
    setIsTyping(false);
  };

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Voice input is not supported in this browser.'); return; }
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const r = new SR();
    r.lang = 'en-US'; r.continuous = false; r.interimResults = false;
    r.onresult = e => { setInputText(e.results[0][0].transcript); setListening(false); };
    r.onerror  = () => setListening(false);
    r.onend    = () => setListening(false);
    recognitionRef.current = r; r.start(); setListening(true);
  };

  const renderMessageText = (text) =>
    text.split('\n').map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <span key={i}>
          {parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}
          <br />
        </span>
      );
    });

  const quickPrompts = ['Wellness overview', 'Heart rate analysis', 'Sleep assessment', 'Stress management', 'Hydration status', 'Emergency protocol'];

  return (
    <aside className={`chat-panel ${open ? 'open' : ''}`} role="complementary" aria-label="AI Health Assistant">
      <div className="chat-header">
        <div className="chat-avatar" aria-hidden="true">🤖</div>
        <div>
          <div className="chat-ai-name">ARIA — AI Health Advisor</div>
          <div className="chat-ai-status">
            <span className="badge-live dot" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            Online · Monitoring vitals
          </div>
        </div>
        <button className="chat-close" onClick={onClose} aria-label="Close AI assistant">✕</button>
      </div>

      <div className="chat-messages" role="log" aria-live="polite" aria-label="Conversation">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-msg ${msg.role}`}>
            <div className="msg-avatar" aria-hidden="true">{msg.role === 'ai' ? '🤖' : '👤'}</div>
            <div>
              <div className="msg-bubble">{renderMessageText(msg.text)}</div>
              <div className="msg-time">{msg.time}</div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="chat-msg ai" aria-label="ARIA is typing">
            <div className="msg-avatar" aria-hidden="true">🤖</div>
            <div className="msg-bubble">
              <div className="typing-indicator">
                <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-footer">
        <div className="quick-prompts" role="group" aria-label="Quick prompts">
          {quickPrompts.map(q => (
            <button key={q} className="quick-chip" onClick={() => sendMessage(q)}>{q}</button>
          ))}
        </div>
        <div className="chat-input-row">
          <textarea
            className="chat-textarea" rows={2}
            placeholder="Ask ARIA about your health metrics..."
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            aria-label="Message input"
          />
          <button className={`voice-btn ${listening ? 'listening' : ''}`} onClick={toggleVoice} aria-label={listening ? 'Stop voice input' : 'Start voice input'}>🎤</button>
          <button className="chat-send-btn" onClick={() => sendMessage()} aria-label="Send message">➤</button>
        </div>
      </div>
    </aside>
  );
}

/* ────────────────────────────────────────────
   pages/Dashboard.js
──────────────────────────────────────────── */
function Dashboard({ vitals, weather, addToast, setPage }) {
  const score = AIEngine.computeWellnessScore(vitals);
  const insights = AIEngine.generateInsights(vitals);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hrTrend   = [...Array(6)].map(() => Math.round(62 + Math.random() * 28)).concat(vitals.hr);
  const spo2Trend = [...Array(6)].map(() => +(95 + Math.random() * 5).toFixed(1)).concat(vitals.spo2);
  const scoreColor = score >= 75 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)';
  const r = 52, circ = 2 * Math.PI * r;
  const scoreOffset = circ - (score / 100) * circ;

  return (
    <main>
      {/* Hero Banner */}
      <div className="hero-banner">
        <div>
          <div className="hero-title">Good Morning, Priya 👋</div>
          <div className="hero-sub">Your health is being monitored in real-time · Wellness Score: {score}/100</div>
        </div>
        <div className="hero-right">
          <span className="badge" style={{ background:'rgba(255,255,255,.18)', color:'#fff', border:'1px solid rgba(255,255,255,.3)', backdropFilter:'blur(8px)' }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:'#fff', display:'inline-block', animation:'pulse-dot 1.5s ease-in-out infinite' }}/>
            Live Data
          </span>
          <button className="btn btn-white btn-sm" onClick={() => setPage('Safety')}>🚨 Emergency SOS</button>
        </div>
      </div>

      {/* Weather + Wellness Score */}
      <div className="section">
        <div className="grid-2">
          <div className="card weather-widget interactive">
            <div className="weather-icon" aria-hidden="true">{weather.icon}</div>
            <div>
              <div className="weather-temp">{weather.temp}°C</div>
              <div className="weather-desc">{weather.desc}</div>
              <div className="weather-meta">
                <span className="weather-item">💧 {weather.humidity}% humidity</span>
                <span className="weather-item">☀️ UV Index {weather.uv}</span>
              </div>
            </div>
          </div>
          <div className="card score-wrap interactive">
            <div className="score-ring-pos" style={{ width:130, height:130 }}>
              <svg className="score-ring-svg" width="130" height="130" viewBox="0 0 130 130" role="img" aria-label={`Wellness score: ${score} out of 100`}>
                <circle className="score-ring-track" cx="65" cy="65" r={r} stroke="var(--bg3)" strokeWidth="9" />
                <circle className="score-ring-fill" cx="65" cy="65" r={r} stroke={scoreColor} strokeWidth="9"
                  strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={scoreOffset}
                  style={{ transition: 'stroke-dashoffset 1.3s ease' }} />
              </svg>
              <div className="score-ring-center">
                <span className="score-num" style={{ color: scoreColor }}>{score}</span>
                <span className="score-sub">/ 100</span>
              </div>
            </div>
            <div>
              <div className="score-info-title">Wellness Score</div>
              <div className="score-info-desc">
                {score >= 75 ? '✅ All health indicators are within normal parameters.' : score >= 50 ? '⚠️ Several metrics require monitoring and attention.' : '🚨 Multiple vitals are outside normal ranges.'}
              </div>
              <div style={{ marginTop: 12 }}>
                <span className={`badge ${score >= 75 ? 'badge-live' : score >= 50 ? 'badge-warn' : 'badge-danger'}`}>
                  {score >= 75 ? '● Good Health' : score >= 50 ? '▲ Needs Attention' : '✕ Requires Review'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vital Metrics */}
      <div className="section">
        <div className="section-header">
          <span className="section-title">Live Vital Signs</span>
          <span className="badge badge-info">⟳ Auto-refresh 5s</span>
        </div>
        <div className="grid-auto">
          <MetricCard icon="🌡️" label="Body Temperature" value={vitals.temp} unit="°C"    type="temp"      color="#f59e0b" bgColor="var(--amber-bg)" grad="linear-gradient(135deg,#fef3c7,#fde68a)" />
          <MetricCard icon="❤️" label="Heart Rate"       value={vitals.hr}   unit="BPM"   type="hr"        color="#f43f5e" bgColor="var(--red-bg)"   grad="linear-gradient(135deg,#ffe4e6,#fecdd3)" />
          <MetricCard icon="🫁" label="Oxygen SpO2"      value={vitals.spo2} unit="%"     type="spo2"      color="#0d9488" bgColor="rgba(13,148,136,.1)" grad="linear-gradient(135deg,#ccfbf1,#99f6e4)" />
          <MetricCard icon="🌙" label="Sleep Duration"   value={vitals.sleep} unit="hrs"  type="sleep"     color="#6366f1" bgColor="var(--info-bg)"   grad="linear-gradient(135deg,#ede9fe,#ddd6fe)" />
          <MetricCard icon="⚡" label="Stress Index"     value={vitals.stress} unit="/100" type="stress"   color="#f59e0b" bgColor="var(--amber-bg)" grad="linear-gradient(135deg,#fef3c7,#fde68a)" />
          <MetricCard icon="💧" label="Hydration"        value={vitals.hydration} unit="%" type="hydration" color="#06b6d4" bgColor="rgba(6,182,212,.1)" grad="linear-gradient(135deg,#cffafe,#a5f3fc)" />
        </div>
      </div>

      {/* AI Insights */}
      <div className="section">
        <div className="section-header">
          <span className="section-title">🤖 AI Clinical Insights</span>
        </div>
        <div className="card">
          {insights.map((ins, i) => (
            <div key={i} className="insight-item">
              <div className={`insight-icon-wrap ${ins.level}`} aria-hidden="true">
                {ins.level === 'ok' ? '✅' : ins.level === 'warn' ? '⚠️' : '🚨'}
              </div>
              <div style={{ flex: 1 }}>
                <div className="insight-title">{ins.title}</div>
                <div className="insight-text">{ins.text}</div>
                <span className="insight-tag" style={{
                  background: ins.level === 'ok' ? 'var(--green-bg)' : ins.level === 'warn' ? 'var(--amber-bg)' : 'var(--red-bg)',
                  color: ins.level === 'ok' ? 'var(--green)' : ins.level === 'warn' ? 'var(--amber)' : 'var(--red)',
                  border: `1px solid ${ins.level === 'ok' ? 'var(--green-bdr)' : ins.level === 'warn' ? 'var(--amber-bdr)' : 'var(--red-bdr)'}`,
                }}>{ins.tag}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="section">
        <div className="section-header"><span className="section-title">📊 Trend Analysis</span></div>
        <div className="grid-charts">
          <CleanChart id="dash-hr" type="line" title="Heart Rate — 7 Days" dotColor="#f43f5e" labels={days}
            datasets={[{ label: 'BPM', data: hrTrend, borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,.08)', tension: .4, fill: true, pointBackgroundColor: '#f43f5e', pointRadius: 4, borderWidth: 2 }]} />
          <CleanChart id="dash-spo2" type="line" title="Oxygen Saturation — 7 Days" dotColor="#0d9488" labels={days}
            datasets={[{ label: '%', data: spo2Trend, borderColor: '#0d9488', backgroundColor: 'rgba(13,148,136,.08)', tension: .4, fill: true, pointBackgroundColor: '#0d9488', pointRadius: 4, borderWidth: 2 }]} />
        </div>
      </div>
    </main>
  );
}

/* ────────────────────────────────────────────
   pages/HealthMonitor.js
──────────────────────────────────────────── */
function HealthMonitor({ vitals }) {
  const hours = Array.from({ length: 10 }, (_, i) => `${8 + i}:00`);
  const mkDataset = (base, range, color) => ({
    data: hours.map(() => +(base + (Math.random() - .5) * range).toFixed(1)),
    borderColor: color, backgroundColor: `${color}12`, tension: .4, fill: true,
    pointBackgroundColor: color, pointRadius: 3, borderWidth: 2,
  });

  return (
    <main>
      <div className="topbar">
        <div>
          <h1 className="page-title">Health Monitor</h1>
          <p className="page-subtitle">Continuous biometric stream — simulated wearable data</p>
        </div>
        <span className="badge badge-live"><span className="dot" />Streaming</span>
      </div>
      <div className="section">
        <div className="section-title" style={{ marginBottom: 14 }}>Current Readings</div>
        <div className="grid-auto">
          <MetricCard icon="🌡️" label="Body Temperature" value={vitals.temp} unit="°C"    type="temp"      color="#f59e0b" bgColor="var(--amber-bg)" grad="linear-gradient(135deg,#fef3c7,#fde68a)" />
          <MetricCard icon="❤️" label="Heart Rate"       value={vitals.hr}   unit="BPM"   type="hr"        color="#f43f5e" bgColor="var(--red-bg)"   grad="linear-gradient(135deg,#ffe4e6,#fecdd3)" />
          <MetricCard icon="🫁" label="SpO2"             value={vitals.spo2} unit="%"     type="spo2"      color="#0d9488" bgColor="rgba(13,148,136,.1)" grad="linear-gradient(135deg,#ccfbf1,#99f6e4)" />
          <MetricCard icon="🌙" label="Sleep"            value={vitals.sleep} unit="hrs"  type="sleep"     color="#6366f1" bgColor="var(--info-bg)"   grad="linear-gradient(135deg,#ede9fe,#ddd6fe)" />
          <MetricCard icon="⚡" label="Stress"           value={vitals.stress} unit="/100" type="stress"   color="#f59e0b" bgColor="var(--amber-bg)" grad="linear-gradient(135deg,#fef3c7,#fde68a)" />
          <MetricCard icon="💧" label="Hydration"        value={vitals.hydration} unit="%" type="hydration" color="#06b6d4" bgColor="rgba(6,182,212,.1)" grad="linear-gradient(135deg,#cffafe,#a5f3fc)" />
        </div>
      </div>
      <div className="section">
        <div className="section-title" style={{ marginBottom: 14 }}>Today's Biometric Stream</div>
        <div className="grid-charts">
          <CleanChart id="m-hr"   type="line" title="Heart Rate — Today"        dotColor="var(--red)"      labels={hours} datasets={[{ label: 'BPM',   ...mkDataset(vitals.hr,    18, '#ef4444') }]} />
          <CleanChart id="m-temp" type="line" title="Body Temperature — Today"  dotColor="var(--amber)"    labels={hours} datasets={[{ label: '°C',    ...mkDataset(vitals.temp,   .8, '#f59e0b') }]} />
          <CleanChart id="m-spo2" type="line" title="SpO2 — Today"              dotColor="var(--teal)"     labels={hours} datasets={[{ label: '%',     ...mkDataset(vitals.spo2,    4, '#0f9d9d') }]} />
          <CleanChart id="m-str"  type="line" title="Stress Index — Today"      dotColor="var(--indigo-lt)" labels={hours} datasets={[{ label: 'Level', ...mkDataset(vitals.stress, 25, '#6366f1') }]} />
        </div>
      </div>
    </main>
  );
}

/* ────────────────────────────────────────────
   pages/Tracker.js
──────────────────────────────────────────── */
function Tracker({ wellness, setWellness, addToast }) {
  const [form, setForm] = useState({ ...wellness });
  const moods = ['Content', 'Happy', 'Stressed', 'Fatigued', 'Energetic', 'Calm', 'Anxious', 'Motivated'];

  const handleSave = () => {
    setWellness(form);
    localStorage.setItem('wellness_data', JSON.stringify(form));
    addToast({ level: 'ok', icon: '✓', title: 'Log Saved', message: 'Daily wellness data has been recorded.' });
  };

  const SliderField = ({ label, field, min, max, unit, color }) => (
    <div className="field-group">
      <div className="field-label">
        <span>{label}</span>
        <span className="field-val">{form[field]} {unit}</span>
      </div>
      <input type="range" className="range-input" min={min} max={max} value={form[field]}
        style={{ background: `linear-gradient(90deg, ${color} ${((form[field]-min)/(max-min))*100}%, var(--bg3) 0%)` }}
        onChange={e => setForm({ ...form, [field]: +e.target.value })}
        aria-label={`${label}: ${form[field]} ${unit}`} />
    </div>
  );

  const ProgressItem = ({ label, value, max, color }) => (
    <div className="progress-wrap">
      <div className="progress-label">
        <span>{label}</span>
        <span className="progress-val">{value} / {max}</span>
      </div>
      <div className="progress-bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div className="progress-fill" style={{ width: `${Math.min((value/max)*100,100)}%`, background: color }} />
      </div>
    </div>
  );

  return (
    <main>
      <div className="topbar">
        <div>
          <h1 className="page-title">Daily Wellness Tracker</h1>
          <p className="page-subtitle">Log your daily health activities — data stored locally</p>
        </div>
      </div>
      <div className="grid-2">
        <div className="card card-pad-lg">
          <div className="section-title" style={{ marginBottom: 18 }}>Activity Log</div>
          <SliderField label="💧 Water Intake"      field="water"    min={0} max={15}   unit="glasses" color="#06b6d4" />
          <SliderField label="🏃 Exercise Duration" field="exercise" min={0} max={120}  unit="min"     color="#10b981" />
          <SliderField label="🍎 Calories Consumed" field="calories" min={500} max={4000} unit="kcal"  color="#f43f5e" />
          <SliderField label="⚡ Energy Level"      field="energy"   min={0} max={100}  unit="%"       color="#6366f1" />
          <div className="field-group">
            <div className="field-label"><span>Mood Assessment</span></div>
            <div className="mood-grid" role="group" aria-label="Select mood">
              {moods.map(m => (
                <button key={m} className={`mood-chip ${form.mood === m ? 'selected' : ''}`}
                  onClick={() => setForm({ ...form, mood: m })} aria-pressed={form.mood === m}>{m}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary btn-full" onClick={handleSave}>Save Daily Log</button>
        </div>

        <div className="card card-pad-lg">
          <div className="section-title" style={{ marginBottom: 18 }}>Progress Summary</div>
          <ProgressItem label="💧 Water Intake"   value={form.water}    max={10}   color="#06b6d4" />
          <ProgressItem label="🏃 Exercise"       value={form.exercise} max={60}   color="#10b981" />
          <ProgressItem label="🍎 Caloric Intake" value={form.calories} max={2000} color="#f43f5e" />
          <ProgressItem label="⚡ Energy Level"   value={form.energy}   max={100}  color="#6366f1" />
          <div className="divider" />
          <div style={{ padding: '14px 16px', background: 'var(--bg2)', borderRadius: 'var(--r2)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '.72rem', fontWeight: 600, color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 6 }}>Current Mood</div>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--txt)' }}>{form.mood || '—'}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 14 }}>
            {[['💧', form.water, 'Glasses', 'var(--cyan)'], ['🏃', `${form.exercise}m`, 'Exercise', 'var(--teal)'], ['🍎', form.calories, 'kcal', 'var(--indigo-lt)']].map(([ico, val, lbl, col]) => (
              <div key={lbl} style={{ background: 'var(--bg2)', borderRadius: 'var(--r2)', padding: '12px 8px', textAlign: 'center', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '1.2rem', marginBottom: 4 }}>{ico}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: col }}>{val}</div>
                <div style={{ fontSize: '.68rem', color: 'var(--txt3)', fontWeight: 500 }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

/* ────────────────────────────────────────────
   pages/Reports.js
──────────────────────────────────────────── */
function Reports({ vitals }) {
  const [period, setPeriod] = useState('weekly');
  const weekLabels  = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const labels = period === 'weekly' ? weekLabels : monthLabels;
  const mkData = (base, range) => labels.map(() => +(base + (Math.random() - .5) * range).toFixed(1));
  const hrData    = [...mkData(72, 20).slice(0, -1), vitals.hr];
  const sleepData = [...mkData(7.2, 2.5).slice(0, -1), vitals.sleep];
  const waterData = mkData(6.5, 3);
  const stressData = [...mkData(40, 35).slice(0, -1), vitals.stress];
  const score = AIEngine.computeWellnessScore(vitals);

  return (
    <main>
      <div className="topbar">
        <div>
          <h1 className="page-title">Health Reports</h1>
          <p className="page-subtitle">Trend analysis and AI-generated health predictions</p>
        </div>
      </div>

      <div className="tab-row" role="tablist">
        <button className={`tab-btn ${period === 'weekly' ? 'active' : ''}`} onClick={() => setPeriod('weekly')} role="tab" aria-selected={period === 'weekly'}>Weekly</button>
        <button className={`tab-btn ${period === 'monthly' ? 'active' : ''}`} onClick={() => setPeriod('monthly')} role="tab" aria-selected={period === 'monthly'}>Monthly</button>
      </div>

      <div className="stat-grid">
        {[
          ['Avg Heart Rate', `${avg(hrData)} BPM`, '#f43f5e'],
          ['Avg Sleep',      `${avg(sleepData)} hrs`, '#6366f1'],
          ['Avg Water',      `${avg(waterData)} gl`,  '#06b6d4'],
          ['Avg Stress',     `${avg(stressData)}/100`, '#f59e0b'],
          ['Wellness Score', `${score}/100`,           '#10b981'],
        ].map(([lbl, val, col]) => (
          <div key={lbl} className="card stat-card">
            <div className="stat-value" style={{ color: col }}>{val}</div>
            <div className="stat-label">{lbl}</div>
          </div>
        ))}
      </div>

      <div className="grid-charts">
        <CleanChart id={`r-hr-${period}`}    type="line" title="Heart Rate Trend"        dotColor="#f43f5e"  labels={labels} datasets={[{ label: 'BPM',     data: hrData,    borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,.07)',  tension: .4, fill: true, pointBackgroundColor: '#f43f5e', pointRadius: 4, borderWidth: 2 }]} />
        <CleanChart id={`r-slp-${period}`}   type="line" title="Sleep Duration Trend"    dotColor="#6366f1"  labels={labels} datasets={[{ label: 'Hours',   data: sleepData, borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,.07)', tension: .4, fill: true, pointBackgroundColor: '#6366f1', pointRadius: 4, borderWidth: 2 }]} />
        <CleanChart id={`r-wat-${period}`}   type="bar"  title="Water Intake Trend"      dotColor="#06b6d4"  labels={labels} datasets={[{ label: 'Glasses', data: waterData,  backgroundColor: labels.map((_, i) => `hsla(${185 + i * 8}, 75%, 50%, .75)`), borderRadius: 6 }]} />
        <CleanChart id={`r-str-${period}`}   type="line" title="Stress Index Trend"      dotColor="#f59e0b"  labels={labels} datasets={[{ label: 'Level',   data: stressData, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,.07)', tension: .4, fill: true, pointBackgroundColor: '#f59e0b', pointRadius: 4, borderWidth: 2 }]} />
      </div>

      <div className="section" style={{ marginTop: 8 }}>
        <div className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <div className="section-title">AI Predictive Analysis</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 0 }}>
            {[
              { icon: '📈', title: 'Cardiovascular Trend', text: `Average heart rate of ${avg(hrData)} BPM over this period. ${parseFloat(avg(hrData)) > 80 ? 'Mildly elevated. Recommend 150 minutes of moderate aerobic activity per week.' : 'Within healthy range. Maintain current activity levels.'}` },
              { icon: '😴', title: 'Sleep Pattern Analysis', text: `Average sleep duration of ${avg(sleepData)} hours. ${parseFloat(avg(sleepData)) < 7 ? 'Below the recommended 7–9 hours. Establish a consistent sleep schedule and limit screen exposure before bedtime.' : 'Meets recommended guidelines. Consistent sleep supports recovery and hormonal balance.'}` },
              { icon: '⚡', title: 'Stress Index Analysis', text: `Average stress index of ${avg(stressData)}/100. ${parseFloat(avg(stressData)) > 50 ? 'Elevated. Evidence suggests structured mindfulness practice (10 min/day) can reduce stress indices by 20–30%.' : 'Within manageable range. Continue current stress management practices.'}` },
              { icon: '🔮', title: 'Wellness Forecast', text: `Based on current trends, your wellness score is projected to ${score > 70 ? 'remain stable or improve with continued adherence to health goals' : 'improve by approximately 10–15% with consistent hydration, sleep, and stress management this week'}.` },
            ].map((item, i) => (
              <div key={i} className="insight-item">
                <div style={{ fontSize: '1.2rem', flexShrink: 0, marginTop: 2 }}>{item.icon}</div>
                <div>
                  <div className="insight-title">{item.title}</div>
                  <div className="insight-text">{item.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

/* ────────────────────────────────────────────
   pages/Safety.js
──────────────────────────────────────────── */
function Safety({ onSOS, addToast }) {
  const [isSafe, setIsSafe]       = useState(true);
  const [sharing, setSharing]     = useState(false);
  const [expanded, setExpanded]   = useState(null); // which contact is expanded
  const [mapView, setMapView]     = useState('satellite'); // 'satellite' | 'street'
  const [coords, setCoords]       = useState({ lat: 28.6139, lng: 77.2090, city: 'New Delhi', country: 'India' });
  const [locating, setLocating]   = useState(false);

  const emergencyContacts = [
    { initials: 'M', name: 'Mother',      phone: '+91 98765 00001', relation: 'Family',   email: 'mother@example.com',  note: 'Primary emergency contact. Available 24/7.' },
    { initials: 'S', name: 'Sister',      phone: '+91 98765 00002', relation: 'Family',   email: 'sister@example.com',  note: 'Lives nearby. Can reach in 10 minutes.' },
    { initials: 'D', name: 'Dr. Sharma',  phone: '+91 98765 00003', relation: 'Doctor',   email: 'dr.sharma@clinic.com',note: 'Personal physician. Available Mon–Sat 9am–6pm.' },
    { initials: 'F', name: 'Best Friend', phone: '+91 98765 00004', relation: 'Friend',   email: 'friend@example.com',  note: 'Trusted friend. Knows your medical history.' },
  ];

  // Try to get real GPS location
  const getLiveLocation = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          setCoords({ lat: pos.coords.latitude.toFixed(4), lng: pos.coords.longitude.toFixed(4), city: 'Your Location', country: '' });
          setLocating(false);
          addToast({ level: 'ok', icon: '📍', title: 'Location Acquired', message: `GPS: ${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E` });
        },
        () => {
          setLocating(false);
          addToast({ level: 'warn', icon: '📍', title: 'GPS Unavailable', message: 'Using default location. Enable location permissions for live GPS.' });
        },
        { timeout: 8000, enableHighAccuracy: true }
      );
    } else {
      setLocating(false);
      addToast({ level: 'warn', icon: '📍', title: 'Not Supported', message: 'Geolocation is not supported in this browser.' });
    }
  };

  const handleShareToggle = () => {
    if (!sharing) getLiveLocation();
    setSharing(s => !s);
    addToast({
      level: sharing ? 'warn' : 'ok',
      icon: sharing ? '📍' : '📡',
      title: sharing ? 'Location Sharing Stopped' : 'Location Sharing Active',
      message: sharing ? 'Emergency contacts can no longer view your location.' : 'Your live location is now visible to emergency contacts.',
    });
  };

  // Build Google Maps satellite embed URL
  const mapSrc = mapView === 'satellite'
    ? `https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=16&t=k&output=embed&hl=en`
    : `https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=16&t=m&output=embed&hl=en`;

  const relationColor = { Family: '#6366f1', Doctor: '#0d9488', Friend: '#f59e0b' };

  return (
    <main>
      <div className="topbar">
        <div>
          <h1 className="page-title">Safety Module</h1>
          <p className="page-subtitle">Emergency response · live location · trusted contacts</p>
        </div>
      </div>

      <div className="grid-2">
        {/* SOS Panel */}
        <div className="card card-pad-lg sos-card-wrap" style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16 }}>
          <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '1px' }}>🚨 Emergency SOS</div>
          <div className="sos-button-wrap">
            <button className="sos-button" onClick={onSOS} aria-label="Activate emergency SOS">
              <span className="sos-label">SOS</span>
              <span className="sos-sub">TAP TO ALERT</span>
            </button>
          </div>
          <p style={{ fontSize: '.8rem', color: 'var(--txt3)', textAlign: 'center', lineHeight: 1.6 }}>
            Activating SOS plays an ambulance siren, alerts all contacts, and shares your live GPS location.
          </p>
          <div className="divider" />
          <div className="safe-toggle-row">
            <button className={`toggle-switch ${isSafe ? 'on' : 'off'}`} onClick={() => setIsSafe(s => !s)} aria-pressed={isSafe}>
              <div className="toggle-knob" />
            </button>
            <span className={`toggle-label ${isSafe ? 'on' : 'off'}`}>
              {isSafe ? '● I Am Safe' : '✕ Status: Unsafe — Alert Active'}
            </span>
          </div>
        </div>

        {/* Expandable Emergency Contacts */}
        <div className="card card-pad-lg">
          <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 14 }}>
            📞 Emergency Contacts
          </div>
          {emergencyContacts.map((c, i) => (
            <div key={c.name} style={{ borderBottom: i < emergencyContacts.length - 1 ? '1px solid var(--border)' : 'none' }}>
              {/* Contact header row — always visible */}
              <div
                className="contact-row"
                style={{ cursor: 'pointer', borderBottom: 'none', paddingBottom: expanded === i ? 4 : 13 }}
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <div className="contact-avatar" style={{ background: `linear-gradient(135deg, ${relationColor[c.relation] || '#6366f1'}, #8b5cf6)` }}>
                  {c.initials}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="contact-name">{c.name}</div>
                  <div className="contact-phone">{c.phone}</div>
                </div>
                <span style={{ fontSize: '.68rem', fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: `${relationColor[c.relation]}18`, color: relationColor[c.relation] || 'var(--primary)', marginRight: 8 }}>
                  {c.relation}
                </span>
                <span style={{ color: 'var(--txt3)', fontSize: '.85rem', transition: 'transform .2s', display: 'inline-block', transform: expanded === i ? 'rotate(180deg)' : 'rotate(0deg)' }}>▾</span>
              </div>

              {/* Expanded panel */}
              {expanded === i && (
                <div style={{ padding: '10px 0 16px 52px', display: 'flex', flexDirection: 'column', gap: 10, animation: 'expand-in .2s ease' }}>
                  <div style={{ fontSize: '.78rem', color: 'var(--txt3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    ✉️ <span>{c.email}</span>
                  </div>
                  <div style={{ fontSize: '.78rem', color: 'var(--txt2)', background: 'rgba(0,0,0,.12)', borderRadius: 8, padding: '8px 12px', lineHeight: 1.5 }}>
                    📝 {c.note}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-outline btn-sm" onClick={() => addToast({ level: 'info', icon: '📞', title: `Calling ${c.name}`, message: `Dialling ${c.phone}...` })}>
                      📞 Call
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => addToast({ level: 'info', icon: '💬', title: `SMS to ${c.name}`, message: 'Sending emergency SMS with your location...' })}>
                      💬 SMS
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => addToast({ level: 'info', icon: '📡', title: `Location sent to ${c.name}`, message: 'Your live location has been shared.' })}>
                      📡 Share Location
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Satellite Map + Guidelines */}
      <div className="grid-2" style={{ marginTop: 16 }}>
        {/* Live Location with real satellite map */}
        <div className="card card-pad-lg">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              📍 Live Location
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                onClick={() => setMapView('satellite')}
                style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: '.7rem', fontWeight: 600, cursor: 'pointer', background: mapView === 'satellite' ? 'var(--primary)' : 'transparent', color: mapView === 'satellite' ? '#fff' : 'var(--txt3)', transition: 'all .18s' }}
              >🛰 Satellite</button>
              <button
                onClick={() => setMapView('street')}
                style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: '.7rem', fontWeight: 600, cursor: 'pointer', background: mapView === 'street' ? 'var(--primary)' : 'transparent', color: mapView === 'street' ? '#fff' : 'var(--txt3)', transition: 'all .18s' }}
              >🗺 Street</button>
              <button
                onClick={getLiveLocation}
                disabled={locating}
                style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: '.7rem', fontWeight: 600, cursor: 'pointer', background: 'transparent', color: 'var(--txt3)', transition: 'all .18s' }}
              >{locating ? '⟳ Locating...' : '🎯 My GPS'}</button>
            </div>
          </div>

          {/* Google Maps satellite embed */}
          <div style={{ borderRadius: 'var(--r2)', overflow: 'hidden', border: '1px solid var(--border)', height: 260, position: 'relative' }}>
            <iframe
              title="Live Location Map"
              width="100%" height="100%"
              style={{ border: 'none', display: 'block' }}
              src={mapSrc}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            {sharing && (
              <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(244,63,94,.9)', color: '#fff', borderRadius: 20, padding: '4px 12px', fontSize: '.7rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, backdropFilter: 'blur(4px)' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', animation: 'pulse-dot 1s infinite', display: 'inline-block' }} />
                LIVE SHARING
              </div>
            )}
          </div>

          <div className="map-info-bar" style={{ marginTop: 10 }}>
            <span>📌 {coords.lat}° N, {coords.lng}° E — {coords.city}{coords.country ? `, ${coords.country}` : ''}</span>
            {sharing && <span className="badge badge-live" style={{ marginLeft: 8 }}><span className="dot" />Live</span>}
          </div>
          <button className={`btn btn-full mt-12 ${sharing ? 'btn-danger' : 'btn-primary'}`} onClick={handleShareToggle}>
            {sharing ? '■ Stop Sharing Location' : '📡 Share Live Location'}
          </button>
        </div>

        {/* Safety Guidelines */}
        <div className="card card-pad-lg">
          <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 14 }}>⚡ Safety Guidelines</div>
          {[
            ['🌙', 'Share your location when travelling after dark'],
            ['🔋', 'Maintain device charge above 20% at all times'],
            ['📱', 'Review and update emergency contacts regularly'],
            ['🚶', 'Use well-lit, populated routes when travelling alone'],
            ['📞', 'Check in with a trusted contact every two hours'],
            ['🔔', 'Ensure all health alert notifications are enabled'],
            ['🏥', 'Identify the nearest medical facility to your location'],
            ['🛰', 'Enable GPS for accurate live location sharing'],
          ].map(([icon, tip]) => (
            <div key={tip} style={{ display: 'flex', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--border)', fontSize: '.82rem', color: 'var(--txt2)', alignItems: 'flex-start' }}>
              <span style={{ flexShrink: 0 }}>{icon}</span><span>{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

/* ────────────────────────────────────────────
   pages/Profile.js
──────────────────────────────────────────── */
function Profile({ addToast }) {
  const saved = JSON.parse(localStorage.getItem('user_profile') || '{}');
  const [profile, setProfile] = useState({
    name:      saved.name      || 'Priya Sharma',
    age:       saved.age       || '28',
    blood:     saved.blood     || 'B+',
    weight:    saved.weight    || '58',
    height:    saved.height    || '162',
    email:     saved.email     || 'priya@example.com',
    phone:     saved.phone     || '+91 98765 43210',
    condition: saved.condition || 'None',
  });

  const bmi = (parseFloat(profile.weight) / Math.pow(parseFloat(profile.height) / 100, 2)).toFixed(1);

  const handleSave = () => {
    localStorage.setItem('user_profile', JSON.stringify(profile));
    addToast({ level: 'ok', icon: '✓', title: 'Profile Updated', message: 'Your health profile has been saved successfully.' });
  };

  const Field = ({ label, field, type = 'text' }) => (
    <div className="field-group">
      <div className="field-label"><span>{label}</span></div>
      {field === 'blood' ? (
        <select className="select-input" value={profile[field]} onChange={e => setProfile({ ...profile, [field]: e.target.value })} aria-label={label}>
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => <option key={b}>{b}</option>)}
        </select>
      ) : (
        <input className="text-input" type={type} value={profile[field]} onChange={e => setProfile({ ...profile, [field]: e.target.value })} aria-label={label} />
      )}
    </div>
  );

  return (
    <main>
      <div className="topbar">
        <div>
          <h1 className="page-title">Patient Profile</h1>
          <p className="page-subtitle">Personal health identity and biometric baseline</p>
        </div>
      </div>
      <div className="profile-layout">
        <div className="card profile-id-card">
          <div className="profile-avatar" aria-hidden="true">👩</div>
          <div className="profile-name">{profile.name}</div>
          <div className="profile-role">Age {profile.age} · Blood Group {profile.blood}</div>
          <div className="profile-stats">
            <div style={{ textAlign: 'center' }}><div className="pstat-val">{profile.weight} kg</div><div className="pstat-lbl">Weight</div></div>
            <div style={{ textAlign: 'center' }}><div className="pstat-val">{profile.height} cm</div><div className="pstat-lbl">Height</div></div>
            <div style={{ textAlign: 'center' }}><div className="pstat-val">{bmi}</div><div className="pstat-lbl">BMI</div></div>
          </div>
          <div className="divider" />
          <div style={{ width: '100%', textAlign: 'left' }}>
            <div style={{ fontSize: '.72rem', fontWeight: 600, color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 5 }}>Medical Condition</div>
            <div style={{ fontSize: '.875rem', color: 'var(--txt)' }}>{profile.condition}</div>
          </div>
        </div>

        <div className="card card-pad-lg">
          <div style={{ fontSize: '.78rem', fontWeight: 600, color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 18 }}>Edit Profile</div>
          <div className="form-row"><Field label="Full Name" field="name" /><Field label="Age" field="age" type="number" /></div>
          <div className="form-row"><Field label="Blood Group" field="blood" /><Field label="Weight (kg)" field="weight" type="number" /></div>
          <div className="form-row"><Field label="Height (cm)" field="height" type="number" /><Field label="Email Address" field="email" type="email" /></div>
          <div className="form-row"><Field label="Phone Number" field="phone" /><Field label="Medical Condition" field="condition" /></div>
          <button className="btn btn-primary btn-full" onClick={handleSave}>Save Profile</button>
        </div>
      </div>
    </main>
  );
}

/* ────────────────────────────────────────────
   App.js — Root Component
──────────────────────────────────────────── */
function App() {
  const [state, dispatch] = useReducer(appReducer, defaultState);
  const { vitals, wellness, weather, theme, chatOpen, page } = state;
  const [appLoaded, setAppLoaded] = useState(false);
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const sosStopTimer = useRef(null);
  const { toasts, addToast, removeToast } = useToast();

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  // Loader
  useEffect(() => { setTimeout(() => setAppLoaded(true), 2800); }, []);

  // Fetch initial API data
  useEffect(() => {
    HealthAPI.fetchWeather().then(w => dispatch({ type: 'SET_WEATHER', payload: w }));
  }, []);

  // Live vitals stream — every 5 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      const newVitals = await HealthAPI.fetchVitals();
      dispatch({ type: 'SET_VITALS', payload: newVitals });

      // Smart clinical alerts
      const hrStatus   = getVitalStatus('hr',        newVitals.hr);
      const tempStatus = getVitalStatus('temp',       newVitals.temp);
      const spo2Status = getVitalStatus('spo2',       newVitals.spo2);
      const strStatus  = getVitalStatus('stress',     newVitals.stress);
      const hydStatus  = getVitalStatus('hydration',  newVitals.hydration);

      if (hrStatus === 'crit')   addToast({ level: 'crit', icon: '🚨', title: 'Critical Heart Rate',       message: `${newVitals.hr} BPM — seek immediate medical attention.` });
      else if (hrStatus === 'warn') addToast({ level: 'warn', icon: '⚠', title: 'Elevated Heart Rate',     message: `${newVitals.hr} BPM — monitor closely and reduce exertion.` });
      if (tempStatus === 'crit') addToast({ level: 'crit', icon: '🌡️', title: 'Elevated Temperature',     message: `${newVitals.temp}°C — febrile state detected. Rest and hydrate.` });
      if (spo2Status !== 'ok')   addToast({ level: 'warn', icon: '◎',  title: 'Reduced Oxygen Saturation', message: `SpO2 at ${newVitals.spo2}% — practise deep breathing.` });
      if (strStatus === 'crit')  addToast({ level: 'info', icon: '🧠', title: 'High Stress Index',         message: `Stress at ${newVitals.stress}/100 — structured relaxation recommended.` });
      if (hydStatus === 'warn')  addToast({ level: 'warn', icon: '💧', title: 'Hydration Alert',           message: `Hydration at ${newVitals.hydration}% — increase fluid intake.` });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSOSConfirm = () => {
    setShowSOSModal(false);
    setSosActive(true);
    // Keep alarm running for 30 seconds after confirm, then auto-stop
    if (sosStopTimer.current) clearTimeout(sosStopTimer.current);
    sosStopTimer.current = setTimeout(() => {
      SOSSound.stop();
      setSosActive(false);
    }, 30000);
    addToast({ level: 'crit', icon: '🚨', title: 'SOS Alert Sent', message: 'All emergency contacts have been notified with your location.' });
  };

  const handleStopAlarm = () => {
    SOSSound.stop();
    setSosActive(false);
    if (sosStopTimer.current) clearTimeout(sosStopTimer.current);
    addToast({ level: 'ok', icon: '✓', title: 'Alarm Stopped', message: 'SOS alarm has been deactivated.' });
  };

  const renderPage = () => {
    switch (page) {
      case 'Dashboard': return <Dashboard vitals={vitals} weather={weather} addToast={addToast} setPage={p => dispatch({ type: 'SET_PAGE', payload: p })} />;
      case 'Health':    return <HealthMonitor vitals={vitals} />;
      case 'Tracker':   return <Tracker wellness={wellness} setWellness={w => dispatch({ type: 'SET_WELLNESS', payload: w })} addToast={addToast} />;
      case 'Reports':   return <Reports vitals={vitals} />;
      case 'Safety':    return <Safety onSOS={() => setShowSOSModal(true)} addToast={addToast} />;
      case 'Profile':   return <Profile addToast={addToast} />;
      default:          return <Dashboard vitals={vitals} weather={weather} addToast={addToast} setPage={p => dispatch({ type: 'SET_PAGE', payload: p })} />;
    }
  };

  return (
    <>
      <Loader done={appLoaded} />

      {/* Persistent SOS alarm banner */}
      {sosActive && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9998,
          background: 'linear-gradient(90deg, #b91c1c, #f43f5e, #b91c1c)',
          backgroundSize: '200% 100%',
          animation: 'sos-banner-slide 1.5s linear infinite',
          color: '#fff', padding: '10px 20px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 4px 20px rgba(244,63,94,.5)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: '.9rem' }}>
            <span style={{ fontSize: '1.2rem', animation: 'pulse-dot .6s ease-in-out infinite' }}>🚨</span>
            SOS ALARM ACTIVE — Emergency contacts have been alerted
          </div>
          <button onClick={handleStopAlarm} style={{
            background: 'rgba(255,255,255,.2)', border: '1px solid rgba(255,255,255,.4)',
            color: '#fff', borderRadius: 8, padding: '6px 16px',
            fontWeight: 700, fontSize: '.82rem', cursor: 'pointer',
            backdropFilter: 'blur(4px)',
          }}>
            ■ Stop Alarm
          </button>
        </div>
      )}

      <div className="app-layout" style={sosActive ? { marginTop: 44 } : {}}>
        <Sidebar
          page={page}
          setPage={p => dispatch({ type: 'SET_PAGE', payload: p })}
          theme={theme}
          toggleTheme={() => dispatch({ type: 'SET_THEME', payload: theme === 'dark' ? 'light' : 'dark' })}
          chatOpen={chatOpen}
          toggleChat={() => dispatch({ type: 'SET_CHAT', payload: !chatOpen })}
        />
        <div className={`main-area ${chatOpen ? 'chat-open' : ''}`}>
          {renderPage()}
        </div>
        <AIChat open={chatOpen} onClose={() => dispatch({ type: 'SET_CHAT', payload: false })} vitals={vitals} />
      </div>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      {showSOSModal && <SOSModal onClose={() => setShowSOSModal(false)} onConfirm={handleSOSConfirm} />}
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
