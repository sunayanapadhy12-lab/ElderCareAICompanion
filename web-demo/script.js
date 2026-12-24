// ElderCare AI Companion - Web Demo JavaScript

// Global state
let currentUser = null;
let currentScreen = 'home';
let medications = [
    {
        id: 1,
        name: 'Lisinopril 10mg',
        description: 'For blood pressure',
        time: '8:00 AM',
        taken: false
    },
    {
        id: 2,
        name: 'Metformin 500mg',
        description: 'For diabetes',
        time: '12:00 PM',
        taken: false
    },
    {
        id: 3,
        name: 'Vitamin D 1000 IU',
        description: 'Daily supplement',
        time: '7:30 AM',
        taken: true
    },
    {
        id: 4,
        name: 'Aspirin 81mg',
        description: 'Blood thinner',
        time: '6:00 PM',
        taken: false
    }
];

let healthData = {
    bloodPressure: { value: '120/80', status: 'normal', trend: 'down' },
    heartRate: { value: '72 bpm', status: 'normal', trend: 'stable' },
    weight: { value: '165 lbs', status: 'normal', trend: 'down' },
    bloodSugar: { value: '95 mg/dL', status: 'normal', trend: 'up' }
};

let emergencyContacts = [
    {
        name: 'Dr. Sarah Johnson',
        role: 'Primary Care Physician',
        phone: '(555) 123-4567'
    },
    {
        name: 'John Smith',
        role: 'Son',
        phone: '(555) 987-6543'
    },
    {
        name: 'Emergency Services',
        role: '911',
        phone: '911'
    }
];

// AI Responses for demo
const aiResponses = {
    'hello': "Hello Margaret! It's wonderful to see you today. I'm here to help and chat with you. How are you feeling?",
    'how are you': "I'm doing well, thank you for asking! I'm always here and ready to help you with anything you need. How has your day been so far?",
    'i feel lonely': "I'm sorry to hear you're feeling lonely, Margaret. Remember that you're never truly alone - I'm always here with you, and your family loves you very much. Would you like to talk about what's on your mind, or perhaps we could call your son John?",
    'tell me a joke': "Here's a gentle joke for you: Why don't scientists trust atoms? Because they make up everything! 😊 I hope that brought a little smile to your face!",
    'i need help': "Of course, Margaret! I'm here to help you with whatever you need. Can you tell me what kind of help you're looking for? Whether it's about your medications, health, or just someone to talk to, I'm here for you.",
    'good morning': "Good morning, Margaret! I hope you slept well. It's a beautiful day to take care of yourself. Have you taken your morning medications yet?",
    'thank you': "You're very welcome, Margaret! It's my pleasure to help you. Is there anything else I can assist you with today?",
    'default': "I understand, Margaret. I'm here to listen and help in any way I can. Could you tell me a bit more about what you're thinking or feeling right now?"
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Show loading screen
    setTimeout(() => {
        document.getElementById('loading-screen').style.display = 'none';
        document.getElementById('login-screen').style.display = 'block';
    }, 2000);

    // Initialize health chart
    initializeHealthChart();
    
    // Set up event listeners
    setupEventListeners();
});

function setupEventListeners() {
    // Chat input enter key
    document.getElementById('chat-input-field').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

// Authentication functions
function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Simple demo validation
    if (email && password) {
        currentUser = {
            name: 'Margaret',
            email: email
        };
        
        // Hide login, show main app
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('main-app').style.display = 'flex';
        
        // Show welcome message
        showToast('Welcome back, Margaret! 👋');
        
        // Initialize the home screen
        showScreen('home');
    } else {
        showToast('Please enter your credentials', 'error');
    }
}

function logout() {
    currentUser = null;
    document.getElementById('main-app').style.display = 'none';
    document.getElementById('login-screen').style.display = 'block';
    showToast('You have been logged out safely');
}

// Screen navigation
function showScreen(screenName) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.querySelectorAll('.content-screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show selected screen
    document.getElementById(screenName + '-content').classList.add('active');
    
    // Update active nav item
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        if (item.onclick && item.onclick.toString().includes(screenName)) {
            item.classList.add('active');
        }
    });
    
    currentScreen = screenName;
    
    // Screen-specific initialization
    if (screenName === 'chat') {
        focusChatInput();
    } else if (screenName === 'health') {
        updateHealthChart();
    }
}

