// =============================================
// ARTICLES.JS - Articles Module with Django API
// =============================================

const Articles = {
    async render(container) {
        container.innerHTML = `
            <h2 class="text-2xl font-bold mb-2 text-gray-800">📖 Artikel & Edukasi</h2>
            <p class="text-gray-500 mb-6">Informasi seputar hama, penyakit, dan perawatan tanaman padi.</p>

            <div id="articlesContainer" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div class="col-span-full text-center py-8 text-gray-400">
                    <i class="fas fa-spinner fa-spin text-2xl"></i>
                    <p class="mt-2">Memuat artikel...</p>
                </div>
            </div>
        `;

        await this.loadArticles();
    },

    async loadArticles() {
        const container = document.getElementById('articlesContainer');
        
        try {
            const articles = await API.getArticles();
            
            if (!articles || articles.length === 0) {
                container.innerHTML = `
                    <div class="col-span-full text-center py-12 text-gray-400">
                        <i class="fas fa-newspaper text-4xl"></i>
                        <p class="mt-4">Belum ada artikel</p>
                    </div>
                `;
                return;
            }

            // Category color mapping
            const categoryColors = {
                'penyakit': 'text-red-600 bg-red-100',
                'hama': 'text-orange-600 bg-orange-100',
                'perawatan': 'text-blue-600 bg-blue-100',
                'pemupukan': 'text-green-600 bg-green-100',
                'default': 'text-gray-600 bg-gray-100',
            };

            container.innerHTML = articles.map(article => {
                const colorClass = categoryColors[article.category?.toLowerCase()] || categoryColors.default;
                
                return `
                    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden card-hover">
                        ${article.image ? `
                            <img src="${article.image}" alt="${article.title}" class="w-full h-48 object-cover" />
                        ` : `
                            <div class="w-full h-48 bg-gradient-to-r from-green-50 to-green-100 flex items-center justify-center">
                                <i class="fas fa-seedling text-green-300 text-4xl"></i>
                            </div>
                        `}
                        <div class="p-4">
                            <span class="text-xs ${colorClass} px-2 py-1 rounded-full">${article.category || 'Edukasi'}</span>
                            <h3 class="font-bold mt-2 text-gray-800">${article.title}</h3>
                            <p class="text-sm text-gray-500 mt-1 line-clamp-2">${article.excerpt || article.content?.slice(0, 100) + '...'}</p>
                            <div class="flex justify-between items-center mt-3">
                                <span class="text-xs text-gray-400">${article.author || 'Admin'}</span>
                                <button onclick="Articles.viewArticle(${article.id})" 
                                        class="text-green-600 text-sm font-semibold hover:underline flex items-center gap-1">
                                    Baca <i class="fas fa-arrow-right text-xs"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

        } catch (error) {
            console.error('Error loading articles:', error);
            container.innerHTML = `
                <div class="col-span-full text-center py-8 text-red-400">
                    <i class="fas fa-exclamation-circle text-2xl"></i>
                    <p class="mt-2">Gagal memuat artikel. Silakan refresh halaman.</p>
                </div>
            `;
        }
    },

    async viewArticle(id) {
        try {
            const article = await API.getArticleDetail(id);
            
            // Show article in modal or new page
            alert(`📖 ${article.title}\n\n${article.content || article.body}\n\nKategori: ${article.category}\nPenulis: ${article.author || 'Admin'}`);
            
        } catch (error) {
            alert('Gagal memuat artikel. Silakan coba lagi.');
        }
    }
};

window.Articles = Articles;