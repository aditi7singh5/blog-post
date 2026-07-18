// Premium Spring Boot Backend-connected Blog Application Logic

// --- PRESET COVER IMAGES ---
const COVER_PRESETS = [
    { name: 'Tech / Code', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80' },
    { name: 'Minimal Workspace', url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80' },
    { name: 'Nature / Peak', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80' },
    { name: 'Abstract Gradient', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80' },
    { name: 'Urban Night', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80' }
];

// --- APP STATE ---
let state = {
    posts: [],
    currentView: 'feed', // 'feed' | 'reader' | 'editor'
    currentPostId: null,
    selectedCategory: 'All',
    searchQuery: '',
    theme: 'dark'
};

// --- DOM ELEMENTS ---
const elements = {
    body: document.body,
    themeToggle: document.getElementById('theme-toggle'),
    searchBar: document.getElementById('search-input'),
    searchClearBtn: document.getElementById('search-clear-btn'),
    newPostBtn: document.getElementById('new-post-btn'),
    navLogo: document.getElementById('nav-logo'),
    
    // View containers
    feedView: document.getElementById('feed-view'),
    readerView: document.getElementById('reader-view'),
    editorView: document.getElementById('editor-view'),
    
    // Feed Elements
    categoryList: document.getElementById('category-list'),
    postsGrid: document.getElementById('posts-grid'),
    emptyState: document.getElementById('empty-state'),
    emptyCreateBtn: document.getElementById('empty-create-btn'),
    
    // Reader Elements
    readerBackBtn: document.getElementById('reader-back-btn'),
    readerEditBtn: document.getElementById('reader-edit-btn'),
    readerDeleteBtn: document.getElementById('reader-delete-btn'),
    fullArticleContent: document.getElementById('full-article-content'),
    
    // Editor Elements
    editorCancelBtn: document.getElementById('editor-cancel-btn'),
    savePostBtn: document.getElementById('save-post-btn'),
    editorViewTitle: document.getElementById('editor-view-title'),
    editorSubmitText: document.getElementById('editor-submit-text'),
    postForm: document.getElementById('post-form'),
    editPostId: document.getElementById('edit-post-id'),
    postTitle: document.getElementById('post-title'),
    postExcerpt: document.getElementById('post-excerpt'),
    postCategory: document.getElementById('post-category'),
    postReadTime: document.getElementById('post-readtime'),
    postCover: document.getElementById('post-cover'),
    coverPresets: document.getElementById('cover-presets'),
    postContent: document.getElementById('post-content'),
    
    // Preview Elements
    previewCoverContainer: document.getElementById('preview-cover-container'),
    previewCoverImg: document.getElementById('preview-cover-img'),
    previewCoverPlaceholder: document.getElementById('preview-cover-placeholder'),
    previewTagBadge: document.getElementById('preview-tag-badge'),
    previewReadTimeBadge: document.getElementById('preview-read-time-badge'),
    previewTitleEl: document.getElementById('preview-title-el'),
    previewBodyEl: document.getElementById('preview-body-el'),
    
    // Modal Elements
    deleteModal: document.getElementById('delete-modal'),
    deletePostTitle: document.getElementById('delete-post-title'),
    cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
    confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    
    // Toast Container
    toastContainer: document.getElementById('toast-container')
};

// --- INITIALIZATION ---
function init() {
    loadTheme();
    loadPosts();
    renderCategories();
    setupEventListeners();
    setupEditorPreview();
    renderCoverPresets();
    
    // Trigger layout icon generation
    lucide.createIcons();
}

// --- API COMMUNICATIONS ---
function loadPosts() {
    fetch('/api/posts')
        .then(res => {
            if (!res.ok) throw new Error('Failed to fetch articles');
            return res.json();
        })
        .then(data => {
            state.posts = data;
            renderFeed();
        })
        .catch(err => {
            console.error('Error fetching posts:', err);
            showToast('Unable to load stories. Check backend connection.', 'danger');
        });
}

// --- VIEW ROUTING ---
function switchView(view) {
    state.currentView = view;
    
    // Toggle active classes on sections
    elements.feedView.classList.toggle('active', view === 'feed');
    elements.readerView.classList.toggle('active', view === 'reader');
    elements.editorView.classList.toggle('active', view === 'editor');
    
    // Dynamic page titles
    if (view === 'feed') {
        document.title = 'Aether | Premium Blog';
        state.currentPostId = null;
        loadPosts(); // Refresh on back to feed
    } else if (view === 'reader') {
        const post = state.posts.find(p => p.id == state.currentPostId);
        if (post) {
            document.title = `${post.title} | Aether`;
        }
    } else if (view === 'editor') {
        document.title = state.currentPostId ? 'Edit Story | Aether' : 'Write New Story | Aether';
    }
    
    // Reset view scrolling
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Refresh icons inside new views
    lucide.createIcons();
}

// --- THEME MANAGEMENT ---
function loadTheme() {
    const savedTheme = localStorage.getItem('aether_theme') || 'dark';
    state.theme = savedTheme;
    
    if (savedTheme === 'light') {
        elements.body.classList.remove('dark-theme');
        elements.body.classList.add('light-theme');
    } else {
        elements.body.classList.remove('light-theme');
        elements.body.classList.add('dark-theme');
    }
}

function toggleTheme() {
    if (state.theme === 'dark') {
        state.theme = 'light';
        elements.body.classList.remove('dark-theme');
        elements.body.classList.add('light-theme');
    } else {
        state.theme = 'dark';
        elements.body.classList.remove('light-theme');
        elements.body.classList.add('dark-theme');
    }
    localStorage.setItem('aether_theme', state.theme);
}

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 'alert-circle';
    toast.innerHTML = `
        <i data-lucide="${icon}" class="toast-icon"></i>
        <span class="toast-message">${message}</span>
    `;
    
    elements.toastContainer.appendChild(toast);
    lucide.createIcons();
    
    // Auto remove toast
    setTimeout(() => {
        toast.style.animation = 'toastIn 0.3s reverse forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
}

// --- CATEGORY RENDERING ---
function renderCategories() {
    const categories = ['All', 'Technology', 'Design', 'Lifestyle', 'Business', 'Education'];
    elements.categoryList.innerHTML = '';
    
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `category-pill ${state.selectedCategory === cat ? 'active' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => {
            state.selectedCategory = cat;
            renderCategories();
            renderFeed();
        });
        elements.categoryList.appendChild(btn);
    });
}

// --- FEED RENDERING ---
function renderFeed() {
    elements.postsGrid.innerHTML = '';
    
    // Filter posts
    let filteredPosts = state.posts.filter(post => {
        const matchesCategory = state.selectedCategory === 'All' || post.category === state.selectedCategory;
        const searchLower = state.searchQuery.toLowerCase();
        const matchesSearch = post.title.toLowerCase().includes(searchLower) || 
                              post.excerpt.toLowerCase().includes(searchLower) || 
                              post.category.toLowerCase().includes(searchLower);
        return matchesCategory && matchesSearch;
    });

    // Handle Empty State
    if (filteredPosts.length === 0) {
        elements.postsGrid.classList.add('hidden');
        elements.emptyState.classList.remove('hidden');
        return;
    }
    
    elements.postsGrid.classList.remove('hidden');
    elements.emptyState.classList.add('hidden');
    
    // Sort posts
    filteredPosts.forEach(post => {
        const card = document.createElement('article');
        card.className = 'blog-card';
        card.dataset.id = post.id;
        
        card.innerHTML = `
            <div class="blog-card-image-wrap">
                <img src="${post.coverUrl || COVER_PRESETS[0].url}" alt="${post.title}" class="blog-card-img" loading="lazy">
            </div>
            <div class="blog-card-content">
                <div class="blog-card-meta">
                    <span class="blog-card-tag">${post.category}</span>
                    <span class="blog-card-time">
                        <i data-lucide="clock" class="meta-icon"></i>
                        <span>${post.readTime} min read</span>
                    </span>
                </div>
                <h2 class="blog-card-title">${escapeHTML(post.title)}</h2>
                <p class="blog-card-excerpt">${escapeHTML(post.excerpt)}</p>
                <div class="blog-card-footer">
                    <span class="blog-card-date">${post.date}</span>
                    <div class="card-actions">
                        <button class="btn-card-action edit-btn" title="Edit Post" aria-label="Edit post">
                            <i data-lucide="edit-3"></i>
                        </button>
                        <button class="btn-card-action delete-hover delete-btn" title="Delete Post" aria-label="Delete post">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Open post details when card clicked (excluding buttons)
        card.addEventListener('click', (e) => {
            if (e.target.closest('.card-actions') || e.target.closest('.btn-card-action')) {
                return;
            }
            openReader(post.id);
        });
        
        // Wire up edit & delete buttons
        card.querySelector('.edit-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            openEditor(post.id);
        });
        
        card.querySelector('.delete-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            openDeleteModal(post.id);
        });
        
        elements.postsGrid.appendChild(card);
    });
    
    lucide.createIcons();
}

// --- ARTICLE READER VIEW ---
function openReader(id) {
    const post = state.posts.find(p => p.id == id);
    if (!post) return;
    
    state.currentPostId = id;
    
    // Inject article components
    elements.fullArticleContent.innerHTML = `
        <div class="article-hero">
            <img src="${post.coverUrl || COVER_PRESETS[0].url}" alt="${post.title}" class="article-hero-img">
        </div>
        <span class="article-tag">${post.category}</span>
        <h1 class="article-title">${escapeHTML(post.title)}</h1>
        <div class="article-meta">
            <div class="article-meta-item">
                <i data-lucide="calendar" class="meta-icon"></i>
                <span>Published ${post.date}</span>
            </div>
            <div class="article-meta-item">
                <i data-lucide="clock" class="meta-icon"></i>
                <span>${post.readTime} min read</span>
            </div>
        </div>
        <div class="article-body">
            ${formatArticleBody(post.content)}
        </div>
    `;
    
    switchView('reader');
}

// --- EDITOR & CRUD OPERATIONS ---
function renderCoverPresets() {
    elements.coverPresets.innerHTML = '';
    COVER_PRESETS.forEach((preset, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cover-preset-btn';
        btn.title = preset.name;
        btn.innerHTML = `<img src="${preset.url}" alt="${preset.name}">`;
        btn.dataset.url = preset.url;
        
        btn.addEventListener('click', () => {
            // Remove active classes
            document.querySelectorAll('.cover-preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Set custom URL input to matched URL and trigger preview update
            elements.postCover.value = preset.url;
            updateEditorPreview();
        });
        
        // Set first preset as active initially
        if (index === 0) btn.classList.add('active');
        
        elements.coverPresets.appendChild(btn);
    });
}

function openEditor(postId = null) {
    elements.postForm.reset();
    
    if (postId) {
        // Edit mode
        state.currentPostId = postId;
        const post = state.posts.find(p => p.id == postId);
        if (!post) return;
        
        elements.editorViewTitle.textContent = 'Edit your story';
        elements.editorSubmitText.textContent = 'Save Changes';
        elements.editPostId.value = post.id;
        elements.postTitle.value = post.title;
        elements.postExcerpt.value = post.excerpt;
        elements.postCategory.value = post.category;
        elements.postReadTime.value = post.readTime;
        elements.postCover.value = post.coverUrl;
        elements.postContent.value = post.content;
        
        // Find matching preset, highlight if any
        document.querySelectorAll('.cover-preset-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.url === post.coverUrl);
        });
    } else {
        // Create mode
        state.currentPostId = null;
        elements.editorViewTitle.textContent = 'Write a new story';
        elements.editorSubmitText.textContent = 'Publish Story';
        elements.editPostId.value = '';
        
        // Pick first preset cover by default
        elements.postCover.value = COVER_PRESETS[0].url;
        document.querySelectorAll('.cover-preset-btn').forEach((btn, idx) => {
            btn.classList.toggle('active', idx === 0);
        });
    }
    
    updateEditorPreview();
    switchView('editor');
}

function setupEditorPreview() {
    const updatePreview = () => updateEditorPreview();
    
    elements.postTitle.addEventListener('input', updatePreview);
    elements.postExcerpt.addEventListener('input', updatePreview);
    elements.postCategory.addEventListener('change', updatePreview);
    elements.postReadTime.addEventListener('input', updatePreview);
    elements.postCover.addEventListener('input', () => {
        // Highlight preset if it matches custom input
        document.querySelectorAll('.cover-preset-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.url === elements.postCover.value);
        });
        updatePreview();
    });
    elements.postContent.addEventListener('input', updatePreview);
}

function updateEditorPreview() {
    const titleVal = elements.postTitle.value.trim();
    const coverVal = elements.postCover.value.trim();
    const categoryVal = elements.postCategory.value;
    const readVal = elements.postReadTime.value.trim();
    const contentVal = elements.postContent.value.trim();
    
    // Title
    elements.previewTitleEl.textContent = titleVal || 'Untitled Story';
    
    // Category
    elements.previewTagBadge.textContent = categoryVal || 'Category';
    
    // Read Time
    elements.previewReadTimeBadge.innerHTML = `
        <i data-lucide="clock" class="meta-icon"></i> 
        <span>${readVal ? readVal : '0'} min read</span>
    `;
    
    // Cover Image
    if (coverVal) {
        elements.previewCoverImg.src = coverVal;
        elements.previewCoverImg.classList.remove('hidden');
        elements.previewCoverPlaceholder.classList.add('hidden');
    } else {
        elements.previewCoverImg.src = '';
        elements.previewCoverImg.classList.add('hidden');
        elements.previewCoverPlaceholder.classList.remove('hidden');
    }
    
    // Content body
    elements.previewBodyEl.innerHTML = contentVal 
        ? formatArticleBody(contentVal) 
        : 'Your story\'s content will appear here...';
    
    lucide.createIcons();
}

function savePost() {
    // Form verification
    if (!elements.postForm.checkValidity()) {
        elements.postForm.reportValidity();
        return;
    }
    
    const id = elements.editPostId.value;
    const postData = {
        title: elements.postTitle.value.trim(),
        excerpt: elements.postExcerpt.value.trim(),
        category: elements.postCategory.value,
        readTime: parseInt(elements.postReadTime.value) || 5,
        coverUrl: elements.postCover.value.trim() || COVER_PRESETS[0].url,
        content: elements.postContent.value.trim()
    };
    
    let url = '/api/posts';
    let method = 'POST';
    
    if (id) {
        url = `/api/posts/${id}`;
        method = 'PUT';
        postData.id = id;
    }
    
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(postData)
    })
    .then(res => {
        if (!res.ok) throw new Error('Failed to save story');
        return res.json();
    })
    .then(savedPost => {
        if (id) {
            showToast('Story updated successfully!');
            openReader(savedPost.id);
        } else {
            showToast('Story published successfully!');
            switchView('feed');
        }
    })
    .catch(err => {
        console.error('Error saving post:', err);
        showToast('Failed to save story. Please try again.', 'danger');
    });
}

