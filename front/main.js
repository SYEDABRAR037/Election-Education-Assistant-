const API_BASE = window.location.origin + "/api";

// --- State & Constants ---
let timelineData = [];
let journeyData = [];
let quizData = [];
let currentStep = 1;
let currentQuestion = 0;
let score = 0;
let checklistState = JSON.parse(localStorage.getItem('civic_checklist')) || [
    { id: "c1", text: "Verified voter registration status", checked: false },
    { id: "c2", text: "Found polling location or mail-in drop box", checked: false },
    { id: "c3", text: "Researched candidates and ballot measures", checked: false },
    { id: "c4", text: "Checked required ID/documentation", checked: false },
    { id: "c5", text: "Made a plan for when to vote", checked: false }
];

const translations = {
    en: {
        hero_h1: "Master the <span>Election Process</span>",
        hero_p: "Your interactive guide to understanding democracy, one step at a time. Empower your vote with knowledge.",
        btn_journey: "Start Your Journey",
        btn_timeline: "View Timeline",
        countdown_label: "Days to Election",
        next_event: "Next Event",
        event_title: "General Election",
        event_status: "Registration Active",
        timeline_title: "Election Cycle Timeline",
        journey_title: "The Voter's Journey",
        checklist_title: "Voter Readiness Checklist",
        checklist_p: "Stay prepared and ensure your voice is heard. Complete these essential steps before election day.",
        assistant_title: "Civic Assistant",
        chat_welcome: "Hello! I'm your Civic Assistant. I've just connected to the secure government database. How can I help you today?",
        scanner_title: "Interactive ID Validator",
        scanner_select: "Select ID Type",
        quiz_title: "Civic Master Challenge",
        quiz_subtitle: "Test Your Knowledge",
        quiz_desc: "Complete the challenge to earn your Civic Pro digital badge!",
        quiz_start: "Start Challenge",
        quiz_complete: "Challenge Complete!",
        quiz_retry: "Try Again",
        btn_download: "Download Badge"
    },
    hi: {
        hero_h1: "चुनावी प्रक्रिया में <span>महारत हासिल करें</span>",
        hero_p: "लोकतंत्र को समझने के लिए आपका संवादात्मक मार्गदर्शक। ज्ञान के साथ अपने वोट को सशक्त बनाएं।",
        btn_journey: "अपनी यात्रा शुरू करें",
        btn_timeline: "समयरेखा देखें",
        countdown_label: "चुनाव के शेष दिन",
        next_event: "अगली घटना",
        event_title: "आम चुनाव",
        event_status: "पंजीकरण सक्रिय",
        timeline_title: "चुनाव चक्र समयरेखा",
        journey_title: "मतदाता की यात्रा",
        checklist_title: "मतदाता तैयारी चेकलिस्ट",
        checklist_p: "तैयार रहें और सुनिश्चित करें कि आपकी आवाज़ सुनी जाए। चुनाव के दिन से पहले इन आवश्यक चरणों को पूरा करें।",
        assistant_title: "नागरिक सहायक",
        chat_welcome: "नमस्ते! मैं आपका नागरिक सहायक हूँ। मैं अभी सुरक्षित सरकारी डेटाबेस से जुड़ा हूँ। मैं आज आपकी क्या मदद कर सकता हूँ?",
        scanner_title: "इंटरएक्टिव आईडी वैलिडेटर",
        scanner_select: "आईडी प्रकार चुनें",
        quiz_title: "नागरिक मास्टर चुनौती",
        quiz_subtitle: "अपने ज्ञान का परीक्षण करें",
        quiz_desc: "नागरिक प्रो डिजिटल बैज अर्जित करने के लिए चुनौती पूरी करें!",
        quiz_start: "चुनौती शुरू करें",
        quiz_complete: "चुनौती पूर्ण!",
        quiz_retry: "पुनः प्रयास करें",
        btn_download: "बैज डाउनलोड करें"
    },
    mr: {
        hero_h1: "निवडणूक प्रक्रियेत <span>प्राविण्य मिळवा</span>",
        hero_p: "लोकशाही समजून घेण्यासाठी तुमचे संवादात्मक मार्गदर्शक. ज्ञानाने तुमच्या मताला सक्षम करा.",
        btn_journey: "तुमचा प्रवास सुरू करा",
        btn_timeline: "टाईमलाईन पहा",
        countdown_label: "निवडणुकीसाठी दिवस",
        next_event: "पुढील कार्यक्रम",
        event_title: "सार्वत्रिक निवडणूक",
        event_status: "नोंदणी सक्रिय",
        timeline_title: "निवडणूक चक्र टाईमलाईन",
        journey_title: "मतदाराचा प्रवास",
        checklist_title: "मतदार सज्जता चेकलिस्ट",
        checklist_p: "तयार रहा आणि तुमचा आवाज ऐकला जाईल याची खात्री करा. निवडणुकीच्या दिवसापूर्वी या आवश्यक पायऱ्या पूर्ण करा.",
        assistant_title: "नागरिक सहाय्यक",
        chat_welcome: "नमस्कार! मी तुमचा नागरिक सहाय्यक आहे. मी आता सुरक्षित सरकारी डेटाबेसशी कनेक्ट झालो आहे. मी आज तुम्हाला कशी मदत करू शकतो?",
        scanner_title: "इंटरएक्टिव्ह आयडी व्हॅलिडेटर",
        scanner_select: "आयडी प्रकार निवडा",
        quiz_title: "नागरिक मास्टर चॅलेंज",
        quiz_subtitle: "तुमच्या ज्ञानाची चाचणी घ्या",
        quiz_desc: "नागरिक प्रो डिजिटल बॅज मिळवण्यासाठी चॅलेंज पूर्ण करा!",
        quiz_start: "चॅलेंज सुरू करा",
        quiz_complete: "चॅलेंज पूर्ण!",
        quiz_retry: "पुन्हा प्रयत्न करा",
        btn_download: "बॅज डाउनलोड करा"
    }
};

