// Game State
let userXP = 0;
let currentEmailId = null;
let flaggedHotspots = new Set();
let evaluatedEmails = {}; // { emailId: { correct: boolean, points: number } }

// Email Mock Data Database
const emailDatabase = [
    {
        id: 1,
        sender: "IT Helpdesk <helpdesk@company.com>",
        subject: "Scheduled Server Maintenance: Saturday 2:00 AM EST",
        date: "Today, 9:15 AM",
        excerpt: "Please note that the central database server will undergo standard updates...",
        isUnread: true,
        isPhishing: false,
        explanation: "This email is legitimate. The sender domain matches the official corporate host (@company.com). The message does not create artificial panic, does not demand credentials, and contains no links or suspicious attachment files. It is simply an informational notice.",
        bodyHTML: `
            <div style="font-family: Arial, sans-serif; font-size: 14px; color: #333333;">
                <p>Hello Team,</p>
                <p>Please be informed that the internal database servers will undergo scheduled firmware updates this <strong>Saturday, June 13, between 2:00 AM and 4:00 AM EST</strong>.</p>
                <p>During this brief window, access to the intranet portal, customer CRM, and local directory services may experience short interruptions of up to 15 minutes.</p>
                <p>No action is required on your part. We apologize for any inconvenience this maintenance window may cause and appreciate your patience.</p>
                <br>
                <p>Kind regards,</p>
                <p><strong>Enterprise Network Operations Team</strong><br>IT Infrastructure & Security Dept.</p>
            </div>
        `
    },
    {
        id: 2,
        sender: "Netflix Support <billing-support@netflix-update-billing.org>",
        subject: "IMPORTANT: Your account is suspended due to payment decline",
        date: "Today, 10:42 AM",
        excerpt: "We were unable to process your monthly subscription payment. Verify details...",
        isUnread: true,
        isPhishing: true,
        hotspots: ["sender", "greeting", "urgency", "link"],
        explanation: "This is a phishing attempt. Red flags identified: 1. The sender address is '@netflix-update-billing.org' which is a lookalike domain, not 'netflix.com'. 2. It opens with 'Dear customer,' which is a generic greeting. 3. It forces artificial urgency (claim of account suspension 'within 24 hours'). 4. The action link directs to an unsecure HTTP address ('netflix-update-billing.org') rather than the official customer portal.",
        bodyHTML: `
            <div style="font-family: Helvetica, Arial, sans-serif; font-size: 14px; color: #222222; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; padding: 20px;">
                <div style="background-color: #e50914; padding: 15px; text-align: center; border-radius: 4px;">
                    <span style="color: white; font-weight: 900; font-size: 24px; letter-spacing: 1px;">NETFLIX</span>
                </div>
                <div style="padding: 20px 0;">
                    <p style="margin-bottom: 16px;">
                        <span class="phish-hotspot" data-hotspot-id="greeting">Dear customer,</span>
                    </p>
                    <p style="margin-bottom: 16px; line-height: 1.5;">
                        We were unable to process your monthly subscription fee of $15.49 using the payment method on file. 
                        To prevent immediate interruption of service, you are required to update your payment information.
                    </p>
                    <div style="background-color: #fff9e6; border-left: 4px solid #f59e0b; padding: 12px; margin-bottom: 20px; font-size: 13px;">
                        <strong>Action Required:</strong> Please verify your billing credentials <span class="phish-hotspot" data-hotspot-id="urgency">within 24 hours</span> to keep your stream active.
                    </div>
                    <div style="text-align: center; margin: 28px 0;">
                        <a href="http://login.netflix-update-billing.org/verify" class="phish-hotspot" data-hotspot-id="link" data-hover-url="http://login.netflix-update-billing.org/verify" style="background-color: #e50914; color: white; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; display: inline-block;">Update Billing Information</a>
                    </div>
                    <p style="font-size: 12px; color: #777777; line-height: 1.4;">
                        If you have already resolved this issue, please ignore this email. Subscription services are governed by Netflix Terms of Use.
                    </p>
                </div>
            </div>
        `
    },
    {
        id: 3,
        sender: "Robert Vance <ceo.company.vance@gmail.com>",
        subject: "Urgent task - Contact me immediately",
        date: "Yesterday",
        excerpt: "Hey, I am currently in a client meeting and need you to handle a quick task...",
        isUnread: true,
        isPhishing: true,
        hotspots: ["sender", "urgency", "request"],
        explanation: "This is a classic Spear Phishing / CEO Fraud attack. Red flags: 1. The sender display name is the CEO, but the actual email address is a generic public '@gmail.com' address. 2. The email bypasses official procedures, demanding 'urgent' action. 3. It requests the purchase of untraceable gift cards, which is a common monetization tactic for scammers.",
        bodyHTML: `
            <div style="font-family: Calibri, sans-serif; font-size: 15px; color: #000000; padding: 10px;">
                <p>Hey,</p>
                <p>I am currently tied up in an important <span class="phish-hotspot" data-hotspot-id="urgency">confidential client meeting</span> and cannot be disturbed by calls.</p>
                <p>I need a quick favor. <span class="phish-hotspot" data-hotspot-id="request">Can you purchase 5 Apple Gift Cards ($100 each) right away?</span> I need to send the codes to our client contacts as an appreciation gift before this meeting finishes.</p>
                <p>Please buy them from a nearby convenience store, scratch the back to reveal the codes, and email me clear photos of the codes here. I will submit the expense report to reimburse you by this afternoon.</p>
                <p>Do not mention this to anyone else as it is meant to be a surprise gift.</p>
                <br>
                <p>Thanks,</p>
                <p><strong>Robert Vance</strong><br>Chief Executive Officer</p>
            </div>
        `
    },
    {
        id: 4,
        sender: "PayPal Security <resolution-center@paypaI-security.com>",
        subject: "Security Notification: Unauthorized login attempt blocked",
        date: "2 days ago",
        excerpt: "We detected an unauthorized login attempt from IP 185.220.101.4. Review now...",
        isUnread: false,
        isPhishing: true,
        hotspots: ["sender", "greeting", "urgency", "link"],
        explanation: "This is a banking brand phishing email. Red flags: 1. Domain spoofing: the domain is 'paypaI-security.com' with a capital 'I' instead of a lowercase 'l' (PayPal), a technique called typo-squatting. 2. It uses a generic greeting 'Dear Customer'. 3. It uses alarming warnings of international logins to prompt panic. 4. The link points to 'unsecure-paypal-login.com', which is a rogue credential-harvesting server.",
        bodyHTML: `
            <div style="font-family: Arial, sans-serif; font-size: 14px; color: #333333; max-width: 600px; margin: 0 auto; border: 1px solid #dcdcdc; border-radius: 8px;">
                <div style="background-color: #003087; padding: 20px; border-radius: 8px 8px 0 0;">
                    <span style="color: white; font-weight: bold; font-size: 20px; font-style: italic;">PayPal</span>
                </div>
                <div style="padding: 24px;">
                    <p style="margin-bottom: 16px;">
                        <span class="phish-hotspot" data-hotspot-id="greeting">Dear customer,</span>
                    </p>
                    <p style="margin-bottom: 16px; line-height: 1.5;">
                        We detected a suspicious login attempt on your account from IP address 185.220.101.4 in Moscow, Russia on June 07, 2026.
                    </p>
                    <p style="margin-bottom: 20px; line-height: 1.5; color: #ef4444; font-weight: bold;">
                        To secure your funds and prevent fraudulent withdrawals, we have temporarily restricted account features.
                    </p>
                    <p style="margin-bottom: 24px;">
                        Please verify your identity <span class="phish-hotspot" data-hotspot-id="urgency">immediately</span> to lift this restriction.
                    </p>
                    <div style="text-align: center; margin: 24px 0;">
                        <a href="http://unsecure-paypal-login.com" class="phish-hotspot" data-hotspot-id="link" data-hover-url="http://unsecure-paypal-login.com" style="background-color: #0070ba; color: white; padding: 12px 28px; text-decoration: none; font-weight: bold; border-radius: 20px; display: inline-block;">Secure Account Now</a>
                    </div>
                </div>
            </div>
        `
    }
];

