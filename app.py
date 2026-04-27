"""
============================================================
  CyberGuard AI — Flask Backend
  AI Concepts: NLP Tokenization, Intent Matching,
               Decision-Based Simulation Logic
============================================================
"""

from flask import Flask, render_template, request, jsonify
import re
import random
import time

app = Flask(__name__)

# ─────────────────────────────────────────────────────────────
# AI MODULE 1: KNOWLEDGE BASE (Expert System)
# Stores all cybersecurity knowledge the chatbot draws from.
# ─────────────────────────────────────────────────────────────

KNOWLEDGE_BASE = {
    "phishing": {
        "keywords": ["phishing", "phish", "fake email", "scam email", "suspicious email", "fake link", "spoofing"],
        "responses": [
            "🎣 <b>Phishing</b> is a cyber attack where criminals impersonate trusted entities (banks, Google, your boss) via email or messages to steal your credentials or money.<br><br>"
            "<b>How to spot it:</b><br>"
            "• Sender email doesn't match the real domain<br>"
            "• Creates urgency: 'Act NOW or your account closes!'<br>"
            "• Links hover to suspicious URLs<br>"
            "• Asks for passwords, OTPs, or card numbers<br><br>"
            "<b>Prevention:</b> Hover before you click, verify the sender, never enter credentials via email links.",

            "🎣 <b>Phishing attacks</b> are the #1 cause of data breaches. In 2023, over 3.4 billion phishing emails were sent daily!<br><br>"
            "There are several types:<br>"
            "• <b>Spear Phishing</b> — targeted at a specific person<br>"
            "• <b>Whaling</b> — targets CEOs and executives<br>"
            "• <b>Smishing</b> — phishing via SMS<br>"
            "• <b>Vishing</b> — phishing via phone calls<br><br>"
            "Always verify unexpected requests through a separate channel."
        ]
    },
    "malware": {
        "keywords": ["malware", "virus", "trojan", "spyware", "worm", "malicious", "infected", "infection"],
        "responses": [
            "🦠 <b>Malware</b> (malicious software) is any program designed to harm, exploit, or steal from your system.<br><br>"
            "<b>Common types:</b><br>"
            "• <b>Virus</b> — Attaches to files, spreads when opened<br>"
            "• <b>Trojan</b> — Disguises as legitimate software<br>"
            "• <b>Worm</b> — Self-replicates across networks<br>"
            "• <b>Spyware</b> — Silently monitors your activity<br>"
            "• <b>Adware</b> — Injects unwanted ads<br><br>"
            "<b>Prevention:</b> Use updated antivirus, avoid pirated software, don't click unknown attachments."
        ]
    },
    "ransomware": {
        "keywords": ["ransomware", "ransom", "locked files", "encrypted files", "pay ransom", "decrypt"],
        "responses": [
            "💰 <b>Ransomware</b> is malware that encrypts your files and demands payment for the decryption key.<br><br>"
            "<b>How it works:</b><br>"
            "1. You open a malicious email attachment or visit an infected site<br>"
            "2. Malware silently encrypts all your files<br>"
            "3. A ransom note appears demanding Bitcoin payment<br>"
            "4. Even paying doesn't guarantee file recovery<br><br>"
            "<b>Prevention:</b> Regular offline backups, patch your OS, use email filtering. <b>Never pay the ransom.</b>"
        ]
    },
    "password": {
        "keywords": ["password", "passwords", "strong password", "weak password", "passphrase", "credentials", "login security"],
        "responses": [
            "🔐 <b>Password Security</b> is your first line of defense.<br><br>"
            "<b>Creating a strong password:</b><br>"
            "• Minimum 12 characters<br>"
            "• Mix of UPPERCASE, lowercase, numbers, symbols<br>"
            "• Never use personal info (name, birthday)<br>"
            "• Use a passphrase: 'Coffee!Runs#The@World2024'<br><br>"
            "<b>Best practices:</b><br>"
            "• Unique password for every account<br>"
            "• Use a password manager (Bitwarden, 1Password)<br>"
            "• Enable Two-Factor Authentication (2FA)<br>"
            "• Change passwords after any data breach"
        ]
    },
    "safe online": {
        "keywords": ["stay safe", "safe online", "online safety", "protect myself", "cybersecurity tips", "security tips", "be safe", "how to stay safe"],
        "responses": [
            "🛡️ <b>Top 10 Ways to Stay Safe Online:</b><br><br>"
            "1. Use strong, unique passwords + a password manager<br>"
            "2. Enable Two-Factor Authentication (2FA) everywhere<br>"
            "3. Keep OS and apps updated — patches fix vulnerabilities<br>"
            "4. Use a reputable antivirus and keep it updated<br>"
            "5. Be skeptical of unexpected emails and links<br>"
            "6. Back up data regularly (3-2-1 rule: 3 copies, 2 media, 1 offsite)<br>"
            "7. Use HTTPS websites only for sensitive transactions<br>"
            "8. Use a VPN on public Wi-Fi<br>"
            "9. Review app permissions — does a flashlight need your contacts?<br>"
            "10. Stay educated — threats evolve, so should you!"
        ]
    },
    "vpn": {
        "keywords": ["vpn", "virtual private network", "privacy", "anonymous browsing", "hide ip"],
        "responses": [
            "🔒 <b>VPN (Virtual Private Network)</b> encrypts your internet traffic and hides your IP address.<br><br>"
            "<b>Why use a VPN?</b><br>"
            "• Protects data on public Wi-Fi (cafés, airports)<br>"
            "• Prevents ISPs from tracking your browsing<br>"
            "• Hides your location and identity<br>"
            "• Bypasses geographic restrictions<br><br>"
            "<b>When to use it:</b> Always on public networks, when doing sensitive work remotely, or when privacy matters.<br><br>"
            "⚠️ Free VPNs often sell your data — use paid, reputable providers."
        ]
    },
    "2fa": {
        "keywords": ["2fa", "two factor", "two-factor", "mfa", "otp", "authentication", "verification code"],
        "responses": [
            "🔑 <b>Two-Factor Authentication (2FA)</b> adds a critical second layer of security.<br><br>"
            "<b>Even if your password is stolen, attackers still can't access your account.</b><br><br>"
            "<b>Types of 2FA (strongest to weakest):</b><br>"
            "• Hardware keys (YubiKey) — most secure<br>"
            "• Authenticator apps (Google Authenticator, Authy)<br>"
            "• SMS codes — convenient but SIM-swappable<br>"
            "• Email codes — better than nothing<br><br>"
            "Enable 2FA on: email, banking, social media, work accounts."
        ]
    },
    "firewall": {
        "keywords": ["firewall", "network protection", "traffic filter", "block connections"],
        "responses": [
            "🧱 <b>A Firewall</b> monitors and filters network traffic based on security rules — it's your network's security checkpoint.<br><br>"
            "<b>Types:</b><br>"
            "• <b>Network Firewall</b> — Protects the entire network<br>"
            "• <b>Host Firewall</b> — Software on your device (Windows Defender Firewall)<br>"
            "• <b>Next-Gen Firewall (NGFW)</b> — Inspects traffic content, not just source/destination<br><br>"
            "<b>Best practice:</b> Always keep your firewall enabled. Never disable it to 'fix' connection issues without understanding why."
        ]
    },
    "social engineering": {
        "keywords": ["social engineering", "manipulation", "pretexting", "baiting", "tailgating", "human hacking"],
        "responses": [
            "🎭 <b>Social Engineering</b> exploits human psychology rather than technical vulnerabilities.<br><br>"
            "<b>Common techniques:</b><br>"
            "• <b>Pretexting</b> — Fabricating a scenario (\"I'm from IT, I need your password\")<br>"
            "• <b>Baiting</b> — Leaving infected USB drives in parking lots<br>"
            "• <b>Tailgating</b> — Following someone into a secure area<br>"
            "• <b>Quid Pro Quo</b> — Offering help in exchange for info<br><br>"
            "🛡️ <b>Defense:</b> Verify identities independently. Legitimate IT staff never need your password."
        ]
    },
    "data breach": {
        "keywords": ["data breach", "hack", "hacked", "my data leaked", "personal data stolen", "identity theft"],
        "responses": [
            "⚠️ <b>Data Breach Response — What to do immediately:</b><br><br>"
            "1. Change passwords for the breached service <b>immediately</b><br>"
            "2. Change any other accounts using the same password<br>"
            "3. Enable 2FA on all accounts<br>"
            "4. Check haveibeenpwned.com to see what data was exposed<br>"
            "5. Monitor bank statements for unauthorized transactions<br>"
            "6. Consider a credit freeze if SSN/financial data was exposed<br>"
            "7. Watch for phishing emails exploiting the breach<br><br>"
            "Prevention: Use unique passwords everywhere + a password manager."
        ]
    }
}

