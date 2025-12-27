// DOM Elements
const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const clearChat = document.getElementById('clearChat');
const toggleTheme = document.getElementById('toggleTheme');
const terminalContent = document.getElementById('terminalContent');
const terminalSection = document.getElementById('terminalSection');
const toggleTerminal = document.getElementById('toggleTerminal');
const previewPanel = document.getElementById('previewPanel');
const previewFrame = document.getElementById('previewFrame');
const loadingOverlay = document.getElementById('loadingOverlay');
const templateBtns = document.querySelectorAll('.template-btn');

// State
let isProcessing = false;
let currentProject = null;
let messages = [];
let sessionId = 'session_' + Date.now();

// API Base URL
const API_BASE = window.location.origin;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    setupEventListeners();
    autoResizeTextarea();
});

// Event Listeners
function setupEventListeners() {
    sendBtn.addEventListener('click', handleSend);
    
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    });

    userInput.addEventListener('input', autoResizeTextarea);

    clearChat.addEventListener('click', () => {
        if (confirm('Clear all messages?')) {
            clearMessages();
            sessionId = 'session_' + Date.now();
        }
    });

    toggleTheme.addEventListener('click', () => {
        const currentTheme = document.body.dataset.theme;
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.body.dataset.theme = newTheme;
        localStorage.setItem('theme', newTheme);
        toggleTheme.textContent = newTheme === 'light' ? '🌙' : '☀️';
    });

    toggleTerminal.addEventListener('click', () => {
        const content = document.getElementById('terminalContent');
        const isHidden = content.style.display === 'none';
        content.style.display = isHidden ? 'block' : 'none';
        toggleTerminal.textContent = isHidden ? '−' : '+';
    });

    templateBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const prompt = btn.dataset.prompt;
            userInput.value = prompt;
            autoResizeTextarea();
            userInput.focus();
        });
    });

    document.getElementById('closePreview')?.addEventListener('click', () => {
        previewPanel.classList.remove('active');
    });

    document.getElementById('refreshPreview')?.addEventListener('click', () => {
        if (currentProject) {
            loadPreview(currentProject);
        }
    });

    document.getElementById('openExternal')?.addEventListener('click', () => {
        if (currentProject) {
            window.open(currentProject + '/index.html', '_blank');
        }
    });
}

// Auto-resize textarea
function autoResizeTextarea() {
    userInput.style.height = 'auto';
    userInput.style.height = Math.min(userInput.scrollHeight, 150) + 'px';
}

// Load theme
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.body.dataset.theme = savedTheme;
    toggleTheme.textContent = savedTheme === 'light' ? '🌙' : '☀️';
}

// Handle send message
async function handleSend() {
    const message = userInput.value.trim();
    if (!message || isProcessing) return;

    addMessage('user', message);
    userInput.value = '';
    autoResizeTextarea();
    
    isProcessing = true;
    sendBtn.disabled = true;
    showLoading(true);

    // Clear terminal for new request
    terminalContent.innerHTML = `
        <div class="terminal-line">
            <span class="terminal-prompt">$</span>
            <span class="terminal-text">Processing request...</span>
        </div>
    `;

    try {
        const response = await fetch(`${API_BASE}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                message,
                sessionId 
            })
        });

        const data = await response.json();

        if (data.success) {
            // Show executed commands in terminal
            if (data.commands && data.commands.length > 0) {
                terminalContent.innerHTML = '';
                for (const cmd of data.commands) {
                    addTerminalLine(cmd.command);
                    const resultType = cmd.result.startsWith('Error') ? 'error' : 'success';
                    addTerminalLine(cmd.result, resultType);
                }
            }

            // Extract project name for preview
            const projectMatch = data.commands?.[0]?.command?.match(/mkdir -p (\S+)/);
            if (projectMatch) {
                currentProject = `/projects/${projectMatch[1]}`;
                addTerminalLine(`✅ Project ready at: ${currentProject}`, 'success');
            }

            // Show AI response
            addMessage('assistant', data.response);

            // Show preview if project was created
            if (currentProject) {
                setTimeout(() => {
                    loadPreview(currentProject);
                }, 500);
            }
        } else {
            addMessage('assistant', `❌ Error: ${data.error}`);
            addTerminalLine(`Error: ${data.error}`, 'error');
        }

    } catch (error) {
        addMessage('assistant', `❌ Connection error: ${error.message}. Make sure the server is running.`);
        addTerminalLine(`Error: ${error.message}`, 'error');
    } finally {
        isProcessing = false;
        sendBtn.disabled = false;
        showLoading(false);
    }
}

// Add message to chat
function addMessage(role, content) {
    // Remove welcome message if exists
    const welcome = document.querySelector('.welcome-message');
    if (welcome) welcome.remove();

    const message = document.createElement('div');
    message.className = `message ${role}`;
    
    const avatar = role === 'user' ? '👤' : '🤖';
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    message.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-text">${formatMessage(content)}</div>
            <div class="message-time">${time}</div>
        </div>
    `;

    chatContainer.appendChild(message);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    messages.push({ role, content, time });
}

// Format message (convert markdown-like syntax)
function formatMessage(text) {
    return text
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
}

// Add terminal line
function addTerminalLine(text, type = '') {
    const line = document.createElement('div');
    line.className = 'terminal-line';
    line.innerHTML = `
        <span class="terminal-prompt">$</span>
        <span class="terminal-text ${type}">${text}</span>
    `;
    terminalContent.appendChild(line);
    terminalContent.scrollTop = terminalContent.scrollHeight;
}

// Clear messages
function clearMessages() {
    chatContainer.innerHTML = `
        <div class="welcome-message">
            <div class="welcome-icon">👋</div>
            <h2>Welcome to AI Website Builder!</h2>
            <p>I can help you create beautiful websites using just your descriptions. Try asking me to:</p>
            <ul>
                <li>Create a modern calculator with dark theme</li>
                <li>Build a responsive portfolio with animations</li>
                <li>Make a todo app with local storage</li>
            </ul>
        </div>
    `;
    terminalContent.innerHTML = `
        <div class="terminal-line">
            <span class="terminal-prompt">$</span>
            <span class="terminal-text">Ready to execute commands...</span>
        </div>
    `;
    messages = [];
}

// Show/hide loading
function showLoading(show) {
    loadingOverlay.classList.toggle('active', show);
}

// Load preview
function loadPreview(projectPath) {
    currentProject = projectPath;
    previewFrame.src = projectPath + '/index.html';
    previewPanel.classList.add('active');
}

// Utility: Delay
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

console.log('🚀 AI Website Builder UI Loaded');
console.log('Connected to backend API');
