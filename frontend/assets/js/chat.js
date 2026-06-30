// =============================================
// CHAT.JS - Chatbot Module with Django + Langflow + Gemini
// =============================================

const Chat = {
    messages: [],
    isProcessing: false,

    init() {
        const input = document.getElementById('chatInput');
        const sendBtn = document.getElementById('sendChatBtn');

        if (input && sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendMessage();
            });
        }

        // Load chat history
        this.loadHistory();
    },

    sendMessage() {
        const input = document.getElementById('chatInput');
        const msg = input.value.trim();
        if (!msg || this.isProcessing) return;

        this.addUserMessage(msg);
        input.value = '';
        this.getAIResponse(msg);
    },

    addUserMessage(text) {
        const container = document.getElementById('chatMessages');
        this.removePlaceholder();
        
        const div = document.createElement('div');
        div.className = 'chat-bubble bg-green-100 p-2 rounded-lg text-sm text-gray-800 self-end text-right max-w-[85%] ml-auto';
        div.innerHTML = `<i class="fas fa-user text-green-600 mr-1"></i> ${text}`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
        
        this.messages.push({ role: 'user', content: text });
        this.saveMessages();
    },

    addBotMessage(text) {
        const container = document.getElementById('chatMessages');
        this.removePlaceholder();

        const div = document.createElement('div');
        div.className = 'chat-bubble bg-purple-100 p-2 rounded-lg text-sm text-gray-800 max-w-[85%]';
        div.innerHTML = `<i class="fas fa-robot text-purple-600 mr-1"></i> ${text}`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
        
        this.messages.push({ role: 'assistant', content: text });
        this.saveMessages();
    },

    removePlaceholder() {
        const container = document.getElementById('chatMessages');
        const placeholder = container.querySelector('.text-center');
        if (placeholder) placeholder.remove();
    },

    async getAIResponse(userMessage) {
        if (this.isProcessing) return;
        
        this.isProcessing = true;
        
        try {
            // Show typing indicator
            this.addBotMessage('⏳ Sedang memproses...');

            // Get context from last diagnosis
            const lastDiagnosis = JSON.parse(localStorage.getItem('last_diagnosis') || 'null');

            const response = await API.sendChat(userMessage, this.messages, lastDiagnosis);

            // Remove loading message
            const container = document.getElementById('chatMessages');
            const lastMsg = container.lastElementChild;
            if (lastMsg && lastMsg.textContent.includes('Sedang memproses')) {
                lastMsg.remove();
                this.messages.pop(); // Remove loading message from history
            }

            // Add bot response
            this.addBotMessage(response.message || response.reply);

            // Save to backend history
            if (response.id) {
                this.saveChatToBackend(userMessage, response);
            }

        } catch (error) {
            console.error('Chat error:', error);
            
            // Remove loading message
            const container = document.getElementById('chatMessages');
            const lastMsg = container.lastElementChild;
            if (lastMsg && lastMsg.textContent.includes('Sedang memproses')) {
                lastMsg.remove();
                this.messages.pop();
            }
            
            this.addBotMessage('Maaf, terjadi kesalahan. Silakan coba lagi nanti.');
        } finally {
            this.isProcessing = false;
        }
    },

    saveMessages() {
        // Save only last 20 messages for context
        const recentMessages = this.messages.slice(-20);
        localStorage.setItem('chat_messages', JSON.stringify(recentMessages));
    },

    loadHistory() {
        try {
            const saved = localStorage.getItem('chat_messages');
            if (saved) {
                const messages = JSON.parse(saved);
                messages.forEach(msg => {
                    if (msg.role === 'user') {
                        this.addUserMessage(msg.content);
                    } else {
                        this.addBotMessage(msg.content);
                    }
                });
            }
        } catch (error) {
            console.error('Error loading chat history:', error);
        }
    },

    async saveChatToBackend(userMsg, response) {
        try {
            // Save to Django backend
            // POST /api/chat/history/
            const chatData = {
                user_message: userMsg,
                bot_response: response.message || response.reply,
                diagnosis_id: response.diagnosis_id || null,
            };
            
            // Optional: send to backend
            // await API.saveChatHistory(chatData);
            
        } catch (error) {
            console.error('Error saving chat:', error);
        }
    },

    clearHistory() {
        if (confirm('Hapus semua riwayat chat?')) {
            const container = document.getElementById('chatMessages');
            container.innerHTML = `<div class="text-center text-gray-400 text-xs">Mulai konsultasi dengan chatbot</div>`;
            this.messages = [];
            localStorage.removeItem('chat_messages');
        }
    }
};

window.Chat = Chat;