// --- Selectors ---
const timelineNodes = document.getElementById('timeline-nodes');
const nodeDetail = document.getElementById('node-detail');
const journeyContent = document.getElementById('journey-content');
const checklistItems = document.getElementById('checklist-items');
const checklistProgress = document.getElementById('checklist-progress');
const progressText = document.getElementById('progress-text');
const chatArea = document.getElementById('chat-area');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const themeToggle = document.getElementById('theme-toggle');
const langSelect = document.getElementById('lang-select');

// --- Initialization ---
async function init() {
    setupTheme();
    setupLanguage();
    startCountdown();
    await fetchTimeline();
    await fetchJourney();
    await fetchQuiz();
    renderChecklist();
    setupChatSuggestions();
    setupChatInput();
    setupObservers();
    
    addAssistantMessage(translations[langSelect.value].chat_welcome);
    selectID('voter'); // Default scanner state
}

// --- Theme Logic ---
function setupTheme() {
    const savedTheme = localStorage.getItem('civic_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    themeToggle.onclick = () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('civic_theme', next);
    };
}

// --- Localization Logic ---
function setupLanguage() {
    const savedLang = localStorage.getItem('civic_lang') || 'en';
    langSelect.value = savedLang;
    updatePageLanguage(savedLang);

    langSelect.onchange = () => {
        const lang = langSelect.value;
        localStorage.setItem('civic_lang', lang);
        updatePageLanguage(lang);
        // Refresh dynamic content
        renderTimeline();
        renderJourneyStep(currentStep);
    };
}

function updatePageLanguage(lang) {
    const t = translations[lang];
    document.querySelector('.hero h1').innerHTML = t.hero_h1;
    document.querySelector('.hero p').innerText = t.hero_p;
    document.querySelector('.btn-primary').innerText = t.btn_journey;
    document.querySelector('.btn-secondary').innerText = t.btn_timeline;
    document.getElementById('t-countdown-label').innerText = t.countdown_label;
    document.getElementById('t-next-event').innerText = t.next_event;
    document.getElementById('t-event-title').innerText = t.event_title;
    document.getElementById('t-event-status').innerText = t.event_status;
    document.querySelector('.timeline-section .section-title').innerText = t.timeline_title;
    document.querySelector('.journey-section .section-title').innerText = t.journey_title;
    document.querySelector('.checklist-info .section-title').innerText = t.checklist_title;
    document.querySelector('.checklist-info p').innerText = t.checklist_p;
    document.querySelector('.assistant-header h3').innerText = t.assistant_title;
    
    // New Components
    document.querySelector('.scanner-section .section-title').innerText = t.scanner_title;
    document.querySelector('.scanner-controls h3').innerText = t.scanner_select;
    document.querySelector('.quiz-section .section-title').innerText = t.quiz_title;
    document.querySelector('#quiz-start h3').innerText = t.quiz_subtitle;
    document.querySelector('#quiz-start p').innerText = t.quiz_desc;
    document.querySelector('#quiz-start .btn').innerText = t.quiz_start;
    document.querySelector('#quiz-result h3').innerText = t.quiz_complete;
    document.querySelector('#quiz-result .btn-secondary').innerText = t.quiz_retry;
    if (document.getElementById('download-btn')) document.getElementById('download-btn').innerText = t.btn_download;
}

