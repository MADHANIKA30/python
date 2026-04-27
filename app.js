/* ============================================================
   CyberGuard AI — Frontend JavaScript
   Handles: Chatbot UI, Simulations, Charts, Threat Feed, Clock
============================================================ */

// ── NAVIGATION ─────────────────────────────────────────────
function showSection(name, el) {
  // Hide all sections
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  // Remove active from all nav links
  document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
  // Show the selected section
  document.getElementById('section-' + name).classList.add('active');
  // Mark nav link active
  if (el) el.classList.add('active');
  // Update breadcrumb
  const titles = {
    home: 'Overview', education: 'Cyber Education',
    simulation: 'Attack Simulation', chatbot: 'AI Chatbot', threats: 'Threat Feed'
  };
  document.getElementById('breadcrumb').textContent = titles[name] || name;
  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ── CLOCK ──────────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  document.getElementById('topbar-time').textContent =
    now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();

// ── LOAD STATS FROM BACKEND ────────────────────────────────
async function loadStats() {
  try {
    const res = await fetch('/stats');
    const data = await res.json();
    document.getElementById('stat-threats').textContent = data.threats_blocked.toLocaleString();
    document.getElementById('stat-phishing').textContent = data.phishing_detected;
    document.getElementById('stat-alerts').textContent = data.alerts_today;
    document.getElementById('stat-safety').innerHTML = data.safety_score + '<span style="font-size:1rem">%</span>';

    // Update threat level badge color based on alerts
    const badge = document.getElementById('threat-level-badge');
    const txt   = document.getElementById('tl-text');
    const dot   = badge.querySelector('.tl-dot');
    if (data.alerts_today > 20) {
      badge.style.background = 'rgba(255,71,87,0.1)';
      badge.style.borderColor = 'rgba(255,71,87,0.3)';
      badge.style.color = '#ff4757';
      dot.style.background = '#ff4757';
      txt.textContent = 'Threat Level: HIGH';
    } else if (data.alerts_today > 14) {
      badge.style.background = 'rgba(255,165,2,0.1)';
      badge.style.borderColor = 'rgba(255,165,2,0.3)';
      badge.style.color = '#ffa502';
      dot.style.background = '#ffa502';
      txt.textContent = 'Threat Level: MEDIUM';
    }
  } catch (e) {
    console.log('Stats fetch failed — backend may not be running');
  }
}
loadStats();
setInterval(loadStats, 15000); // Refresh every 15 seconds

// ── CHART.JS — WEEKLY THREAT CHART ────────────────────────
function initChart() {
  const canvas = document.getElementById('threatChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const phishing   = [28, 45, 32, 61, 39, 18, 22];
  const malware    = [14, 21, 18, 29, 24, 9, 11];
  const bruteForce = [8, 12, 9, 18, 14, 5, 7];

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Phishing',
          data: phishing,
          backgroundColor: 'rgba(255,165,2,0.6)',
          borderColor: 'rgba(255,165,2,0.9)',
          borderWidth: 1,
          borderRadius: 4,
        },
        {
          label: 'Malware',
          data: malware,
          backgroundColor: 'rgba(255,71,87,0.6)',
          borderColor: 'rgba(255,71,87,0.9)',
          borderWidth: 1,
          borderRadius: 4,
        },
        {
          label: 'Brute Force',
          data: bruteForce,
          backgroundColor: 'rgba(0,212,255,0.5)',
          borderColor: 'rgba(0,212,255,0.8)',
          borderWidth: 1,
          borderRadius: 4,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#8899aa', font: { family: 'JetBrains Mono', size: 11 }, boxWidth: 12 }
        }
      },
      scales: {
        x: {
          ticks: { color: '#8899aa', font: { family: 'JetBrains Mono', size: 11 } },
          grid: { color: 'rgba(255,255,255,0.04)' }
        },
        y: {
          ticks: { color: '#8899aa', font: { family: 'JetBrains Mono', size: 11 } },
          grid: { color: 'rgba(255,255,255,0.04)' }
        }
      }
    }
  });
}
initChart();