// Quiz scenario database
const quizDatabase = [
    {
        question: "An email arrives from the 'HR Payroll Department' informing you that your banking details need to be updated within 48 hours to receive this month's salary. It links to a login portal. What should you do?",
        options: [
            "Click the link immediately to ensure you get paid on time.",
            "Verify the link, enter your credentials, and contact HR afterwards.",
            "Ignore the email completely; HR would never send salary notifications via email.",
            "Close the email, open a new browser tab, manually type the HR portal URL, and check your dashboard or call HR directly."
        ],
        correctIndex: 3,
        explanation: "Correct! The safest path is out-of-band verification. Never click links in emails that request urgent account updates or credential entries. Access the site manually through official bookmarked links or trusted URLs."
    },
    {
        question: "What is 'Typo-squatting' in the context of email and website security?",
        options: [
            "Writing emails with multiple grammatical errors to confuse spam filters.",
            "Registering domain names that are close misspellings of popular brands (e.g. paypaI.com or netf1ix.com) to deceive targets.",
            "Hacking into a company domain registrar and changing DNS servers.",
            "A form of physical shoulder-surfing where someone watches you type passwords."
        ],
        correctIndex: 1,
        explanation: "Correct! Typo-squatting relies on visually similar characters (e.g., using a capital 'I' to mimic a lowercase 'l') or slight typos to trick users into trusting a spoofed sender address or mock landing page."
    },
    {
        question: "You hover over a link in an email claiming to be from FedEx, and the browser preview displays 'http://fedex.shipment-tracking-alert.com/status'. What does this indicate?",
        options: [
            "The link is safe because it contains the brand name 'fedex'.",
            "The link is suspicious because the actual domain name is 'shipment-tracking-alert.com', not 'fedex.com'.",
            "The link is secure because it has the word 'status' at the end.",
            "The email is legitimate and has been redirected by FedEx servers."
        ],
        correctIndex: 1,
        explanation: "Correct! In web domains, the true host is the part directly preceding the final TLD (e.g., '.com') and its preceding slash. Here, 'fedex' is just a sub-domain of 'shipment-tracking-alert.com'. FedEx has no control over this domain."
    },
    {
        question: "Which of the following describes a 'Business Email Compromise' (BEC) attack vector?",
        options: [
            "Flooding a company's email server with spam until it crash-loops.",
            "Spoofing or hacking a supplier or executive account to deceive staff into changing wire transfer details or sending payroll tax forms.",
            "Using malicious macro attachments in billing invoices to infect local office PCs with ransomware.",
            "Intercepting Wi-Fi signals in public cafes to sniff local corporate emails."
        ],
        correctIndex: 1,
        explanation: "Correct! BEC relies heavily on high-pressure social engineering and authority spoofing. Attackers impersonate executives or known vendors to trick employees into bypassing standard compliance filters to transfer funds."
    },
    {
        question: "If an email has a padlock icon next to the sender name in your mail client, what does this guarantee?",
        options: [
            "It guarantees the email has been scanned and is free from malicious code.",
            "It guarantees that the content of the email is fully encrypted and cannot be forged.",
            "It guarantees that the connection between your server and their server was secure, but it does NOT guarantee the sender's identity or email safety.",
            "It guarantees that the sender is an officially registered business entity."
        ],
        correctIndex: 2,
        explanation: "Correct! Padlock icons or transport security alerts indicate that the transfer protocol was encrypted (TLS), preventing third-party wiretap sniffing. However, it does not confirm the sender's malicious intent. Phishers routinely encrypt their email transmissions."
    }
];