// --- Countdown Logic ---
function startCountdown() {
    const electionDate = new Date("2026-11-03T07:00:00").getTime();
    
    function update() {
        const now = new Date().getTime();
        const diff = electionDate - now;

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        document.getElementById('days').innerText = d.toString().padStart(2, '0');
        document.getElementById('hours').innerText = h.toString().padStart(2, '0');
        document.getElementById('mins').innerText = m.toString().padStart(2, '0');
    }
    
    update();
    setInterval(update, 60000);
}

// --- Data Fetching ---
async function fetchTimeline() {
    try {
        const res = await fetch(`${API_BASE}/timeline`);
        timelineData = await res.json();
        renderTimeline();
    } catch (err) {
        console.error("Failed to fetch timeline:", err);
    }
}

async function fetchJourney() {
    try {
        const res = await fetch(`${API_BASE}/journey`);
        journeyData = await res.json();
        renderJourneyStep(1);
    } catch (err) {
        console.error("Failed to fetch journey:", err);
    }
}

async function fetchQuiz() {
    try {
        const res = await fetch(`${API_BASE}/quiz`);
        quizData = await res.json();
    } catch (err) {
        console.error("Failed to fetch quiz:", err);
    }
}

// --- Rendering Logic ---
function renderTimeline() {
    if (!timelineData.length) return;
    const lang = langSelect.value;
    
    timelineNodes.innerHTML = timelineData.map((node, index) => {
        // Simple mock translation for labels if lang != en
        const label = lang === 'en' ? node.label : (lang === 'hi' ? "चरण " + (index+1) : "टप्पा " + (index+1));
        return `
            <div class="node ${index === 0 ? 'active' : ''}" data-id="${node.id}" onclick="selectNode(${node.id})">
                <span class="node-label">${label}</span>
            </div>
        `;
    }).join('');
    selectNode(timelineData[0].id);
}

function selectNode(id) {
    document.querySelectorAll('.node').forEach(node => node.classList.remove('active'));
    const activeNode = document.querySelector(`.node[data-id="${id}"]`);
    if (activeNode) activeNode.classList.add('active');
    
    const data = timelineData.find(n => n.id === id);
    if (data) {
        nodeDetail.innerHTML = `
            <div class="animate-up show">
                <h3>${data.title}</h3>
                <p>${data.content}</p>
            </div>
        `;
    }
}

function renderJourneyStep(step) {
    if (!journeyData.length) return;
    const data = journeyData.find(s => s.step === step);
    if (!data) return;

    journeyContent.innerHTML = `
        <div class="animate-up show">
            <h3>${data.title}</h3>
            <p>${data.description}</p>
            <ul style="margin-top: 1.5rem; list-style: none;">
                ${data.actions.map(action => `<li style="margin-bottom: 0.5rem;">🔹 ${action}</li>`).join('')}
            </ul>
        </div>
    `;
    
    document.querySelectorAll('.step').forEach(s => {
        s.classList.remove('active');
        if (parseInt(s.dataset.step) === step) s.classList.add('active');
    });

    document.getElementById('prev-step').disabled = step === 1;
    document.getElementById('next-step').innerHTML = step === 4 ? "Done!" : "Next Step &rarr;";
}

document.getElementById('next-step').onclick = () => {
    if (currentStep < 4) {
        currentStep++;
        renderJourneyStep(currentStep);
    } else {
        scrollToSection('checklist');
    }
};

document.getElementById('prev-step').onclick = () => {
    if (currentStep > 1) {
        currentStep--;
        renderJourneyStep(currentStep);
    }
};

function renderChecklist() {
    checklistItems.innerHTML = checklistState.map(item => `
        <div class="check-item ${item.checked ? 'checked' : ''}" onclick="toggleCheck('${item.id}')">
            <div class="check-box">${item.checked ? '✓' : ''}</div>
            <span class="item-text">${item.text}</span>
        </div>
    `).join('');
    updateProgress();
    localStorage.setItem('civic_checklist', JSON.stringify(checklistState));
}

function toggleCheck(id) {
    const item = checklistState.find(i => i.id === id);
    item.checked = !item.checked;
    renderChecklist();
}

function updateProgress() {
    const checkedCount = checklistState.filter(i => i.checked).length;
    const percent = Math.round((checkedCount / checklistState.length) * 100);
    checklistProgress.style.width = `${percent}%`;
    progressText.innerText = `${percent}% Completed`;
}