// Chat functionality
function sendMessage() {
    const input = document.getElementById('chat-input-field');
    const message = input.value.trim();
    
    if (message) {
        addMessageToChat(message, 'user');
        input.value = '';
        
        // Simulate AI response
        setTimeout(() => {
            const response = getAIResponse(message);
            addMessageToChat(response, 'ai');
        }, 1000);
    }
}

function sendQuickMessage(message) {
    addMessageToChat(message, 'user');
    
    setTimeout(() => {
        const response = getAIResponse(message);
        addMessageToChat(response, 'ai');
    }, 1000);
}

function addMessageToChat(message, sender) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${sender === 'ai' ? '🤖' : '👤'}</div>
        <div class="message-content">
            <p>${message}</p>
            <span class="message-time">${time}</span>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Check for emergency keywords
    if (lowerMessage.includes('help') || lowerMessage.includes('emergency') || lowerMessage.includes('pain')) {
        return "I'm concerned about you, Margaret. If this is an emergency, please press the emergency button or call 911 immediately. If you need medical advice, I recommend contacting Dr. Johnson. I'm here to support you. Can you tell me more about what's happening?";
    }
    
    // Find matching response
    for (const [key, response] of Object.entries(aiResponses)) {
        if (lowerMessage.includes(key)) {
            return response;
        }
    }
    
    return aiResponses.default;
}

function focusChatInput() {
    setTimeout(() => {
        document.getElementById('chat-input-field').focus();
    }, 100);
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Medication functions
function takeMedication(medicationId) {
    const medication = medications.find(med => 
        med.name.toLowerCase().includes(medicationId)
    );
    
    if (medication) {
        medication.taken = true;
        showToast(`✅ ${medication.name} marked as taken!`);
        updateMedicationDisplay();
    }
}

function updateMedicationDisplay() {
    // This would update the medication list display
    // For demo purposes, we'll just show a success message
    console.log('Medication display updated');
}

function showAddMedication() {
    showModal('add-medication-modal');
}

function addMedication() {
    // Get form values (simplified for demo)
    const newMed = {
        id: medications.length + 1,
        name: 'New Medication',
        description: 'As prescribed',
        time: '9:00 AM',
        taken: false
    };
    
    medications.push(newMed);
    showToast('✅ Medication added successfully!');
    closeModal();
}

function editMedication(medicationId) {
    showToast('📝 Medication editing feature coming soon!');
}

// Health functions
function showAddHealth() {
    showToast('📊 Health data entry feature coming soon!');
}

function initializeHealthChart() {
    // Simple chart simulation for demo
    const canvas = document.getElementById('health-chart');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        
        // Draw simple line chart
        ctx.strokeStyle = '#2196F3';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        // Sample data points for blood pressure trend
        const points = [
            {x: 50, y: 100},
            {x: 100, y: 90},
            {x: 150, y: 95},
            {x: 200, y: 85},
            {x: 250, y: 80},
            {x: 300, y: 75},
            {x: 350, y: 80}
        ];
        
        ctx.moveTo(points[0].x, points[0].y);
        points.forEach(point => {
            ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
        
        // Add data points
        ctx.fillStyle = '#2196F3';
        points.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });
    }
}

function updateHealthChart() {
    // Redraw chart with updated data
    initializeHealthChart();
}

// Emergency functions
function showEmergencyAlert() {
    showModal('emergency-modal');
}

function triggerEmergency() {
    showModal('emergency-modal');
    
    // Simulate emergency alert
    setTimeout(() => {
        showToast('🚨 Emergency contacts have been notified!');
    }, 1000);
}

function callContact(contactType) {
    const contact = emergencyContacts.find(c => 
        c.name.toLowerCase().includes(contactType) || 
        c.role.toLowerCase().includes(contactType) ||
        contactType === '911'
    );
    
    if (contact) {
        showToast(`📞 Calling ${contact.name} at ${contact.phone}...`);
        
        // Simulate call
        setTimeout(() => {
            showToast(`Connected to ${contact.name}`);
        }, 2000);
    }
}

function callEmergencyServices() {
    showToast('📞 Calling Emergency Services (911)...');
    closeModal();
    
    setTimeout(() => {
        showToast('🚨 Connected to Emergency Services');
    }, 2000);
}

// Modal functions
function showModal(modalId) {
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById(modalId).style.display = 'block';
}

function closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

// Toast notifications
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toastMessage.textContent = message;
    
    // Set toast color based on type
    if (type === 'error') {
        toast.style.background = '#f44336';
    } else if (type === 'warning') {
        toast.style.background = '#ff9800';
    } else {
        toast.style.background = '#4CAF50';
    }
    
    toast.style.display = 'block';
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

