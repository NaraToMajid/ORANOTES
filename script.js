// Data catatan
let notes = JSON.parse(localStorage.getItem('oranotes')) || [];
let currentFilter = 'all';
let currentSearch = '';

// DOM Elements
const newNoteForm = document.getElementById('new-note-form');
const notesList = document.getElementById('notes-list');
const searchInput = document.getElementById('search-notes');
const clearFormBtn = document.getElementById('clear-form');
const categoryItems = document.querySelectorAll('.categories li');
const totalNotesEl = document.getElementById('total-notes');
const todayNotesEl = document.getElementById('today-notes');

// Format tanggal
function formatDate(date) {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${day}/${month}/${year} ${hours}:${minutes}`;
}

// Simpan catatan ke localStorage
function saveNotes() {
    localStorage.setItem('oranotes', JSON.stringify(notes));
    updateStats();
}

// Update statistik
function updateStats() {
    totalNotesEl.textContent = notes.length;
    
    const today = new Date().toDateString();
    const todayCount = notes.filter(note => {
        const noteDate = new Date(note.createdAt).toDateString();
        return noteDate === today;
    }).length;
    
    todayNotesEl.textContent = todayCount;
}

// Tambah catatan baru
function addNote(title, category, content) {
    const newNote = {
        id: Date.now(),
        title: title.toUpperCase(),
        category,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    notes.unshift(newNote);
    saveNotes();
    renderNotes();
}

// Hapus catatan
function deleteNote(id) {
    if (confirm('HAPUS CATATAN INI?')) {
        notes = notes.filter(note => note.id !== id);
        saveNotes();
        renderNotes();
    }
}

// Render daftar catatan
function renderNotes() {
    // Filter catatan berdasarkan kategori dan pencarian
    let filteredNotes = notes.filter(note => {
        // Filter berdasarkan kategori
        if (currentFilter !== 'all' && note.category !== currentFilter) {
            return false;
        }
        
        // Filter berdasarkan pencarian
        if (currentSearch) {
            const searchTerm = currentSearch.toLowerCase();
            return note.title.toLowerCase().includes(searchTerm) || 
                   note.content.toLowerCase().includes(searchTerm);
        }
        
        return true;
    });
    
    // Kosongkan container catatan
    notesList.innerHTML = '';
    
    // Tampilkan pesan jika tidak ada catatan
    if (filteredNotes.length === 0) {
        notesList.innerHTML = `
            <div class="empty-notes">
                <h3>Tidak Ada Catatan</h3>
                <p>${currentFilter !== 'all' || currentSearch ? 'Tidak ada catatan yang cocok dengan filter Anda.' : 'Mulai dengan membuat catatan pertama Anda menggunakan form di atas.'}</p>
            </div>
        `;
        return;
    }
    
    // Tampilkan setiap catatan
    filteredNotes.forEach(note => {
        const noteDate = formatDate(new Date(note.createdAt));
        const noteCard = document.createElement('div');
        noteCard.className = 'note-card';
        noteCard.innerHTML = `
            <div class="note-header">
                <div>
                    <h3 class="note-title">${note.title}</h3>
                </div>
                <div class="note-category">${getCategoryLabel(note.category)}</div>
            </div>
            <div class="note-date">${noteDate}</div>
            <div class="note-content">${note.content}</div>
            <div class="note-actions">
                <button class="btn-delete" onclick="deleteNote(${note.id})">
                    HAPUS
                </button>
            </div>
        `;
        notesList.appendChild(noteCard);
    });
}

// Dapatkan label kategori
function getCategoryLabel(category) {
    const labels = {
        'personal': 'PERSONAL',
        'work': 'PEKERJAAN',
        'ideas': 'IDE & GAGASAN',
        'important': 'PENTING'
    };
    return labels[category] || 'LAINNYA';
}

// Event Listeners
newNoteForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('note-title').value.trim();
    const category = document.getElementById('note-category').value;
    const content = document.getElementById('note-content').value.trim();
    
    if (title && content) {
        addNote(title, category, content);
        newNoteForm.reset();
        document.getElementById('note-title').focus();
    }
});

clearFormBtn.addEventListener('click', function() {
    newNoteForm.reset();
});

searchInput.addEventListener('input', function() {
    currentSearch = this.value.toLowerCase();
    renderNotes();
});

categoryItems.forEach(item => {
    item.addEventListener('click', function() {
        // Hapus class active dari semua item
        categoryItems.forEach(i => i.classList.remove('active'));
        
        // Tambah class active ke item yang diklik
        this.classList.add('active');
        
        // Update filter
        currentFilter = this.dataset.category;
        renderNotes();
    });
});

// Inisialisasi aplikasi
function initApp() {
    updateStats();
    renderNotes();
    
    // Fokus ke input judul saat halaman dimuat
    document.getElementById('note-title').focus();
}

// Jalankan aplikasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', initApp);