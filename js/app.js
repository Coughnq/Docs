/**
 * Philosophical Reflections Reader
 * A beautiful document reader with PDF export capability
 */

// Document list - all available markdown files
const DOCUMENTS = [
    { id: 'ON_AMBITION', title: 'On Ambition', file: 'ON_AMBITION.md' },
    { id: 'ON_BEING_A_FOUNDER', title: 'On Being a Founder', file: 'ON_BEING_A_FOUNDER.md' },
    { id: 'ON_BEING_A_MAN', title: 'On Being a Man', file: 'ON_BEING_A_MAN.md' },
    { id: 'ON_CHANGE', title: 'On Change', file: 'ON_CHANGE.md' },
    { id: 'ON_DECISIONS', title: 'On Decisions', file: 'ON_DECISIONS.md' },
    { id: 'ON_DISCIPLINE', title: 'On Discipline', file: 'ON_DISCIPLINE.md' },
    { id: 'ON_FAILURE', title: 'On Failure', file: 'ON_FAILURE.md' },
    { id: 'ON_FEAR', title: 'On Fear', file: 'ON_FEAR.md' },
    { id: 'ON_IDENTITY', title: 'On Identity', file: 'ON_IDENTITY.md' },
    { id: 'ON_LIFE', title: 'On Life', file: 'ON_LIFE.md' },
    { id: 'ON_LONELINESS', title: 'On Loneliness', file: 'ON_LONELINESS.md' },
    { id: 'ON_MONEY', title: 'On Money', file: 'ON_MONEY.md' },
    { id: 'ON_PAIN', title: 'On Pain', file: 'ON_PAIN.md' },
    { id: 'ON_PURPOSE', title: 'On Purpose', file: 'ON_PURPOSE.md' },
    { id: 'ON_RELATIONSHIPS', title: 'On Relationships', file: 'ON_RELATIONSHIPS.md' },
    { id: 'ON_STARTING', title: 'On Starting', file: 'ON_STARTING.md' },
    { id: 'ON_SUCCESS', title: 'On Success', file: 'ON_SUCCESS.md' },
    { id: 'ON_TIME', title: 'On Time', file: 'ON_TIME.md' },
    { id: 'ON_WORK', title: 'On Work', file: 'ON_WORK.md' }
];

// State
let currentDocIndex = -1;
let currentContent = '';

// DOM Elements
const sidebar = document.getElementById('sidebar');
const navList = document.getElementById('navList');
const welcomeScreen = document.getElementById('welcomeScreen');
const documentView = document.getElementById('documentView');
const documentContent = document.getElementById('documentContent');
const documentGrid = document.getElementById('documentGrid');
const readingTime = document.getElementById('readingTime');
const readingProgress = document.getElementById('readingProgress');
const themeToggle = document.getElementById('themeToggle');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const exportPdfBtn = document.getElementById('exportPdfBtn');
const copyLinkBtn = document.getElementById('copyLinkBtn');
const prevDocBtn = document.getElementById('prevDoc');
const nextDocBtn = document.getElementById('nextDoc');
const prevDocTitle = document.getElementById('prevDocTitle');
const nextDocTitle = document.getElementById('nextDocTitle');
const toast = document.getElementById('toast');
const pdfModal = document.getElementById('pdfModal');
const pdfProgress = document.getElementById('pdfProgress');

// Initialize the application
function init() {
    // Build navigation
    buildNavigation();
    buildDocumentGrid();
    
    // Load theme preference
    loadTheme();
    
    // Check for document in URL
    const hash = window.location.hash.slice(1);
    if (hash) {
        const docIndex = DOCUMENTS.findIndex(d => d.id === hash);
        if (docIndex !== -1) {
            loadDocument(docIndex);
        }
    }
    
    // Event listeners
    setupEventListeners();
}

// Build sidebar navigation
function buildNavigation() {
    navList.innerHTML = DOCUMENTS.map((doc, index) => `
        <a class="nav-item" data-index="${index}" href="#${doc.id}">
            ${doc.title}
        </a>
    `).join('');
}

// Build document grid on welcome screen
function buildDocumentGrid() {
    documentGrid.innerHTML = DOCUMENTS.map((doc, index) => `
        <div class="document-card" data-index="${index}">
            <h3>${doc.title}</h3>
            <p>Click to read</p>
        </div>
    `).join('');
}

// Setup event listeners
function setupEventListeners() {
    // Navigation clicks
    navList.addEventListener('click', (e) => {
        const navItem = e.target.closest('.nav-item');
        if (navItem) {
            e.preventDefault();
            const index = parseInt(navItem.dataset.index);
            loadDocument(index);
            closeMobileMenu();
        }
    });
    
    // Document grid clicks
    documentGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.document-card');
        if (card) {
            const index = parseInt(card.dataset.index);
            loadDocument(index);
        }
    });
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Mobile menu
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    
    // Export PDF
    exportPdfBtn.addEventListener('click', exportToPdf);
    
    // Copy link
    copyLinkBtn.addEventListener('click', copyLink);
    
    // Navigation buttons
    prevDocBtn.addEventListener('click', () => navigateDocument(-1));
    nextDocBtn.addEventListener('click', () => navigateDocument(1));
    
    // Reading progress
    window.addEventListener('scroll', updateReadingProgress);
    
    // Hash change
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.slice(1);
        const docIndex = DOCUMENTS.findIndex(d => d.id === hash);
        if (docIndex !== -1 && docIndex !== currentDocIndex) {
            loadDocument(docIndex);
        }
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('open') && 
            !sidebar.contains(e.target) && 
            !mobileMenuToggle.contains(e.target)) {
            closeMobileMenu();
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (currentDocIndex === -1) return;
        
        if (e.key === 'ArrowLeft' && currentDocIndex > 0) {
            navigateDocument(-1);
        } else if (e.key === 'ArrowRight' && currentDocIndex < DOCUMENTS.length - 1) {
            navigateDocument(1);
        }
    });
}