// ── EDUCATION: EXPAND/COLLAPSE ─────────────────────────────
function toggleExpand(btn) {
  const card = btn.closest('.edu-card');
  const expandable = card.querySelector('.edu-expandable');
  const isOpen = expandable.classList.contains('open');
  expandable.classList.toggle('open');
  btn.textContent = isOpen ? 'Learn More ↓' : 'Show Less ↑';
}

// ── ATTACK SIMULATION ─────────────────────────────────────
async function runSim(type) {
  const output = document.getElementById('sim-output');
  output.innerHTML = `<div class="sim-placeholder"><div style="display:flex;gap:6px;align-items:center;color:#8899aa">
    <span class="typing-dot" style="background:#00d4ff"></span>
    <span class="typing-dot" style="background:#00d4ff;animation-delay:0.15s"></span>
    <span class="typing-dot" style="background:#00d4ff;animation-delay:0.3s"></span>
    <span style="font-size:13px;margin-left:6px">Running simulation...</span></div></div>`;

  try {
    const res = await fetch('/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type })
    });
    const data = await res.json();

    if (!data.success) {
      output.innerHTML = `<div class="sim-placeholder"><p style="color:#ff4757">Simulation failed: ${data.error}</p></div>`;
      return;
    }

    const sim = data.simulation;
    const sevClass = sim.severity;
    const scoreColor = sevClass === 'critical' ? 'fill-critical' : sevClass === 'high' ? 'fill-high' : 'fill-low';

    let innerHtml = `
      <div class="sim-result">
        <div class="sim-result-header">
          <div class="sim-title-row">
            <h3 style="font-family:'Syne',sans-serif;font-size:16px;font-weight:700;color:#e8edf5">${sim.title}</h3>
            <span class="sim-severity ${sevClass}">${sim.severity.toUpperCase()}</span>
          </div>
          <div class="sim-score-bar-wrap">
            <div class="sim-score-bar">
              <div class="sim-score-fill ${scoreColor}" style="width:0%" id="score-fill"></div>
            </div>
            <span class="sim-score-val">Risk: ${sim.threat_score}/100</span>
          </div>
        </div>`;

    // Render based on simulation type
    if (type === 'phishing' || type === 'safe_email') {
      const sc = sim.scenario;
      const isSafe = sim.is_safe;
      const senderClass = isSafe ? '' : 'suspicious';
      innerHtml += `
        <div class="fake-email">
          <div class="fake-email-toolbar">
            <div class="fake-email-dot" style="background:#ff5f57"></div>
            <div class="fake-email-dot" style="background:#febc2e"></div>
            <div class="fake-email-dot" style="background:#28c840"></div>
            <span style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#4a5568;margin-left:8px">📧 Email Client — Inbox</span>
          </div>
          <div class="fake-email-body">
            <div class="email-field"><span class="email-field-label">From:</span><span class="email-field-val ${senderClass}">${sc.from}</span></div>
            <div class="email-field"><span class="email-field-label">Subject:</span><span class="email-field-val">${sc.subject}</span></div>
            <div class="email-subject">${sc.subject}</div>
            <div class="email-preview">${sc.preview}</div>
            <div class="${isSafe ? '' : 'email-cta'}" style="${isSafe ? 'display:inline-block;background:rgba(46,213,115,0.1);border:1px solid rgba(46,213,115,0.3);color:#2ed573;padding:8px 20px;border-radius:6px;font-size:13px' : ''}">${sc.cta}</div>
          </div>
        </div>`;

      if (!isSafe && sc.red_flags.length > 0) {
        innerHtml += `<div class="red-flags-section">
          <div class="red-flags-label">⚠ RED FLAGS DETECTED</div>
          <div class="red-flags-list">
            ${sc.red_flags.map(f => `<div class="red-flag-item">${f}</div>`).join('')}
          </div>
        </div>`;
      } else if (isSafe) {
        innerHtml += `<div class="sim-safe-badge">✅ This email appears legitimate — no red flags detected</div>`;
      }

    } else if (type === 'login_attack') {
      innerHtml += `
        <div style="margin-bottom:16px">
          <div style="font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:1px;color:#8899aa;margin-bottom:8px">AUTHENTICATION LOG</div>
          <table class="login-table">
            <thead><tr><th>TIME</th><th>IP ADDRESS</th><th>LOCATION</th><th>STATUS</th></tr></thead>
            <tbody>
              ${sim.attempts.map(a => `
                <tr>
                  <td>${a.time}</td>
                  <td>${a.ip}</td>
                  <td>${a.location}</td>
                  <td class="login-status ${a.status}">${a.status.toUpperCase()}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;

    } else if (type === 'ransomware') {
      let countdown = 71 * 3600 + 59 * 60 + 47;
      innerHtml += `
        <div class="ransom-screen">
          <div class="ransom-skull">💀</div>
          <div class="ransom-title">⚠ ${sim.message} ⚠</div>
          <div class="ransom-body">${sim.details}</div>
          <div class="ransom-timer" id="ransom-timer">71:59:47</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#663333">TIME REMAINING BEFORE FILES ARE DELETED</div>
        </div>`;
      // Countdown timer for effect
      setTimeout(() => {
        const timerEl = document.getElementById('ransom-timer');
        if (timerEl) {
          const interval = setInterval(() => {
            countdown--;
            if (countdown <= 0 || !document.getElementById('ransom-timer')) { clearInterval(interval); return; }
            const h = Math.floor(countdown / 3600);
            const m = Math.floor((countdown % 3600) / 60);
            const s = countdown % 60;
            timerEl.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
          }, 1000);
        }
      }, 100);
    }

    innerHtml += `
      <div class="sim-explanation" style="margin-top:16px">
        🧠 <strong>AI Analysis:</strong> ${sim.explanation}
      </div>
    </div>`;

    output.innerHTML = innerHtml;

    // Animate score bar
    setTimeout(() => {
      const fill = document.getElementById('score-fill');
      if (fill) fill.style.width = sim.threat_score + '%';
    }, 100);

  } catch (e) {
    output.innerHTML = `<div class="sim-placeholder"><p style="color:#ff4757">Could not connect to backend. Make sure Flask is running.</p></div>`;
  }
}