let quizState = {
    isActive: false,
    currentIndex: 0,
    score: 0
};

// --- DOM Navigation & Switch Tabs ---
function switchModule(moduleName) {
    // Hide all viewports
    document.getElementById('moduleSimulator').classList.remove('active');
    document.getElementById('moduleQuiz').classList.remove('active');
    document.getElementById('moduleHub').classList.remove('active');
    
    // De-activate all tabs
    document.getElementById('tabSimulator').classList.remove('active');
    document.getElementById('tabQuiz').classList.remove('active');
    document.getElementById('tabHub').classList.remove('active');
    
    // Activate requested tab & panel
    if (moduleName === 'simulator') {
        document.getElementById('moduleSimulator').classList.add('active');
        document.getElementById('tabSimulator').classList.add('active');
    } else if (moduleName === 'quiz') {
        document.getElementById('moduleSimulator').classList.remove('active');
        document.getElementById('moduleQuiz').classList.add('active');
        document.getElementById('tabQuiz').classList.add('active');
    } else if (moduleName === 'hub') {
        document.getElementById('moduleHub').classList.add('active');
        document.getElementById('tabHub').classList.add('active');
    }
}

// --- MODULE 1: INBOX SIMULATOR LOGIC ---
function renderEmailList() {
    const listContainer = document.getElementById('emailItemsContainer');
    listContainer.innerHTML = "";
    
    let unreadCount = 0;
    
    emailDatabase.forEach(email => {
        const item = document.createElement('div');
        item.className = `email-item ${email.isUnread ? 'unread' : ''} ${email.id === currentEmailId ? 'active' : ''}`;
        item.onclick = () => selectEmail(email.id);
        
        // Excerpt truncated
        const excerpt = email.excerpt;
        
        // Check evaluation badge status
        let verdictBadge = "";
        if (evaluatedEmails.hasOwnProperty(email.id)) {
            const evalResult = evaluatedEmails[email.id];
            verdictBadge = evalResult.correct 
                ? `<span style="font-size: 10px; padding: 2px 6px; border-radius: 4px; background: rgba(16,185,129,0.15); color: #10b981; border: 1px solid rgba(16,185,129,0.3); font-weight: bold; margin-top: 4px; display: inline-block;">CORRECT</span>`
                : `<span style="font-size: 10px; padding: 2px 6px; border-radius: 4px; background: rgba(239,68,68,0.15); color: #ef4444; border: 1px solid rgba(239,68,68,0.3); font-weight: bold; margin-top: 4px; display: inline-block;">FAILED</span>`;
        } else if (email.isUnread) {
            unreadCount++;
        }
        
        item.innerHTML = `
            <div class="item-meta">
                <span class="item-sender">${email.sender.split("<")[0].trim()}</span>
                <span class="item-date">${email.date}</span>
            </div>
            <div class="item-subject">${email.subject}</div>
            <div class="item-excerpt">${excerpt}</div>
            ${verdictBadge}
        `;
        
        listContainer.appendChild(item);
    });
    
    // Update unread counter in UI
    document.getElementById('unreadCount').textContent = `${unreadCount} Unread`;
}