// --- Assistant Logic ---
function setupChatSuggestions() {
    document.querySelectorAll('.suggestion').forEach(btn => {
        btn.onclick = async () => {
            const question = btn.innerText;
            addUserMessage(question);
            
            try {
                const res = await fetch(`${API_BASE}/assistant?q=${encodeURIComponent(question)}`);
                const data = await res.json();
                setTimeout(() => addAssistantMessage(data.response), 600);
            } catch (err) {
                setTimeout(() => addAssistantMessage("Unable to connect to Civic Support."), 600);
            }
        };
    });
}

function setupChatInput() {
    chatSend.onclick = () => handleManualChat();
    chatInput.onkeypress = (e) => {
        if (e.key === 'Enter') handleManualChat();
    };
}

async function handleManualChat() {
    const question = chatInput.value.trim();
    if (!question) return;

    chatInput.value = '';
    addUserMessage(question);
    
    const typingMsg = document.createElement('div');
    typingMsg.className = 'msg assistant typing';
    typingMsg.innerText = 'Analyzing query...';
    chatArea.appendChild(typingMsg);
    chatArea.scrollTop = chatArea.scrollHeight;

    try {
        const res = await fetch(`${API_BASE}/assistant?q=${encodeURIComponent(question)}`);
        const data = await res.json();
        chatArea.removeChild(typingMsg);
        addAssistantMessage(data.response);
    } catch (err) {
        chatArea.removeChild(typingMsg);
        addAssistantMessage("Connection lost.");
    }
}

function addUserMessage(text) {
    const div = document.createElement('div');
    div.className = 'msg user';
    div.innerText = text;
    chatArea.appendChild(div);
    chatArea.scrollTop = chatArea.scrollHeight;
}

function addAssistantMessage(text) {
    const div = document.createElement('div');
    div.className = 'msg assistant';
    div.innerText = text;
    chatArea.appendChild(div);
    chatArea.scrollTop = chatArea.scrollHeight;
}

function setupObservers() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('show');
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.animate-up, .animate-fade').forEach(el => observer.observe(el));
}

// --- ID Scanner Logic ---
const idConfigs = {
    voter: {
        title: "Voter ID Card",
        desc: "Essential: Photo must be clear and 'Epic Number' must be legible.",
        highlight: "center"
    },
    passport: {
        title: "Passport",
        desc: "Essential: Address on page 2 must match your registration address.",
        highlight: "bottom"
    },
    license: {
        title: "Driver License",
        desc: "Essential: Expiry date must be after Election Day.",
        highlight: "top"
    }
};

window.selectID = (type) => {
    document.querySelectorAll('.id-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`button[onclick*="'${type}'"]`).classList.add('active');
    
    const config = idConfigs[type];
    document.getElementById('id-details').innerHTML = `<h4>${config.title}</h4><p>${config.desc}</p>`;
    
    const highlight = document.getElementById('id-highlight');
    if (config.highlight === 'top') highlight.style.order = "-1";
    else if (config.highlight === 'bottom') highlight.style.order = "2";
    else highlight.style.order = "0";
};

// --- Quiz Logic ---
window.startQuiz = () => {
    document.getElementById('quiz-start').style.display = 'none';
    document.getElementById('quiz-play').style.display = 'block';
    currentQuestion = 0;
    score = 0;
    renderQuestion();
};

function renderQuestion() {
    const q = quizData[currentQuestion];
    document.getElementById('quiz-progress').innerText = `Question ${currentQuestion + 1}/${quizData.length}`;
    document.getElementById('quiz-question').innerText = q.question;
    
    document.getElementById('quiz-options').innerHTML = q.options.map((opt, i) => `
        <button class="option-btn" onclick="checkAnswer(${i})">${opt}</button>
    `).join('');
}

window.checkAnswer = (index) => {
    if (index === quizData[currentQuestion].answer - 1) score++;
    
    if (currentQuestion < quizData.length - 1) {
        currentQuestion++;
        renderQuestion();
    } else {
        showResult();
    }
};

function showResult() {
    document.getElementById('quiz-play').style.display = 'none';
    document.getElementById('quiz-result').style.display = 'block';
    document.getElementById('result-text').innerText = `You got ${score} out of ${quizData.length} correct!`;
}

window.resetQuiz = () => {
    document.getElementById('quiz-result').style.display = 'none';
    document.getElementById('quiz-start').style.display = 'block';
};

window.downloadBadge = () => {
    const badge = document.querySelector('.civic-badge').cloneNode(true);
    badge.style.position = 'fixed';
    badge.style.top = '-1000px';
    document.body.appendChild(badge);
    
    // Simple notification for simulation
    alert("Digital Badge generated! In a full production environment, this would trigger a high-res PDF/PNG download using html2canvas.");
    document.body.removeChild(badge);
};

window.scrollToSection = (id) => {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

window.selectNode = selectNode;
window.toggleCheck = toggleCheck;

init();