# ─────────────────────────────────────────────────────────────
# AI MODULE 2: NLP ENGINE
# Tokenization + Intent Matching
# ─────────────────────────────────────────────────────────────

def tokenize(text):
    """
    AI CONCEPT — TOKENIZATION:
    Converts raw user input into processable tokens (words).
    Removes punctuation, lowercases everything.
    Example: "What IS Phishing?!" → ["what", "is", "phishing"]
    """
    text = text.lower()
    tokens = re.findall(r'\b[a-zA-Z0-9]+\b', text)
    return tokens


def calculate_intent_score(user_input, keywords):
    """
    AI CONCEPT — INTENT SCORING:
    Scores how well the user's input matches a topic's keywords.
    Multi-word keyword phrases score higher (more specific match).
    """
    tokens = tokenize(user_input)
    user_lower = user_input.lower()
    score = 0

    for keyword in keywords:
        if keyword in user_lower:
            # Multi-word keyword match — more specific, higher score
            score += len(keyword.split()) * 2
        else:
            # Check individual word overlap
            kw_tokens = tokenize(keyword)
            overlap = sum(1 for kt in kw_tokens if kt in tokens)
            score += overlap

    return score


def find_best_intent(user_input):
    """
    AI CONCEPT — BEST INTENT SELECTION:
    Compares user input against all known intents and returns
    the one with the highest relevance score.
    This is the core AI decision-making of the chatbot.
    """
    best_topic = None
    best_score = 0

    for topic, data in KNOWLEDGE_BASE.items():
        score = calculate_intent_score(user_input, data["keywords"])
        if score > best_score:
            best_score = score
            best_topic = topic

    # Only return a match if confidence is sufficient
    if best_score >= 1:
        return best_topic, best_score
    return None, 0


