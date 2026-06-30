// =============================================
// DIAGNOSIS.JS - Diagnosis Module with Django API
// =============================================

const Diagnosis = {
    symptoms: [],
    selectedSymptoms: [],
    isLoading: false,

    async render(container) {
        container.innerHTML = `
            <h2 class="text-2xl font-bold mb-2 text-gray-800">🧠 Diagnosis Hama & Penyakit</h2>
            <p class="text-gray-500 mb-6">Pilih gejala yang dirasakan pada tanaman padi Anda, lalu submit untuk melihat hasil diagnosa.</p>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Left: Symptom List -->
                <div class="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 class="font-semibold text-lg mb-4 flex items-center gap-2">
                        <i class="fas fa-check-circle text-green-600"></i> Pilih Gejala
                        <span class="ml-auto text-sm text-gray-400" id="symptomCount">0 dipilih</span>
                    </h3>
                    <div id="symptomListContainer" class="max-h-96 overflow-y-auto pr-2">
                        <div class="text-center py-8 text-gray-400">
                            <i class="fas fa-spinner fa-spin text-2xl"></i>
                            <p class="mt-2">Memuat gejala...</p>
                        </div>
                    </div>

                    <!-- CF User Slider -->
                    <div class="mt-6 p-4 bg-gray-50 rounded-lg">
                        <label class="font-medium text-sm">Tingkat Keyakinan (CF User): <span id="cfValueDisplay" class="text-green-600 font-bold">0.8</span></label>
                        <input type="range" id="cfSlider" min="0" max="1" step="0.1" value="0.8" class="w-full accent-green-600 mt-1" />
                    </div>

                    <button id="submitDiagnosisBtn" class="mt-4 w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2">
                        <i class="fas fa-stethoscope"></i> Submit Diagnosis
                    </button>
                </div>

                <!-- Right: Result Area + Chatbot -->
                <div class="space-y-6">
                    <!-- Result Card -->
                    <div id="resultCard" class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hidden result-card">
                        <h3 class="font-semibold text-lg flex items-center gap-2"><i class="fas fa-file-medical text-green-600"></i> Hasil Diagnosis</h3>
                        <div id="resultContent" class="mt-2 text-sm"></div>
                    </div>

                    <!-- Chatbot -->
                    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <h3 class="font-semibold text-lg flex items-center gap-2"><i class="fas fa-robot text-purple-600"></i> Konsultasi AI</h3>
                        <div id="chatMessages" class="h-48 overflow-y-auto bg-gray-50 rounded-lg p-3 space-y-2 text-sm mb-3">
                            <div class="text-center text-gray-400 text-xs">Mulai konsultasi dengan chatbot</div>
                        </div>
                        <div class="flex gap-2">
                            <input type="text" id="chatInput" placeholder="Tanyakan tentang hasil..." class="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
                            <button id="sendChatBtn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"><i class="fas fa-paper-plane"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.selectedSymptoms = [];
        await this.loadSymptoms();
        this.setupEvents();
        Chat.init();
    },

    async loadSymptoms() {
        const container = document.getElementById('symptomListContainer');
        
        try {
            const data = await API.getSymptoms();
            this.symptoms = data;
            
            if (this.symptoms.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-8 text-gray-400">
                        <i class="fas fa-info-circle text-2xl"></i>
                        <p class="mt-2">Belum ada data gejala</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = this.symptoms.map(s => `
                <label class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition border-b border-gray-50">
                    <input type="checkbox" value="${s.id}" class="symptom-checkbox symptom-check" />
                    <span class="text-sm">${s.name}</span>
                    ${s.code ? `<span class="text-xs text-gray-400 ml-auto">${s.code}</span>` : ''}
                </label>
            `).join('');

            document.querySelectorAll('.symptom-check').forEach(cb => {
                cb.addEventListener('change', (e) => {
                    const id = parseInt(e.target.value);
                    if (e.target.checked) {
                        if (!this.selectedSymptoms.includes(id)) this.selectedSymptoms.push(id);
                    } else {
                        this.selectedSymptoms = this.selectedSymptoms.filter(s => s !== id);
                    }
                    document.getElementById('symptomCount').textContent = `${this.selectedSymptoms.length} dipilih`;
                });
            });

        } catch (error) {
            console.error('Error loading symptoms:', error);
            container.innerHTML = `
                <div class="text-center py-8 text-red-400">
                    <i class="fas fa-exclamation-circle text-2xl"></i>
                    <p class="mt-2">Gagal memuat gejala. Silakan refresh halaman.</p>
                </div>
            `;
        }
    },

    setupEvents() {
        const slider = document.getElementById('cfSlider');
        const cfDisplay = document.getElementById('cfValueDisplay');
        const submitBtn = document.getElementById('submitDiagnosisBtn');

        slider.addEventListener('input', () => {
            cfDisplay.textContent = parseFloat(slider.value).toFixed(1);
        });

        submitBtn.addEventListener('click', () => {
            this.submitDiagnosis();
        });
    },

    async submitDiagnosis() {
        if (this.selectedSymptoms.length === 0) {
            alert('Pilih minimal satu gejala!');
            return;
        }

        if (this.isLoading) return;

        const cfUser = parseFloat(document.getElementById('cfSlider').value);
        const submitBtn = document.getElementById('submitDiagnosisBtn');

        this.isLoading = true;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';

        try {
            const data = {
                symptom_ids: this.selectedSymptoms,
                cf_user: cfUser,
            };

            const result = await API.diagnose(data);
            
            // Save to history
            this.saveHistory(result);

            // Show result
            this.showResult(result);

            // Add bot message
            if (result.top_disease) {
                Chat.addBotMessage(
                    `Berdasarkan hasil diagnosis dengan metode Certainty Factor, Anda terdeteksi **${result.top_disease.name}** dengan tingkat keyakinan ${(result.top_disease.cf * 100).toFixed(1)}%. ${result.top_disease.description || ''}`
                );
            }

        } catch (error) {
            alert(error.message || 'Terjadi kesalahan. Silakan coba lagi.');
            console.error('Diagnosis error:', error);
        } finally {
            this.isLoading = false;
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-stethoscope"></i> Submit Diagnosis';
        }
    },

    showResult(result) {
        const card = document.getElementById('resultCard');
        const content = document.getElementById('resultContent');

        card.classList.remove('hidden');

        if (!result.top_disease) {
            content.innerHTML = `
                <p class="text-yellow-600">Tidak ada penyakit yang terdeteksi berdasarkan gejala yang dipilih.</p>
                <p class="text-sm text-gray-500 mt-2">Silakan konsultasikan dengan chatbot untuk informasi lebih lanjut.</p>
            `;
            return;
        }

        const top = result.top_disease;
        const cfPercentage = (top.cf * 100).toFixed(1);

        content.innerHTML = `
            <div class="mb-3">
                <p class="font-bold text-lg text-green-700">${top.name}</p>
                <div class="mt-2 bg-gray-200 rounded-full h-2.5">
                    <div class="bg-green-600 h-2.5 rounded-full" style="width: ${cfPercentage}%"></div>
                </div>
                <p class="text-sm text-gray-600 mt-1">Tingkat Keyakinan: <span class="font-semibold">${cfPercentage}%</span></p>
            </div>
            
            ${top.description ? `<p class="text-sm text-gray-600">${top.description}</p>` : ''}
            
            ${top.solution ? `
                <div class="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p class="text-sm font-semibold text-blue-700">💡 Solusi:</p>
                    <p class="text-sm text-gray-600">${top.solution}</p>
                </div>
            ` : ''}
            
            ${result.all_diseases && result.all_diseases.length > 1 ? `
                <div class="mt-3">
                    <p class="text-xs font-semibold text-gray-500">Kemungkinan Lain:</p>
                    <div class="space-y-1 mt-1">
                        ${result.all_diseases.slice(1, 4).map(d => `
                            <div class="flex justify-between text-xs">
                                <span class="text-gray-600">${d.name}</span>
                                <span class="text-gray-400">${(d.cf * 100).toFixed(1)}%</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
            
            <div class="mt-3 flex flex-wrap gap-2">
                ${result.used_symptoms ? result.used_symptoms.map(s => `
                    <span class="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">${s.name}</span>
                `).join('') : ''}
            </div>

            <button onclick="Chat.addBotMessage('Berdasarkan hasil diagnosis, Anda terdeteksi ${top.name} dengan CF ${cfPercentage}%. ${top.description || ''}')" 
                    class="mt-3 text-sm text-purple-600 hover:underline flex items-center gap-1">
                <i class="fas fa-robot"></i> Tanyakan ke AI
            </button>
        `;

        // Save last diagnosis for chat context
        localStorage.setItem('last_diagnosis', JSON.stringify(result));
    },

    saveHistory(result) {
        const histories = JSON.parse(localStorage.getItem('diagnosis_history') || '[]');
        histories.unshift({
            id: result.id || Date.now(),
            date: new Date().toISOString(),
            symptoms: result.used_symptoms || [],
            result: result.top_disease?.name || 'Tidak terdeteksi',
            cf: result.top_disease?.cf || 0,
            details: result,
        });
        if (histories.length > 50) histories.pop();
        localStorage.setItem('diagnosis_history', JSON.stringify(histories));
    }
};

window.Diagnosis = Diagnosis;