function selectEmail(emailId) {
    currentEmailId = emailId;
    flaggedHotspots.clear();
    
    // Mark email as read in local storage
    const email = emailDatabase.find(e => e.id === emailId);
    if (email) {
        email.isUnread = false;
    }
    
    renderEmailList();
    loadEmailContent(email);
}

function loadEmailContent(email) {
    document.getElementById('readerEmptyState').classList.add('hidden');
    
    const layout = document.getElementById('readerContentLayout');
    layout.classList.remove('hidden');
    
    // Populate simple metadata fields
    // P.S. To make sender and subject inspectable, wrap portions in hotspot spans
    if (email.isPhishing) {
        document.getElementById('emailFrom').innerHTML = `<span class="phish-hotspot" data-hotspot-id="sender">${escapeHTML(email.sender)}</span>`;
        document.getElementById('emailSubject').innerHTML = email.id === 3 
            ? `<span class="phish-hotspot" data-hotspot-id="urgency">${escapeHTML(email.subject)}</span>`
            : escapeHTML(email.subject);
    } else {
        document.getElementById('emailFrom').textContent = email.sender;
        document.getElementById('emailSubject').textContent = email.subject;
    }
    
    document.getElementById('emailDate').textContent = email.date;
    
    // Load HTML body content
    const bodyWrapper = document.getElementById('emailBodyHTML');
    bodyWrapper.innerHTML = email.bodyHTML;
    
    // Reset banner and footer decision controls
    const banner = document.getElementById('feedbackBanner');
    banner.classList.add('hidden');
    
    const footer = document.querySelector('.decision-footer');
    
    if (evaluatedEmails.hasOwnProperty(email.id)) {
        // Already evaluated, show results and hide actions
        footer.classList.add('hidden');
        showVerdictFeedback(email.id);
    } else {
        footer.classList.remove('hidden');
    }
    
    // Attach listener hooks for hover tooltips and clicks on hotspots
    attachHotspotHooks(email);
}

function attachHotspotHooks(email) {
    const readerPane = document.getElementById('emailReaderContainer');
    const tooltip = document.getElementById('linkTooltip');
    const tooltipUrl = document.getElementById('linkTooltipUrl');
    
    // Get all hotspot elements inside active email reader
    const hotspots = readerPane.querySelectorAll('.phish-hotspot');
    
    hotspots.forEach(elem => {
        // Click Event - Toggle flagged
        elem.onclick = (e) => {
            e.stopPropagation();
            
            // If already evaluated, don't allow toggling
            if (evaluatedEmails.hasOwnProperty(email.id)) return;
            
            const hotspotId = elem.getAttribute('data-hotspot-id');
            
            if (flaggedHotspots.has(hotspotId)) {
                flaggedHotspots.delete(hotspotId);
                elem.classList.remove('flagged');
            } else {
                flaggedHotspots.add(hotspotId);
                elem.classList.add('flagged');
            }
        };
        
        // Link Hover Tooltip Simulation (like browser status bar check)
        const hoverUrl = elem.getAttribute('data-hover-url');
        if (hoverUrl) {
            elem.onmouseover = (e) => {
                tooltipUrl.textContent = hoverUrl;
                tooltip.classList.add('visible');
            };
            elem.onmouseout = () => {
                tooltip.classList.remove('visible');
            };
        }
    });
}

