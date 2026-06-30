// =============================================
// APP.JS - Main Application Controller
// =============================================

const App = {
    currentPage: 'dashboard',
    isLoggedIn: false,
    user: null,

    init() {
        console.log('🌾 PadiSmart App Initialized');
        console.log('📡 Backend API:', API.BASE_URL);
        
        this.setupNavigation();
        this.setupMobileMenu();
        this.setupLogout();
        this.checkAuth();
    },

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                this.loadPage(page);
            });
        });
    },

    setupMobileMenu() {
        const btn = document.getElementById('mobileMenuBtn');
        const menu = document.getElementById('mobileMenu');
        btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });
    },

    setupLogout() {
        document.getElementById('logoutBtn').addEventListener('click', () => {
            Auth.logout();
        });
    },

    async loadPage(page) {
        if (!this.isLoggedIn && page !== 'dashboard') {
            Auth.openModal();
            return;
        }

        this.currentPage = page;
        
        // Update active nav
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active-nav');
            if (link.dataset.page === page) {
                link.classList.add('active-nav');
            }
        });

        // Load page content
        const container = document.getElementById('pageContainer');
        
        // Show loading
        container.innerHTML = `
            <div class="flex justify-center items-center h-64">
                <div class="text-center text-gray-400">
                    <i class="fas fa-spinner fa-spin text-3xl"></i>
                    <p class="mt-2">Memuat...</p>
                </div>
            </div>
        `;

        try {
            switch(page) {
                case 'dashboard':
                    await Dashboard.render(container);
                    break;
                case 'diagnosis':
                    await Diagnosis.render(container);
                    break;
                case 'articles':
                    await Articles.render(container);
                    break;
                case 'history':
                    await History.render(container);
                    break;
                default:
                    await Dashboard.render(container);
            }
        } catch (error) {
            console.error('Error loading page:', error);
            container.innerHTML = `
                <div class="text-center py-12 text-red-400">
                    <i class="fas fa-exclamation-triangle text-3xl"></i>
                    <p class="mt-2">Gagal memuat halaman. Silakan refresh.</p>
                </div>
            `;
        }

        // Close mobile menu
        document.getElementById('mobileMenu').classList.add('hidden');
    },

    checkAuth() {
        const token = localStorage.getItem('access_token');
        const user = localStorage.getItem('user');
        
        if (token && user) {
            this.isLoggedIn = true;
            this.user = JSON.parse(user);
            document.getElementById('userNameDisplay').textContent = this.user.name || 'Petani';
            
            // Validate token with backend
            API.getProfile()
                .then(userData => {
                    this.user = userData;
                    document.getElementById('userNameDisplay').textContent = userData.name || 'Petani';
                })
                .catch(() => {
                    // Token invalid
                    this.clearUser();
                });
        }
    },

    setUser(user) {
        this.isLoggedIn = true;
        this.user = user;
        localStorage.setItem('user', JSON.stringify(user));
        document.getElementById('userNameDisplay').textContent = user.name || 'Petani';
    },

    clearUser() {
        this.isLoggedIn = false;
        this.user = null;
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        document.getElementById('userNameDisplay').textContent = 'Petani';
        this.loadPage('dashboard');
    }
};

// Initialize when DOM ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Expose to global
window.App = App;