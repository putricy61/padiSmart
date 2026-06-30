// =============================================
// API.JS - Django REST API Service
// =============================================

const API = {
    // === BASE URL ===
    // Ganti dengan URL backend Django Anda
    BASE_URL: 'http://localhost:8000/api',
    
    // === ENDPOINTS ===
    ENDPOINTS: {
        // Auth
        LOGIN: '/auth/login/',
        REGISTER: '/auth/register/',
        REFRESH: '/auth/refresh/',
        LOGOUT: '/auth/logout/',
        PROFILE: '/auth/profile/',
        
        // Diagnosis
        DIAGNOSIS: '/diagnosis/',
        SYMPTOMS: '/diagnosis/symptoms/',
        DISEASES: '/diagnosis/diseases/',
        RESULT: '/diagnosis/result/',
        
        // History
        HISTORY: '/history/',
        HISTORY_DETAIL: (id) => `/history/${id}/`,
        
        // Chat
        CHAT: '/chat/',
        
        // Articles
        ARTICLES: '/articles/',
        ARTICLE_DETAIL: (id) => `/articles/${id}/`,
        
        // Statistics
        STATISTICS: '/statistics/',
    },

    // === HELPER FUNCTIONS ===
    getHeaders() {
        const token = localStorage.getItem('access_token');
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
        };
    },

    handleResponse(response) {
        if (response.status === 401) {
            // Token expired - try refresh
            return this.refreshToken().then(() => {
                return response.json();
            });
        }
        return response.json();
    },

    async refreshToken() {
        const refresh = localStorage.getItem('refresh_token');
        if (!refresh) {
            Auth.logout();
            throw new Error('No refresh token');
        }

        try {
            const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.REFRESH}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh }),
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('access_token', data.access);
                return data;
            } else {
                Auth.logout();
                throw new Error('Refresh failed');
            }
        } catch (error) {
            Auth.logout();
            throw error;
        }
    },

    // === AUTH METHODS ===
    async login(email, password) {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.LOGIN}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Login failed');
        }

        const data = await response.json();
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    },

    async register(name, email, password, password2) {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.REGISTER}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, password2 }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Registration failed');
        }

        const data = await response.json();
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    },

    async logout() {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.LOGOUT}`, {
            method: 'POST',
            headers: this.getHeaders(),
        });
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        return response.ok;
    },

    async getProfile() {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.PROFILE}`, {
            headers: this.getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to get profile');
        return response.json();
    },

    // === DIAGNOSIS METHODS ===
    async getSymptoms() {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.SYMPTOMS}`, {
            headers: this.getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to get symptoms');
        return response.json();
    },

    async getDiseases() {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.DISEASES}`, {
            headers: this.getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to get diseases');
        return response.json();
    },

    async diagnose(data) {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.DIAGNOSIS}`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Diagnosis failed');
        }
        return response.json();
    },

    // === HISTORY METHODS ===
    async getHistory() {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.HISTORY}`, {
            headers: this.getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to get history');
        return response.json();
    },

    async getHistoryDetail(id) {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.HISTORY_DETAIL(id)}`, {
            headers: this.getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to get history detail');
        return response.json();
    },

    // === CHAT METHODS ===
    async sendChat(message, history = []) {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.CHAT}`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ 
                message, 
                history,
                // Sertakan hasil diagnosis terakhir untuk konteks
                context: JSON.parse(localStorage.getItem('last_diagnosis') || 'null'),
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Chat failed');
        }
        return response.json();
    },

    // === ARTICLES METHODS ===
    async getArticles() {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.ARTICLES}`, {
            headers: this.getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to get articles');
        return response.json();
    },

    async getArticleDetail(id) {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.ARTICLE_DETAIL(id)}`, {
            headers: this.getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to get article detail');
        return response.json();
    },

    // === STATISTICS METHODS ===
    async getStatistics() {
        const response = await fetch(`${this.BASE_URL}${this.ENDPOINTS.STATISTICS}`, {
            headers: this.getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to get statistics');
        return response.json();
    },
};

// Expose to global
window.API = API;