// Verdict Submission Logic
function submitVerdict(userClaimsSafe) {
    const email = emailDatabase.find(e => e.id === currentEmailId);
    if (!email) return;
    
    let isCorrect = false;
    let pointsEarned = 0;
    
    if (email.isPhishing) {
        if (!userClaimsSafe) {
            // Correctly flagged it as a Phish
            isCorrect = true;
            pointsEarned = 100; // Base points
            
            // Bonus points for correct hot-spots highlighted
            const required = email.hotspots || [];
            let highlightedCorrectCount = 0;
            
            required.forEach(hid => {
                if (flaggedHotspots.has(hid)) {
                    highlightedCorrectCount++;
                    pointsEarned += 25; // 25 XP per correct hotspot highlighted
                }
            });
        }
    } else {
        if (userClaimsSafe) {
            // Correctly labeled standard email as Safe
            isCorrect = true;
            pointsEarned = 100;
        }
    }
    
    // Store result
    evaluatedEmails[email.id] = {
        correct: isCorrect,
        points: pointsEarned,
        userClaimedSafe: userClaimsSafe,
        userFlaggedSpots: Array.from(flaggedHotspots)
    };
    
    // Increment Score stats
    userXP += pointsEarned;
    updateUserScoreboard();
    
    // Redraw list to show Verdict status
    renderEmailList();
    
    // Hide footer controls
    document.querySelector('.decision-footer').classList.add('hidden');
    
    // Show detailed banner explanation
    showVerdictFeedback(email.id);
}

function showVerdictFeedback(emailId) {
    const email = emailDatabase.find(e => e.id === emailId);
    const evalData = evaluatedEmails[emailId];
    if (!email || !evalData) return;
    
    const banner = document.getElementById('feedbackBanner');
    const icon = document.getElementById('feedbackIcon');
    const title = document.getElementById('feedbackTitle');
    const text = document.getElementById('feedbackText');
    const explanation = document.getElementById('feedbackExplanation');
    
    banner.classList.remove('hidden');
    
    // Style hotspots to show actual corrections (color coded)
    const readerPane = document.getElementById('emailReaderContainer');
    const hotspots = readerPane.querySelectorAll('.phish-hotspot');
    
    hotspots.forEach(elem => {
        const hid = elem.getAttribute('data-hotspot-id');
        elem.classList.remove('flagged');
        
        if (email.isPhishing) {
            // If it is phishing, highlight the required hotspots in green to teach them, 
            // and if the user flagged it, add a checkmark.
            elem.style.border = "1.5px dashed #10b981";
            elem.style.background = "rgba(16, 185, 129, 0.1)";
            
            if (evalData.userFlaggedSpots.includes(hid)) {
                elem.style.border = "2px solid #10b981";
                elem.style.background = "rgba(16, 185, 129, 0.2)";
                // Add a small tag or visual aid
            }
        }
    });

    if (evalData.correct) {
        banner.style.borderTopColor = "#10b981"; // Success green
        icon.textContent = "🥇 Success!";
        title.textContent = `Verdict Correct! (+${evalData.points} XP)`;
        title.style.color = "#10b981";
        
        if (email.isPhishing) {
            text.textContent = `Excellent analysis! You accurately identified this email as a phishing attack and isolated the suspicious indicators.`;
        } else {
            text.textContent = `Correct! This is a legitimate operational email. You avoided false positives and safely verified its source.`;
        }
    } else {
        banner.style.borderTopColor = "#ef4444"; // Danger red
        icon.textContent = "⚠️ Warning!";
        title.textContent = `Verdict Incorrect! (+${evalData.points} XP)`;
        title.style.color = "#ef4444";
        
        if (email.isPhishing) {
            text.textContent = `Caution: You marked this email as safe, but it is actually a dangerous phishing attack! You would have fallen victim.`;
        } else {
            text.textContent = `Caution: You flagged this legitimate notification as phishing. Bypassing operational updates might disrupt workflows.`;
        }
    }
    
    explanation.textContent = email.explanation;
}