def generate_response(user_input):
    """
    Main AI response generator.
    Uses NLP pipeline: Tokenize → Score → Match → Respond.
    Returns varied responses to avoid repetition (uses random choice).
    """
    if not user_input.strip():
        return "Please type a message — I'm here to help with cybersecurity questions!"

    intent, score = find_best_intent(user_input)

    if intent:
        # Pick a random response variant for variety
        responses = KNOWLEDGE_BASE[intent]["responses"]
        return random.choice(responses)
    else:
        # Graceful fallback with suggestions
        return (
            "🤔 I'm not sure about that specific topic. I can help you with:<br><br>"
            "• <b>Phishing</b> — fake emails and scams<br>"
            "• <b>Malware</b> — viruses, trojans, worms<br>"
            "• <b>Ransomware</b> — file encryption attacks<br>"
            "• <b>Passwords</b> — creating strong credentials<br>"
            "• <b>VPN</b> — privacy and anonymity<br>"
            "• <b>2FA</b> — two-factor authentication<br>"
            "• <b>Social Engineering</b> — human hacking<br>"
            "• <b>Data Breach</b> — what to do if hacked<br>"
            "• <b>Stay Safe Online</b> — general tips<br><br>"
            "Try asking: <i>\"What is phishing?\"</i> or <i>\"How do I stay safe online?\"</i>"
        )


# ─────────────────────────────────────────────────────────────
# AI MODULE 3: SIMULATION DECISION ENGINE
# Rule-based AI for generating attack scenarios
# ─────────────────────────────────────────────────────────────