// ── AI CHATBOT ─────────────────────────────────────────────
function appendMessage(role, html) {
  const container = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  const label = role === 'bot' ? 'AI' : 'YOU';
  div.innerHTML = `
    <div class="msg-avatar">${label}</div>
    <div class="msg-bubble">${html}</div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return div;
}

function showTypingIndicator() {
  const container = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-msg bot';
  div.id = 'typing-indicator';
  div.innerHTML = `
    <div class="msg-avatar">AI</div>
    <div class="chat-typing">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

async function sendChatMessage() {
  const input = document.getElementById('chat-input');
  const msg = input.value.trim();
  if (!msg) return;

  // Show user message
  appendMessage('user', msg);
  input.value = '';
  showTypingIndicator();

  try {
    const res = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg })
    });
    const data = await res.json();

    removeTypingIndicator();
    appendMessage('bot', data.response);

    // Show token info in the side panel
    if (data.tokens && data.tokens.length > 0) {
      const tokenDisplay = document.getElementById('token-display');
      const tokenList = document.getElementById('token-list');
      const tokenIntent = document.getElementById('token-intent');
      tokenDisplay.style.display = 'block';
      tokenList.innerHTML = data.tokens.map(t =>
        `<span class="token-pill">${t}</span>`
      ).join('');
      tokenIntent.textContent = data.intent || 'no match';
    }

  } catch (e) {
    removeTypingIndicator();
    appendMessage('bot', '⚠️ Could not reach the AI backend. Please make sure Flask is running at localhost:5000.');
  }
}

