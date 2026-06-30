// =============================================
// AUTH.JS - Authentication Module with Django API
// =============================================

const Auth = {
    isRegisterMode: false,

    init() {
        this.setupModal();
        this.setupForm();
        this.setupToggle();
        this.checkAuthStatus();
    },

    setupModal() {
        const modal = document.getElementById('authModal');
        const closeBtn = document.getElementById('closeAuthBtn');
        
        closeBtn.addEventListener('click', () => this.closeModal());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal();
        });
    },

    setupForm() {
        document.getElementById('authForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    },

    setupToggle() {
        document.getElementById('authToggleBtn').addEventListener('click', () => {
            this.toggleMode();
        });
    },

    checkAuthStatus() {
        const token = localStorage.getItem('access_token');
        if (token) {
            // Validate token
            API.getProfile()
                .then(user => {
                    App.setUser(user);
                    App.loadPage('dashboard');
                })
                .catch(() => {
                    // Token invalid
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    localStorage.removeItem('user');
                });
        }
    },

    openModal() {
        document.getElementById('authModal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    },

    closeModal() {
        document.getElementById('authModal').classList.add('hidden');
        document.body.style.overflow = 'auto';
        this.resetForm();
    },

    toggleMode() {
        this.isRegisterMode = !this.isRegisterMode;
        const title = document.getElementById('authTitle');
        const toggleText = document.getElementById('authToggleText');
        const toggleBtn = document.getElementById('authToggleBtn');
        const nameField = document.getElementById('nameField');
        const submitBtn = document.querySelector('#authForm button[type="submit"]');

        title.textContent = this.isRegisterMode ? 'Daftar' : 'Login';
        toggleText.textContent = this.isRegisterMode ? 'Sudah punya akun?' : 'Belum punya akun?';
        toggleBtn.textContent = this.isRegisterMode ? 'Login' : 'Daftar';
        nameField.classList.toggle('hidden', !this.isRegisterMode);
        submitBtn.textContent = this.isRegisterMode ? 'Daftar' : 'Login';
    },

    resetForm() {
        document.getElementById('authForm').reset();
        document.getElementById('nameField').classList.add('hidden');
        this.isRegisterMode = false;
        document.getElementById('authTitle').textContent = 'Login';
        document.getElementById('authToggleText').textContent = 'Belum punya akun?';
        document.getElementById('authToggleBtn').textContent = 'Daftar';
        document.querySelector('#authForm button[type="submit"]').textContent = 'Login';
    },

    async handleSubmit() {
        const email = document.getElementById('authEmail').value;
        const password = document.getElementById('authPassword').value;
        const name = document.getElementById('authName').value;

        if (!email || !password) {
            alert('Email dan password wajib diisi!');
            return;
        }

        if (this.isRegisterMode && !name) {
            alert('Nama wajib diisi!');
            return;
        }

        // Show loading state
        const submitBtn = document.querySelector('#authForm button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Memproses...';

        try {
            let data;
            if (this.isRegisterMode) {
                data = await API.register(name, email, password, password);
            } else {
                data = await API.login(email, password);
            }

            App.setUser(data.user);
            this.closeModal();
            alert(this.isRegisterMode ? 'Registrasi berhasil! Selamat datang!' : 'Login berhasil!');
            App.loadPage('dashboard');

        } catch (error) {
            alert(error.message || 'Terjadi kesalahan. Silakan coba lagi.');
            console.error(error);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    },

    async logout() {
        if (confirm('Apakah Anda yakin ingin logout?')) {
            try {
                await API.logout();
            } catch (error) {
                console.error('Logout error:', error);
            }
            App.clearUser();
            alert('Anda telah logout.');
            this.openModal();
        }
    }
};

// Initialize Auth
document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
});

window.Auth = Auth;