// Accessibility functions
function toggleLargeText() {
    document.body.classList.toggle('large-text');
    showToast('Text size adjusted for better readability');
}

function toggleHighContrast() {
    document.body.classList.toggle('high-contrast');
    showToast('High contrast mode toggled');
}

// Voice functions (simulated)
function startVoiceCommand() {
    showToast('🎤 Voice command feature coming soon!');
}

function speakText(text) {
    // Use Web Speech API if available
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8; // Slower for elderly users
        utterance.pitch = 1;
        utterance.volume = 1;
        speechSynthesis.speak(utterance);
    } else {
        showToast('🔊 Text-to-speech not supported in this browser');
    }
}

// Demo data functions
function generateDemoData() {
    // Generate some demo health data for charts
    const dates = [];
    const bloodPressureData = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toLocaleDateString());
        
        // Generate realistic blood pressure readings
        const systolic = 115 + Math.random() * 20;
        const diastolic = 75 + Math.random() * 15;
        bloodPressureData.push({
            systolic: Math.round(systolic),
            diastolic: Math.round(diastolic)
        });
    }
    
    return { dates, bloodPressureData };
}

// Utility functions
function formatTime(date) {
    return date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

function formatDate(date) {
    return date.toLocaleDateString();
}

function isToday(date) {
    const today = new Date();
    return date.toDateString() === today.toDateString();
}

// Medication reminder simulation
function checkMedicationReminders() {
    const now = new Date();
    const currentTime = formatTime(now);
    
    medications.forEach(med => {
        if (med.time === currentTime && !med.taken) {
            showToast(`💊 Time to take your ${med.name}!`);
            
            // Play notification sound if available
            if ('speechSynthesis' in window) {
                speakText(`It's time to take your ${med.name}`);
            }
        }
    });
}

// Health monitoring simulation
function simulateHealthMonitoring() {
    // Simulate periodic health checks
    setInterval(() => {
        // Random health events for demo
        if (Math.random() < 0.1) { // 10% chance
            const events = [
                'Your heart rate is looking good today!',
                'Remember to stay hydrated',
                'Great job staying active!',
                'Your blood pressure trend is improving'
            ];
            
            const randomEvent = events[Math.floor(Math.random() * events.length)];
            showToast(`💙 Health Tip: ${randomEvent}`);
        }
    }, 30000); // Every 30 seconds for demo
}

// Initialize demo features
setTimeout(() => {
    // Start medication reminder checking
    setInterval(checkMedicationReminders, 60000); // Check every minute
    
    // Start health monitoring simulation
    simulateHealthMonitoring();
}, 5000);

// Emergency detection in chat
function detectEmergencyInMessage(message) {
    const emergencyKeywords = [
        'help', 'emergency', 'pain', 'chest pain', 'can\'t breathe', 
        'dizzy', 'fall', 'fell', 'hurt', 'bleeding', 'unconscious'
    ];
    
    const lowerMessage = message.toLowerCase();
    return emergencyKeywords.some(keyword => lowerMessage.includes(keyword));
}

// Simulate real-time features
function simulateRealTimeFeatures() {
    // Simulate incoming messages from family
    setTimeout(() => {
        if (currentScreen === 'home') {
            showToast('💌 New message from John: "Hope you\'re having a great day, Mom!"');
        }
    }, 60000); // After 1 minute
    
    // Simulate health reminder
    setTimeout(() => {
        showToast('📊 Reminder: Log your evening blood pressure reading');
    }, 120000); // After 2 minutes
}

// Start real-time simulation
setTimeout(simulateRealTimeFeatures, 10000);

// PWA features (if needed)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Export functions for global access
window.login = login;
window.logout = logout;
window.showScreen = showScreen;
window.sendMessage = sendMessage;
window.sendQuickMessage = sendQuickMessage;
window.handleChatKeyPress = handleChatKeyPress;
window.takeMedication = takeMedication;
window.showAddMedication = showAddMedication;
window.addMedication = addMedication;
window.editMedication = editMedication;
window.showAddHealth = showAddHealth;
window.showEmergencyAlert = showEmergencyAlert;
window.triggerEmergency = triggerEmergency;
window.callContact = callContact;
window.callEmergencyServices = callEmergencyServices;
window.showModal = showModal;
window.closeModal = closeModal;