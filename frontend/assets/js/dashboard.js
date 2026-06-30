// =============================================
// DASHBOARD.JS - Dashboard Module with Django API
// =============================================

const Dashboard = {
    async render(container) {
        container.innerHTML = `
            <!-- Hero / Welcome -->
            <div class="gradient-bg rounded-2xl p-6 md:p-10 text-white mb-8">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 class="text-2xl md:text-3xl font-bold">Selamat Datang di PadiSmart 🌾</h1>
                        <p class="text-green-100 mt-1 max-w-xl">Sistem Pakar Diagnosis Hama & Penyakit Tanaman Padi dengan Metode Certainty Factor</p>
                    </div>
                    <div class="flex gap-3">
                        <button onclick="App.loadPage('diagnosis')" class="bg-white text-green-700 px-5 py-2 rounded-lg font-semibold hover:bg-green-50 transition flex items-center gap-2">
                            <i class="fas fa-stethoscope"></i> Mulai Diagnosis
                        </button>
                    </div>
                </div>
            </div>

            <!-- Stat Cards -->
            <div id="statsContainer" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                ${this.renderSkeletonStats()}
            </div>

            <!-- Recent Diagnoses -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 class="text-lg font-bold mb-4 flex items-center gap-2">
                    <i class="fas fa-notes-medical text-green-600"></i> Diagnosa Terbaru
                    <span class="ml-auto text-sm font-normal text-gray-400" id="recentCount"></span>
                </h2>
                <div id="recentDiagnoses" class="space-y-3">
                    <div class="text-center py-4 text-gray-400 text-sm">
                        <i class="fas fa-spinner fa-spin"></i> Memuat...
                    </div>
                </div>
            </div>
        `;

        await this.loadStats();
        await this.loadRecentDiagnoses();
    },

    renderSkeletonStats() {
        return `
            <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <div class="flex items-center gap-3">
                    <div class="bg-gray-200 p-3 rounded-lg w-12 h-12 animate-pulse"></div>
                    <div>
                        <div class="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
                        <div class="h-8 bg-gray-200 rounded w-12 mt-1 animate-pulse"></div>
                    </div>
                </div>
            </div>
        `.repeat(4);
    },

    async loadStats() {
        const container = document.getElementById('statsContainer');
        
        try {
            const stats = await API.getStatistics();
            
            container.innerHTML = `
                <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 card-hover">
                    <div class="flex items-center gap-3">
                        <div class="bg-green-100 p-3 rounded-lg"><i class="fas fa-bug text-green-600 text-xl"></i></div>
                        <div><p class="text-sm text-gray-500">Total Penyakit</p><p class="text-2xl font-bold">${stats.total_diseases || 13}</p></div>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 card-hover">
                    <div class="flex items-center gap-3">
                        <div class="bg-blue-100 p-3 rounded-lg"><i class="fas fa-list-ul text-blue-600 text-xl"></i></div>
                        <div><p class="text-sm text-gray-500">Total Gejala</p><p class="text-2xl font-bold">${stats.total_symptoms || 25}</p></div>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 card-hover">
                    <div class="flex items-center gap-3">
                        <div class="bg-purple-100 p-3 rounded-lg"><i class="fas fa-robot text-purple-600 text-xl"></i></div>
                        <div><p class="text-sm text-gray-500">Chatbot AI</p><p class="text-2xl font-bold text-sm">${stats.chat_model || 'Gemini 2.5'}</p></div>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 card-hover">
                    <div class="flex items-center gap-3">
                        <div class="bg-orange-100 p-3 rounded-lg"><i class="fas fa-clock text-orange-600 text-xl"></i></div>
                        <div><p class="text-sm text-gray-500">Riwayat</p><p class="text-2xl font-bold">${stats.total_diagnoses || 0}</p></div>
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Error loading stats:', error);
            // Use fallback data
            container.innerHTML = `
                <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 card-hover">
                    <div class="flex items-center gap-3">
                        <div class="bg-green-100 p-3 rounded-lg"><i class="fas fa-bug text-green-600 text-xl"></i></div>
                        <div><p class="text-sm text-gray-500">Total Penyakit</p><p class="text-2xl font-bold">13</p></div>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 card-hover">
                    <div class="flex items-center gap-3">
                        <div class="bg-blue-100 p-3 rounded-lg"><i class="fas fa-list-ul text-blue-600 text-xl"></i></div>
                        <div><p class="text-sm text-gray-500">Total Gejala</p><p class="text-2xl font-bold">25</p></div>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 card-hover">
                    <div class="flex items-center gap-3">
                        <div class="bg-purple-100 p-3 rounded-lg"><i class="fas fa-robot text-purple-600 text-xl"></i></div>
                        <div><p class="text-sm text-gray-500">Chatbot AI</p><p class="text-2xl font-bold text-sm">Gemini 2.5</p></div>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 card-hover">
                    <div class="flex items-center gap-3">
                        <div class="bg-orange-100 p-3 rounded-lg"><i class="fas fa-clock text-orange-600 text-xl"></i></div>
                        <div><p class="text-sm text-gray-500">Riwayat</p><p class="text-2xl font-bold">${localStorage.getItem('diagnosis_history') ? JSON.parse(localStorage.getItem('diagnosis_history')).length : 0}</p></div>
                    </div>
                </div>
            `;
        }
    },

    async loadRecentDiagnoses() {
        const container = document.getElementById('recentDiagnoses');
        const countEl = document.getElementById('recentCount');

        try {
            const histories = await API.getHistory();
            const recent = histories.slice(0, 5);

            if (recent.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-6 text-gray-400">
                        <i class="fas fa-inbox text-2xl"></i>
                        <p class="mt-2">Belum ada diagnosis</p>
                    </div>
                `;
                return;
            }

            countEl.textContent = `${recent.length} terbaru`;

            container.innerHTML = recent.map(h => `
                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div>
                        <span class="font-medium">${h.result || h.top_disease?.name || 'Tidak terdeteksi'}</span>
                        <span class="text-sm text-gray-500">- CF: ${(h.cf * 100).toFixed(1)}%</span>
                        <p class="text-xs text-gray-400 mt-0.5">${h.symptoms?.map(s => s.name).slice(0, 3).join(', ')}${h.symptoms?.length > 3 ? '...' : ''}</p>
                    </div>
                    <span class="text-xs text-gray-400">${new Date(h.created_at || h.date).toLocaleDateString('id-ID')}</span>
                </div>
            `).join('');

        } catch (error) {
            console.error('Error loading recent diagnoses:', error);
            // Use local storage fallback
            const localHistories = JSON.parse(localStorage.getItem('diagnosis_history') || '[]');
            const recent = localHistories.slice(0, 5);

            if (recent.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-6 text-gray-400">
                        <i class="fas fa-inbox text-2xl"></i>
                        <p class="mt-2">Belum ada diagnosis</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = recent.map(h => `
                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                        <span class="font-medium">${h.result}</span>
                        <span class="text-sm text-gray-500">- CF: ${(h.cf * 100).toFixed(1)}%</span>
                    </div>
                    <span class="text-xs text-gray-400">${h.date}</span>
                </div>
            `).join('');
        }
    }
};

window.Dashboard = Dashboard;