SIMULATIONS = {
    "phishing": {
        "title": "Phishing Email Simulation",
        "severity": "high",
        "scenario": {
            "from": "security-alert@paypa1.com",
            "subject": "URGENT: Your account has been suspended",
            "preview": "Dear Valued Customer, We have detected suspicious activity on your PayPal account. Your account has been temporarily limited. Please verify your information immediately to restore full access.",
            "cta": "Verify My Account Now",
            "red_flags": [
                "Sender domain is 'paypa1.com' (number 1, not letter l)",
                "Creates false urgency to pressure quick action",
                "Generic greeting ('Dear Valued Customer') not your name",
                "Asks you to click a link and enter credentials",
                "PayPal never asks for passwords via email"
            ]
        },
        "is_safe": False,
        "explanation": "This is a <b>classic phishing attack</b>. The sender domain uses '1' instead of 'l' (paypa<b>1</b>.com). The urgency tactic is designed to make you act without thinking. Never click such links — go directly to PayPal.com by typing it in your browser."
    },
    "login_attack": {
        "title": "Brute Force Login Simulation",
        "severity": "critical",
        "attempts": [
            {"time": "02:14:33", "ip": "185.220.101.47", "location": "Moscow, RU", "status": "failed"},
            {"time": "02:14:35", "ip": "185.220.101.47", "location": "Moscow, RU", "status": "failed"},
            {"time": "02:14:37", "ip": "185.220.101.47", "location": "Moscow, RU", "status": "failed"},
            {"time": "02:14:41", "ip": "192.168.1.1",    "location": "Your City",  "status": "success"}
        ],
        "is_safe": False,
        "explanation": "This shows a <b>brute force attack</b> followed by a suspicious login. Multiple rapid failed attempts from a foreign IP, then a sudden 'success' — this pattern indicates a compromised password. Immediate actions: change password, enable 2FA, review active sessions."
    },
    "safe_email": {
        "title": "Safe Email Check",
        "severity": "low",
        "scenario": {
            "from": "newsletter@github.com",
            "subject": "Your monthly GitHub activity summary",
            "preview": "Here's your activity summary for November 2024. You made 47 commits across 8 repositories. View your contribution graph and explore what's trending this month.",
            "cta": "View My Dashboard",
            "red_flags": []
        },
        "is_safe": True,
        "explanation": "This email appears <b>legitimate</b>. The sender domain matches GitHub's official domain, the subject is routine and non-urgent, and it doesn't ask for credentials. The link would go to github.com. Always verify by hovering over links before clicking."
    },
    "ransomware": {
        "title": "Ransomware Alert Simulation",
        "severity": "critical",
        "message": "YOUR FILES HAVE BEEN ENCRYPTED",
        "details": "All your files have been encrypted with AES-256. To get your files back, you need to pay 0.5 BTC to the following address: 1A2B3C... within 72 hours. After 72 hours, the price doubles. After 7 days, files are permanently deleted.",
        "is_safe": False,
        "explanation": "This is a <b>ransomware attack simulation</b>. Real ransomware encrypts your files and demands cryptocurrency. <b>Never pay the ransom</b> — it funds criminal operations and doesn't guarantee file recovery. Prevention: Regular offline backups, keep OS patched, use email filtering."
    }
}


def run_simulation(sim_type):
    """
    AI CONCEPT — DECISION-BASED SYSTEM:
    Analyzes a simulation request and returns a structured
    scenario with AI-generated threat assessment.
    """
    sim_type = sim_type.lower().replace(" ", "_")

    if sim_type in SIMULATIONS:
        sim = SIMULATIONS[sim_type].copy()
        # Add AI-generated threat score
        severity_map = {"low": 15, "medium": 45, "high": 75, "critical": 95}
        sim["threat_score"] = severity_map.get(sim.get("severity", "medium"), 50)
        sim["timestamp"] = time.strftime("%Y-%m-%d %H:%M:%S")
        return {"success": True, "simulation": sim}

    return {"success": False, "error": "Simulation type not found."}


# ─────────────────────────────────────────────────────────────
# FLASK ROUTES
# ─────────────────────────────────────────────────────────────

@app.route("/")
def index():
    """Serves the main dashboard."""
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    """
    AI Chatbot API Endpoint.
    Receives user message → runs NLP pipeline → returns response.
    """
    data = request.get_json()
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({"response": "Please send a message!", "intent": None, "confidence": 0})

    # Run the AI NLP pipeline
    intent, confidence = find_best_intent(user_message)
    response = generate_response(user_message)

    return jsonify({
        "response": response,
        "intent": intent,
        "confidence": round(confidence, 2),
        "tokens": tokenize(user_message)[:8]  # Show first 8 tokens for educational display
    })


@app.route("/simulate", methods=["POST"])
def simulate():
    """
    Simulation API Endpoint.
    Returns a structured fake attack scenario for awareness training.
    """
    data = request.get_json()
    sim_type = data.get("type", "phishing")
    result = run_simulation(sim_type)
    return jsonify(result)


@app.route("/stats", methods=["GET"])
def stats():
    """Returns live-updating threat statistics for the dashboard."""
    return jsonify({
        "threats_blocked": random.randint(1240, 1260),
        "phishing_detected": random.randint(340, 360),
        "malware_blocked": random.randint(180, 200),
        "alerts_today": random.randint(12, 28),
        "safety_score": random.randint(82, 96)
    })


if __name__ == "__main__":
    print("\n" + "="*50)
    print("  CyberGuard AI Dashboard")
    print("  Running at http://127.0.0.1:5000")
    print("="*50 + "\n")
    app.run(debug=True, port=5000)