function quickAsk(question) {
  document.getElementById('chat-input').value = question;
  sendChatMessage();
}

function clearChat() {
  document.getElementById('chat-messages').innerHTML = `
    <div class="chat-msg bot">
      <div class="msg-avatar">AI</div>
      <div class="msg-bubble">
        <p>Chat cleared! Ask me anything about cybersecurity.</p>
        <div class="chat-suggestions">
          <button onclick="quickAsk('What is phishing?')">What is phishing?</button>
          <button onclick="quickAsk('How do I stay safe online?')">Stay safe online</button>
          <button onclick="quickAsk('Explain ransomware')">Ransomware</button>
          <button onclick="quickAsk('What is 2FA?')">Two-factor auth</button>
        </div>
      </div>
    </div>`;
  document.getElementById('token-display').style.display = 'none';
}

// ── THREAT FEED ────────────────────────────────────────────
const THREAT_POOL = [
  { sev: 'critical', name: 'Ransomware Deployment Detected',       desc: 'File encryption activity from unknown process on host-192.168.1.44' },
  { sev: 'high',     name: 'Phishing Campaign Identified',          desc: '47 emails flagged from spoofed domain paypa1-security.com' },
  { sev: 'high',     name: 'Brute Force Attack in Progress',        desc: 'SSH login: 342 failed attempts from IP 185.220.101.47' },
  { sev: 'medium',   name: 'Suspicious Outbound Traffic',           desc: 'Unusual data volume to unrecognized IP in Eastern Europe' },
  { sev: 'medium',   name: 'Malware Signature Detected',            desc: 'Trojan.GenericKD.46835 found in downloaded file: setup.exe' },
  { sev: 'high',     name: 'Credential Stuffing Attempt',           desc: 'Login attempts using 1,200+ credentials from leaked database' },
  { sev: 'low',      name: 'SSL Certificate Expiring Soon',         desc: 'Certificate for api.example.com expires in 7 days' },
  { sev: 'critical', name: 'SQL Injection Attempt Blocked',         desc: 'Malicious payload detected in login form — request blocked by WAF' },
  { sev: 'medium',   name: 'Unusual Admin Login',                   desc: 'Admin account accessed from new device in different country' },
  { sev: 'low',      name: 'Outdated Software Detected',            desc: 'Apache 2.4.49 (vulnerable) found on server-03. Update required.' },
  { sev: 'high',     name: 'Zero-Day Exploit Attempt',              desc: 'Exploit targeting unpatched CVE-2024-1234 blocked at perimeter' },
  { sev: 'medium',   name: 'DDoS Traffic Spike',                    desc: '15,000 requests/sec from botnet — rate limiting activated' },
];

function getTimeAgo(seconds) {
  if (seconds < 60)  return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds/60)}m ago`;
  return `${Math.floor(seconds/3600)}h ago`;
}

function renderThreatFeed() {
  const feed = document.getElementById('threat-feed');
  if (!feed) return;

  // Pick 8 random threats
  const shuffled = [...THREAT_POOL].sort(() => Math.random() - 0.5).slice(0, 8);
  feed.innerHTML = '';

  shuffled.forEach((t, i) => {
    const age = Math.floor(Math.random() * 3600);
    const div = document.createElement('div');
    div.className = `threat-item ${t.sev}`;
    div.style.animationDelay = `${i * 0.06}s`;
    div.innerHTML = `
      <span class="threat-sev-badge ${t.sev}">${t.sev.toUpperCase()}</span>
      <div class="threat-info">
        <div class="threat-name">${t.name}</div>
        <div class="threat-desc">${t.desc}</div>
      </div>
      <span class="threat-time">${getTimeAgo(age)}</span>`;
    feed.appendChild(div);
  });
}

renderThreatFeed();
setInterval(renderThreatFeed, 20000); // Refresh every 20 seconds