// Load a document
async function loadDocument(index) {
    const doc = DOCUMENTS[index];
    currentDocIndex = index;
    
    // Update URL
    window.location.hash = doc.id;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });
    
    // Show loading state
    documentContent.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 4rem;">Loading...</p>';
    
    // Switch views
    welcomeScreen.style.display = 'none';
    documentView.style.display = 'block';
    
    try {
        // Fetch markdown file
        const response = await fetch(doc.file);
        if (!response.ok) throw new Error('Failed to load document');
        
        const markdown = await response.text();
        currentContent = markdown;
        
        // Configure marked
        marked.setOptions({
            breaks: true,
            gfm: true
        });
        
        // Render markdown
        const html = marked.parse(markdown);
        documentContent.innerHTML = html;
        
        // Update reading time
        const wordCount = markdown.split(/\s+/).length;
        const minutes = Math.ceil(wordCount / 200);
        readingTime.textContent = `${minutes} min read • ${wordCount.toLocaleString()} words`;
        
        // Update navigation buttons
        updateNavigationButtons();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
    } catch (error) {
        console.error('Error loading document:', error);
        documentContent.innerHTML = `
            <div style="text-align: center; padding: 4rem;">
                <h2 style="margin-bottom: 1rem;">Unable to load document</h2>
                <p style="color: var(--text-muted);">Please try again later.</p>
            </div>
        `;
    }
}

// Update navigation buttons
function updateNavigationButtons() {
    // Previous button
    if (currentDocIndex > 0) {
        prevDocBtn.style.display = 'inline-flex';
        prevDocTitle.textContent = DOCUMENTS[currentDocIndex - 1].title;
    } else {
        prevDocBtn.style.display = 'none';
    }
    
    // Next button
    if (currentDocIndex < DOCUMENTS.length - 1) {
        nextDocBtn.style.display = 'inline-flex';
        nextDocTitle.textContent = DOCUMENTS[currentDocIndex + 1].title;
    } else {
        nextDocBtn.style.display = 'none';
    }
}

// Navigate between documents
function navigateDocument(direction) {
    const newIndex = currentDocIndex + direction;
    if (newIndex >= 0 && newIndex < DOCUMENTS.length) {
        loadDocument(newIndex);
    }
}

// Update reading progress bar
function updateReadingProgress() {
    if (currentDocIndex === -1) {
        readingProgress.style.transform = 'scaleX(0)';
        return;
    }
    
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? scrollTop / docHeight : 0;
    
    readingProgress.style.transform = `scaleX(${Math.min(progress, 1)})`;
}

// Toggle theme
function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

// Load theme from localStorage
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
}

// Toggle mobile menu
function toggleMobileMenu() {
    sidebar.classList.toggle('open');
}

// Close mobile menu
function closeMobileMenu() {
    sidebar.classList.remove('open');
}

// Export to PDF
async function exportToPdf() {
    if (currentDocIndex === -1) return;
    
    const doc = DOCUMENTS[currentDocIndex];
    
    // Show modal
    pdfModal.style.display = 'flex';
    pdfProgress.style.width = '10%';
    
    try {
        // Create a clean container for PDF
        const container = document.createElement('div');
        container.className = 'pdf-export';
        container.innerHTML = documentContent.innerHTML;
        
        // Temporarily add to DOM (hidden)
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        container.style.width = '210mm'; // A4 width
        document.body.appendChild(container);
        
        pdfProgress.style.width = '30%';
        
        // PDF options
        const opt = {
            margin: [15, 15, 15, 15],
            filename: `${doc.id.toLowerCase()}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2,
                useCORS: true,
                letterRendering: true
            },
            jsPDF: { 
                unit: 'mm', 
                format: 'a4', 
                orientation: 'portrait'
            },
            pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };
        
        pdfProgress.style.width = '50%';
        
        // Generate PDF
        await html2pdf().set(opt).from(container).save();
        
        pdfProgress.style.width = '100%';
        
        // Clean up
        document.body.removeChild(container);
        
        // Hide modal after a moment
        setTimeout(() => {
            pdfModal.style.display = 'none';
            pdfProgress.style.width = '0%';
            showToast('PDF downloaded successfully!');
        }, 500);
        
    } catch (error) {
        console.error('PDF export error:', error);
        pdfModal.style.display = 'none';
        pdfProgress.style.width = '0%';
        showToast('Failed to export PDF. Please try again.');
    }
}

// Copy link to clipboard
async function copyLink() {
    if (currentDocIndex === -1) return;
    
    const url = window.location.href;
    
    try {
        await navigator.clipboard.writeText(url);
        showToast('Link copied to clipboard!');
    } catch (error) {
        // Fallback for older browsers
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast('Link copied to clipboard!');
    }
}

// Show toast notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
