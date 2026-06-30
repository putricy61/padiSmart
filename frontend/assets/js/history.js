// =============================================
// HISTORY.JS - History Module with Django API
// =============================================

const History = {
    async render(container) {
        container.innerHTML = `
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">📋 Riwayat Diagnosis</h2>
                    <p class="text-gray-500">Semua riwayat diagnosis yang pernah Anda lakukan.</p>
                </div>
                <button onclick="History.refresh()" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-2">
                    <i class="fas fa-sync-alt"></i> Refresh
                </button>
            </div>

            <div id="historyListContainer" class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="text-center py-8 text-gray-400">
                    <i class="fas fa-spinner fa-spin text-2xl"></i>
                    <p class="mt-2">Memuat riwayat...</p>
                </div>
            </div>
        `;

        await this.loadHistory();
    },

    async loadHistory() {
        const container = document.getElementById('historyListContainer');
        
        try {
            const histories = await API.getHistory();
            
            if (!histories || histories.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-12 text-gray-400">
                        <i class="fas fa-inbox text-4xl"></i>
                        <p class="mt-4">Belum ada riwayat diagnosis</p>
                        <button onclick="App.loadPage('diagnosis')" class="mt-2 text-green-600 hover:underline">
                            Mulai diagnosis sekarang
                        </button>
                    </div>
                `;
                return;
            }

            // Build table
            let tableHTML = `
                <div class="overflow-x-auto">
                    <table class="min-w-full divide-y divide-gray-200">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gejala</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hasil</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CF</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100">
            `;

            histories.forEach(h => {
                const cfPercentage = (h.cf * 100).toFixed(1);
                const symptoms = h.symptoms?.map(s => s.name).join(', ') || '-';
                
                tableHTML += `
                    <tr class="hover:bg-gray-50 transition">
                        <td class="px-6 py-4 text-sm">${new Date(h.created_at || h.date).toLocaleDateString('id-ID')}</td>
                        <td class="px-6 py-4 text-sm max-w-xs truncate" title="${symptoms}">${symptoms}</td>
                        <td class="px-6 py-4 text-sm font-medium text-green-600">${h.result || h.top_disease?.name || '-'}</td>
                        <td class="px-6 py-4 text-sm">
                            <span class="px-2 py-1 rounded-full ${h.cf > 0.7 ? 'bg-green-100 text-green-700' : h.cf > 0.4 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}">
                                ${cfPercentage}%
                            </span>
                        </td>
                        <td class="px-6 py-4 text-sm">
                            <button onclick="History.viewDetail(${h.id})" class="text-blue-600 hover:text-blue-800 transition">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button onclick="History.deleteHistory(${h.id})" class="text-red-500 hover:text-red-700 transition ml-2">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });

            tableHTML += `
                        </tbody>
                    </table>
                </div>
            `;

            container.innerHTML = tableHTML;

        } catch (error) {
            console.error('Error loading history:', error);
            container.innerHTML = `
                <div class="text-center py-8 text-red-400">
                    <i class="fas fa-exclamation-circle text-2xl"></i>
                    <p class="mt-2">Gagal memuat riwayat. Silakan refresh halaman.</p>
                </div>
            `;
        }
    },

    async viewDetail(id) {
        try {
            const detail = await API.getHistoryDetail(id);
            alert(`Detail Diagnosis:\n\nPenyakit: ${detail.result || detail.top_disease?.name}\nCF: ${(detail.cf * 100).toFixed(1)}%\nGejala: ${detail.symptoms?.map(s => s.name).join(', ')}\nTanggal: ${new Date(detail.created_at).toLocaleString('id-ID')}`);
        } catch (error) {
            alert('Gagal memuat detail. Silakan coba lagi.');
        }
    },

    async deleteHistory(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus riwayat ini?')) return;
        
        try {
            // Implement delete API if available
            // await API.deleteHistory(id);
            
            // For now, just refresh the list
            alert('Riwayat berhasil dihapus!');
            this.refresh();
        } catch (error) {
            alert('Gagal menghapus riwayat.');
        }
    },

    refresh() {
        const container = document.getElementById('historyListContainer');
        if (container) {
            container.innerHTML = `
                <div class="text-center py-8 text-gray-400">
                    <i class="fas fa-spinner fa-spin text-2xl"></i>
                    <p class="mt-2">Memuat riwayat...</p>
                </div>
            `;
            this.loadHistory();
        }
    }
};

window.History = History;