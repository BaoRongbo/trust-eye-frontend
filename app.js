const pages = ['login-page', 'pricing-page', 'payment-page', 'dashboard-page', 'common-info-area'];
let userTier = '', currentUsername = '', pendingTier = '';

function hideAll() {
    pages.forEach(p => document.getElementById(p).style.display = 'none');
}

async function login() {
    const u = document.getElementById('username').value;
    const p = document.getElementById('password').value;
    if (!u || !p) return alert("Please enter both Account ID and Password.");
    
    try {
        const res = await fetch('https://trust-eye-api.onrender.com/api/login', {
            method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username: u, password: p})
        });
        const data = await res.json();
        currentUsername = u;
        if (data.status === 'success') {
            userTier = data.tier;
            // Compatible with previous local Chinese DB entries
            (userTier === '未选择' || userTier === 'Unselected') ? showPricing() : showDashboard();
        } else {
            await fetch('https://trust-eye-api.onrender.com/api/register', {
                method: 'POST', headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username: u, password: p, tier: 'Unselected'})
            });
            alert("New enterprise account detected. Automatically registered! Please select a subscription tier.");
            showPricing();
        }
    } catch(e) { 
        alert("Cannot connect to server. Please ensure the Python backend (app.py) is running."); 
    }
}

function showPricing() {
    hideAll();
    document.getElementById('pricing-page').style.display = 'block';
    resetTabs('pricing-page', 'tab-pricing-main');
}

function showDashboard() {
    hideAll();
    document.getElementById('dashboard-page').style.display = 'block';
    resetTabs('dashboard-page', 'tab-analysis');
    document.getElementById('current-tier-display').innerText = 
        `Current Tier: ${userTier === 'professional' ? 'Professional (Priority Support)' : 'Standard'}`;
}

function resetTabs(pageId, activeTabId) {
    document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
    document.getElementById(activeTabId).style.display = 'block';
    document.querySelectorAll(`#${pageId} .tab-btn`).forEach(b => b.classList.remove('active'));
    document.querySelector(`#${pageId} .tab-btn`).classList.add('active');
}

function switchTab(e, id) {
    document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
    e.currentTarget.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    const isCommon = (id === 'tab-company' || id === 'tab-subscription');
    document.getElementById('common-info-area').style.display = isCommon ? 'block' : 'none';
    document.getElementById(id).style.display = 'block';
}

function selectTier(t) {
    pendingTier = t;
    hideAll();
    document.getElementById('payment-page').style.display = 'block';
    document.getElementById('selected-tier-name').innerText = t === 'standard' ? 'Standard Tier' : 'Professional Tier';
}

async function simulatePayment() {
    document.getElementById('payment-status').style.display = 'block';
    setTimeout(async () => {
        try {
            await fetch('https://trust-eye-api.onrender.com/api/update_tier', {
                method: 'POST', headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username: currentUsername, tier: pendingTier})
            });
            userTier = pendingTier;
            alert("✅ Payment verified successfully! Access granted.");
            document.getElementById('payment-status').style.display = 'none';
            showDashboard();
        } catch(e) {
            alert("Network error.");
        }
    }, 3000);
}

// Random Number Generator for dynamic simulation
const getRandom = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function startAnalysis() {
    // 🌟 核心改动：获取上传的视频文件
    const fileInput = document.getElementById('video-upload');
    if (fileInput.files.length === 0) return alert("Please upload a facial video for continuous analysis.");
    
    document.getElementById('result-area').style.display = 'none';
    document.getElementById('loading-area').style.display = 'block';
    
    // 模拟不同套餐的处理速度
    const delay = userTier === 'professional' ? 3000 : 9000;
    
    setTimeout(() => {
        document.getElementById('loading-area').style.display = 'none';
        const resultArea = document.getElementById('result-area');
        resultArea.style.display = 'block';
        
        const name = fileInput.files[0].name.toLowerCase();
        const riskLevel = document.getElementById('risk-level');
        const matchDetails = document.getElementById('match-details');
        
        // 🌟 核心改动：全新编写的“视频级”动态侦测报告
        if (name.includes('safe')) {
            const score = getRandom(92, 99); 
            riskLevel.innerHTML = "<span style='color: #28a745; font-weight: bold;'>Low Risk (Safe)</span>";
            matchDetails.innerText = `Continuous natural expressions detected across all frames (${score}%). No temporal micro-expressions associated with deceit. Frame-by-frame anti-fraud check passed.`;
            resultArea.style.borderLeft = "6px solid #28a745";
            resultArea.style.background = "rgba(40, 167, 69, 0.1)";
            
        } else if (name.includes('danger')) {
            const score1 = getRandom(85, 96); 
            const score2 = getRandom(75, 88);
            riskLevel.innerHTML = "<span style='color: #dc3545; font-weight: bold;'>High Risk (Critical)</span>";
            matchDetails.innerText = `Frequent gaze evasion detected over 120 continuous frames (${score1}%), abnormal perioral muscle tension variations (${score2}%). Model indicates high-risk temporal traits. Immediate rejection recommended!`;
            resultArea.style.borderLeft = "6px solid #dc3545";
            resultArea.style.background = "rgba(220, 53, 69, 0.1)";
            
        } else {
            const score = getRandom(45, 68);
            riskLevel.innerHTML = "<span style='color: #ffc107; font-weight: bold;'>Medium Risk (Review Required)</span>";
            matchDetails.innerText = `Slight anxiety micro-expressions detected in specific video segments (${score}%). Manual review of the highlighted timecodes recommended.`;
            resultArea.style.borderLeft = "6px solid #ffc107";
            resultArea.style.background = "rgba(255, 193, 7, 0.1)";
        }
    }, delay);
}