// --- DELETION CONFIRMATION MODAL ---
let postToDeleteId = null;

function openDeleteModal(id) {
    const post = state.posts.find(p => p.id == id);
    if (!post) return;
    
    postToDeleteId = id;
    elements.deletePostTitle.textContent = `"${post.title}"`;
    elements.deleteModal.classList.add('active');
}

function closeDeleteModal() {
    elements.deleteModal.classList.remove('active');
    postToDeleteId = null;
}

function confirmDelete() {
    if (!postToDeleteId) return;
    
    fetch(`/api/posts/${postToDeleteId}`, {
        method: 'DELETE'
    })
    .then(res => {
        if (!res.ok) throw new Error('Failed to delete story');
        
        closeDeleteModal();
        showToast('Story deleted successfully!', 'danger');
        
        // Handle redirecting from active Reader view
        if (state.currentView === 'reader') {
            switchView('feed');
        } else {
            loadPosts();
        }
    })
    .catch(err => {
        console.error('Error deleting post:', err);
        showToast('Failed to delete story. Please try again.', 'danger');
    });
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // Write post action
    elements.newPostBtn.addEventListener('click', () => openEditor());
    elements.emptyCreateBtn.addEventListener('click', () => openEditor());
    
    // Search action
    elements.searchBar.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        elements.searchClearBtn.classList.toggle('hidden', state.searchQuery === '');
        renderFeed();
    });
    
    elements.searchClearBtn.addEventListener('click', () => {
        elements.searchBar.value = '';
        state.searchQuery = '';
        elements.searchClearBtn.classList.add('hidden');
        renderFeed();
    });
    
    // Logo navigation
    elements.navLogo.addEventListener('click', (e) => {
        e.preventDefault();
        elements.searchBar.value = '';
        state.searchQuery = '';
        elements.searchClearBtn.classList.add('hidden');
        state.selectedCategory = 'All';
        renderCategories();
        switchView('feed');
    });
    
    // Reader controls
    elements.readerBackBtn.addEventListener('click', () => switchView('feed'));
    
    elements.readerEditBtn.addEventListener('click', () => {
        if (state.currentPostId) openEditor(state.currentPostId);
    });
    
    elements.readerDeleteBtn.addEventListener('click', () => {
        if (state.currentPostId) openDeleteModal(state.currentPostId);
    });
    
    // Editor controls
    elements.editorCancelBtn.addEventListener('click', () => {
        if (state.currentPostId) {
            openReader(state.currentPostId);
        } else {
            switchView('feed');
        }
    });
    
    elements.savePostBtn.addEventListener('click', savePost);
    
    // Modal actions
    elements.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    elements.confirmDeleteBtn.addEventListener('click', confirmDelete);
    
    // Click outside modal card to close
    elements.deleteModal.addEventListener('click', (e) => {
        if (e.target === elements.deleteModal) {
            closeDeleteModal();
        }
    });
}

// --- HELPER UTILITIES ---
function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatArticleBody(text) {
    // Converts text blocks to simple paragraphs and styles Markdown h3 headings (### Heading)
    if (!text) return '';
    
    const lines = text.split('\n\n');
    return lines.map(line => {
        let trimmed = line.trim();
        if (trimmed.startsWith('### ')) {
            return `<h3>${escapeHTML(trimmed.replace('### ', ''))}</h3>`;
        }
        if (trimmed.startsWith('- ')) {
            // Turn bullet lines into list items
            const items = trimmed.split('\n');
            const lis = items.map(i => `<li>${escapeHTML(i.replace('- ', ''))}</li>`).join('');
            return `<ul>${lis}</ul>`;
        }
        if (trimmed.startsWith('1. ') || trimmed.startsWith('2. ') || trimmed.startsWith('3. ') || trimmed.startsWith('4. ')) {
            // Turn numbered lines into ordered list items
            const items = trimmed.split('\n');
            const lis = items.map(i => `<li>${escapeHTML(i.substring(3))}</li>`).join('');
            return `<ol>${lis}</ol>`;
        }
        return `<p>${escapeHTML(trimmed)}</p>`;
    }).join('');
}

// Start application
window.addEventListener('DOMContentLoaded', init);