// --- MODULE 2: SCENARIO QUIZ LOGIC ---
function startQuiz() {
    document.getElementById('quizIntroState').classList.add('hidden');
    document.getElementById('quizPlayState').classList.remove('hidden');
    document.getElementById('quizResultState').classList.add('hidden');
    
    quizState.isActive = true;
    quizState.currentIndex = 0;
    quizState.score = 0;
    
    loadQuizQuestion();
}

function loadQuizQuestion() {
    const qData = quizDatabase[quizState.currentIndex];
    
    // Reset feedback alert
    document.getElementById('quizFeedbackBox').classList.add('hidden');
    
    // Progress
    const progressPct = ((quizState.currentIndex + 1) / quizDatabase.length) * 100;
    document.getElementById('quizProgressFill').style.width = `${progressPct}%`;
    document.getElementById('quizQuestionNum').textContent = `Scenario ${quizState.currentIndex + 1} of ${quizDatabase.length}`;
    document.getElementById('quizScoreCount').textContent = `Score: ${quizState.score} / ${quizDatabase.length}`;
    
    // Question Text
    document.getElementById('quizQuestionText').textContent = qData.question;
    
    // Question Options
    const optionsContainer = document.getElementById('quizOptionsList');
    optionsContainer.innerHTML = "";
    
    qData.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = "quiz-option";
        btn.textContent = opt;
        btn.onclick = () => submitQuizAnswer(idx, btn);
        optionsContainer.appendChild(btn);
    });
}

function submitQuizAnswer(selectedIdx, btnElement) {
    const qData = quizDatabase[quizState.currentIndex];
    const optionsContainer = document.getElementById('quizOptionsList');
    const btns = optionsContainer.getElementsByClassName('quiz-option');
    
    // Disable all options
    for (let btn of btns) {
        btn.disabled = true;
    }
    
    const isCorrect = (selectedIdx === qData.correctIndex);
    
    // Style selected and correct options
    btnElement.classList.add(isCorrect ? 'correct' : 'incorrect');
    if (!isCorrect) {
        btns[qData.correctIndex].classList.add('correct');
    }
    
    if (isCorrect) {
        quizState.score++;
    }
    
    // Show feedback box
    const feedbackBox = document.getElementById('quizFeedbackBox');
    const resultText = document.getElementById('quizFeedbackResultText');
    const resultIcon = document.getElementById('quizFeedbackIcon');
    const explanation = document.getElementById('quizFeedbackExplanation');
    
    feedbackBox.classList.remove('hidden');
    
    if (isCorrect) {
        resultText.textContent = "Correct Answer!";
        resultText.parentNode.className = "feedback-alert-title correct";
        resultIcon.textContent = "🟢";
    } else {
        resultText.textContent = "Incorrect Answer";
        resultText.parentNode.className = "feedback-alert-title incorrect";
        resultIcon.textContent = "🔴";
    }
    
    explanation.textContent = qData.explanation;
}

function nextQuestion() {
    quizState.currentIndex++;
    
    if (quizState.currentIndex < quizDatabase.length) {
        loadQuizQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    quizState.isActive = false;
    document.getElementById('quizPlayState').classList.add('hidden');
    
    const resultState = document.getElementById('quizResultState');
    resultState.classList.remove('hidden');
    
    // Award XP
    const quizXP = quizState.score * 100;
    userXP += quizXP;
    updateUserScoreboard();
    
    document.getElementById('finalScoreVal').textContent = `${quizState.score} / ${quizDatabase.length}`;
    document.getElementById('xpGainedVal').textContent = quizXP;
}

function resetQuiz() {
    startQuiz();
}

// --- UTILITIES & STATS MANAGEMENT ---
function updateUserScoreboard() {
    document.getElementById('expPoints').textContent = `${userXP} XP`;
    
    // Calculate Rank Badges
    const badgeEl = document.getElementById('securityBadge');
    let rank = "Novice Agent";
    
    if (userXP >= 900) {
        rank = "Cyber Shield Sentinel";
        badgeEl.style.color = "#a78bfa"; // Glowing purple
    } else if (userXP >= 600) {
        rank = "Phishing Detective";
        badgeEl.style.color = "#38bdf8"; // Blue cyan
    } else if (userXP >= 300) {
        rank = "Security Advisor";
        badgeEl.style.color = "#34d399"; // Green
    }
    
    badgeEl.textContent = rank;
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Initialize Module App
window.onload = () => {
    // Render the initial left panel email inbox list
    renderEmailList();
    
    // Pre-select first email for user ease
    selectEmail(1);
};
