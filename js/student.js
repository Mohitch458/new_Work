// Student Dashboard Functionality

// DOM Elements
const navItems = document.querySelectorAll('.nav-menu li');
const dashboardSections = document.querySelectorAll('.dashboard-section');
const subjectsContainer = document.getElementById('subjects-container');
const notesContainer = document.getElementById('notes-container');
const searchNotesInput = document.getElementById('search-notes');

// State
let currentUser = null;
let subjects = [];
let notes = [];
let filteredNotes = [];

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication and load user data
    checkAuth();
    loadUserData();
    
    // Initialize navigation
    setupNavigation();
    
    // Load initial data
    loadSubjects();
    loadNotes();
    
    // Set up event listeners
    setupEventListeners();
    
    // Show overview section by default
    showSection('overview');
    
    // Update stats
    updateStats();
});

// Setup navigation between sections
function setupNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const section = item.getAttribute('data-section');
            showSection(section);
            
            // Update active state
            navItems.forEach(navItem => navItem.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

// Show a specific section
function showSection(sectionId) {
    dashboardSections.forEach(section => {
        if (section.id === `${sectionId}-section`) {
            section.classList.remove('hidden');
            
            // Load section-specific data
            if (sectionId === 'subjects') {
                renderSubjects();
            } else if (sectionId === 'attendance') {
                renderAttendance();
            } else if (sectionId === 'notes') {
                renderNotes();
            }
        } else {
            section.classList.add('hidden');
        }
    });
}

// Set up event listeners
function setupEventListeners() {
    // Search notes
    if (searchNotesInput) {
        searchNotesInput.addEventListener('input', (e) => {
            filterNotes(e.target.value);
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

// Load user data
function loadUserData() {
    const session = JSON.parse(localStorage.getItem('educonnect_session') || 'null');
    if (!session) return;
    
    const users = JSON.parse(localStorage.getItem('educonnect_users') || '[]');
    currentUser = users.find(user => user.id === session.userId);
    
    if (currentUser) {
        // Update UI with user data
        if (document.querySelector('.user-name')) {
            document.querySelector('.user-name').textContent = currentUser.name;
        }
        
        if (document.getElementById('student-name')) {
            document.getElementById('student-name').textContent = currentUser.name;
        }
        
        // Update page title
        document.title = `${currentUser.name}'s Dashboard - ${document.title}`;
    }
}

// Load subjects
function loadSubjects() {
    // In a real app, this would come from an API
    // For demo, we'll use localStorage or default subjects
    const savedSubjects = JSON.parse(localStorage.getItem('educonnect_subjects') || '[]');
    
    if (savedSubjects.length > 0) {
        subjects = savedSubjects;
    } else {
        // Default subjects for demo
        subjects = [
            { id: '1', name: 'Mathematics', code: 'MATH101', teacher: 'Mr. Smith' },
            { id: '2', name: 'Science', code: 'SCI201', teacher: 'Ms. Johnson' },
            { id: '3', name: 'English', code: 'ENG101', teacher: 'Mrs. Williams' }
        ];
    }
    
    // Render subjects if on the subjects page
    if (document.getElementById('subjects-section')) {
        renderSubjects();
    }
}

// Render subjects
function renderSubjects() {
    if (!subjectsContainer) return;
    
    if (subjects.length === 0) {
        subjectsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <p>No subjects found.</p>
            </div>
        `;
        return;
    }
    
    subjectsContainer.innerHTML = subjects.map(subject => `
        <div class="subject-card">
            <div class="subject-header">
                <h3>${subject.name}</h3>
                <span class="subject-code">${subject.code}</span>
            </div>
            <div class="subject-body">
                <p><i class="fas fa-chalkboard-teacher"></i> ${subject.teacher || 'Teacher: N/A'}</p>
                <div class="subject-actions">
                    <button class="btn btn-primary btn-sm" data-subject-id="${subject.id}" data-action="view-notes">
                        <i class="fas fa-sticky-note"></i> View Notes
                    </button>
                    <button class="btn btn-secondary btn-sm" data-subject-id="${subject.id}" data-action="view-attendance">
                        <i class="fas fa-clipboard-check"></i> Attendance
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to action buttons
    document.querySelectorAll('.subject-actions button').forEach(button => {
        button.addEventListener('click', (e) => {
            const action = e.target.closest('button').getAttribute('data-action');
            const subjectId = e.target.closest('button').getAttribute('data-subject-id');
            const subject = subjects.find(s => s.id === subjectId);
            
            if (!subject) return;
            
            if (action === 'view-notes') {
                showSection('notes');
                // Filter notes by subject
                filterNotes('', subject.id);
                // Update active nav item
                navItems.forEach(item => item.classList.remove('active'));
                document.querySelector('.nav-menu li[data-section="notes"]').classList.add('active');
            } else if (action === 'view-attendance') {
                showSection('attendance');
                // Update active nav item
                navItems.forEach(item => item.classList.remove('active'));
                document.querySelector('.nav-menu li[data-section="attendance"]').classList.add('active');
            }
        });
    });
}

// Load notes
function loadNotes() {
    // In a real app, this would come from an API
    // For demo, we'll create some sample notes
    notes = [
        {
            id: '1',
            subjectId: '1',
            subjectName: 'Mathematics',
            title: 'Introduction to Algebra',
            content: 'Algebra is a branch of mathematics that uses symbols and letters to represent numbers and quantities in formulas and equations...',
            date: '2023-10-15',
            teacher: 'Mr. Smith'
        },
        {
            id: '2',
            subjectId: '1',
            subjectName: 'Mathematics',
            title: 'Quadratic Equations',
            content: 'A quadratic equation is any equation that can be rearranged in standard form as ax² + bx + c = 0...',
            date: '2023-10-22',
            teacher: 'Mr. Smith'
        },
        {
            id: '3',
            subjectId: '2',
            subjectName: 'Science',
            title: 'The Solar System',
            content: 'The Solar System is the gravitationally bound system of the Sun and the objects that orbit it...',
            date: '2023-10-18',
            teacher: 'Ms. Johnson'
        },
        {
            id: '4',
            subjectId: '3',
            subjectName: 'English',
            title: 'Shakespearean Sonnets',
            content: 'Shakespeare's sonnets are poems written by William Shakespeare on a variety of themes...',
            date: '2023-10-20',
            teacher: 'Mrs. Williams'
        }
    ];
    
    filteredNotes = [...notes];
    
    // Render notes if on the notes page
    if (document.getElementById('notes-section')) {
        renderNotes();
    }
}

// Render notes
function renderNotes() {
    if (!notesContainer) return;
    
    if (filteredNotes.length === 0) {
        notesContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-sticky-note"></i>
                <p>No notes found. Check back later or select a different subject.</p>
            </div>
        `;
        return;
    }
    
    notesContainer.innerHTML = filteredNotes.map(note => `
        <div class="note-card" data-note-id="${note.id}">
            <div class="note-header">
                <h4>${note.title}</h4>
                <span class="note-subject">${note.subjectName}</span>
            </div>
            <div class="note-content">
                ${note.content.length > 150 ? note.content.substring(0, 150) + '...' : note.content}
            </div>
            <div class="note-footer">
                <span class="note-date">${formatDate(note.date)}</span>
                <span class="note-teacher">${note.teacher}</span>
                <button class="btn btn-link btn-sm view-note" data-note-id="${note.id}">
                    View Details <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to view note buttons
    document.querySelectorAll('.view-note').forEach(button => {
        button.addEventListener('click', (e) => {
            const noteId = e.target.closest('button').getAttribute('data-note-id');
            const note = notes.find(n => n.id === noteId);
            if (note) {
                showNoteModal(note);
            }
        });
    });
}

// Filter notes by search term and/or subject
function filterNotes(searchTerm = '', subjectId = '') {
    filteredNotes = notes.filter(note => {
        const matchesSearch = !searchTerm || 
            note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
            note.subjectName.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesSubject = !subjectId || note.subjectId === subjectId;
        
        return matchesSearch && matchesSubject;
    });
    
    // Re-render notes
    renderNotes();
}

// Show note in modal
function showNoteModal(note) {
    const modal = document.getElementById('note-preview-modal');
    if (!modal) return;
    
    // Populate modal with note data
    document.getElementById('note-preview-title').textContent = note.title;
    document.getElementById('note-subject').textContent = note.subjectName;
    document.getElementById('note-date').textContent = formatDate(note.date);
    document.getElementById('note-content').innerHTML = note.content;
    
    // Set up download button
    const downloadBtn = document.getElementById('download-note');
    if (downloadBtn) {
        downloadBtn.onclick = () => downloadNoteAsPDF(note);
    }
    
    // Show modal
    modal.classList.add('show');
}

// Download note as PDF (simulated)
function downloadNoteAsPDF(note) {
    // In a real app, this would generate and download a PDF
    alert(`Downloading "${note.title}" as PDF...`);
    // Simulate download
    setTimeout(() => {
        showAlert('Note downloaded successfully!', 'success');
    }, 1000);
}

// Render attendance
function renderAttendance() {
    const attendanceSection = document.getElementById('attendance-section');
    if (!attendanceSection) return;
    
    // In a real app, this would come from an API
    const attendanceData = {
        present: 45,
        absent: 5,
        percentage: 90,
        monthlyData: [
            { month: 'Jan', present: 20, absent: 0 },
            { month: 'Feb', present: 18, absent: 2 },
            { month: 'Mar', present: 22, absent: 0 },
            { month: 'Apr', present: 19, absent: 1 },
            { month: 'May', present: 21, absent: 1 },
            { month: 'Jun', present: 20, absent: 0 }
        ]
    };
    
    // Update attendance stats
    if (document.getElementById('present-days')) {
        document.getElementById('present-days').textContent = attendanceData.present;
    }
    
    if (document.getElementById('absent-days')) {
        document.getElementById('absent-days').textContent = attendanceData.absent;
    }
    
    if (document.getElementById('attendance-percentage')) {
        document.getElementById('attendance-percentage').textContent = `${attendanceData.percentage}%`;
    }
    
    // Render attendance calendar (simplified for demo)
    const calendarEl = document.getElementById('attendance-calendar');
    if (calendarEl) {
        // In a real app, this would be a proper calendar with attendance markers
        calendarEl.innerHTML = `
            <div class="attendance-calendar-placeholder">
                <i class="fas fa-calendar-alt"></i>
                <p>Attendance calendar would be displayed here</p>
                <small>Showing data for the current month</small>
            </div>
        `;
    }
}

// Update dashboard stats
function updateStats() {
    // Update enrolled subjects count
    if (document.getElementById('enrolled-subjects')) {
        document.getElementById('enrolled-subjects').textContent = subjects.length;
    }
    
    // Update overall attendance (sample data)
    if (document.getElementById('overall-attendance')) {
        document.getElementById('overall-attendance').textContent = '92%';
    }
    
    // Update available notes count
    if (document.getElementById('available-notes')) {
        document.getElementById('available-notes').textContent = notes.length;
    }
    
    // Update today's classes
    updateTodaysClasses();
}

// Update today's classes section
function updateTodaysClasses() {
    const todaysClassesEl = document.getElementById('todays-classes');
    if (!todaysClassesEl) return;
    
    // In a real app, this would come from a schedule API
    const todaysDate = new Date();
    const dayOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][todaysDate.getDay()];
    
    // Sample schedule (in a real app, this would be dynamic)
    const schedule = [
        { time: '09:00 AM', subject: 'Mathematics', teacher: 'Mr. Smith' },
        { time: '11:00 AM', subject: 'Science', teacher: 'Ms. Johnson' },
        { time: '02:00 PM', subject: 'English', teacher: 'Mrs. Williams' }
    ];
    
    if (schedule.length === 0) {
        todaysClassesEl.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-check"></i>
                <p>No classes scheduled for today</p>
            </div>
        `;
    } else {
        todaysClassesEl.innerHTML = `
            <div class="class-list-header">
                <span>Time</span>
                <span>Subject</span>
                <span>Teacher</span>
            </div>
            ${schedule.map(cls => `
                <div class="class-item">
                    <span class="class-time">${cls.time}</span>
                    <span class="class-subject">${cls.subject}</span>
                    <span class="class-teacher">${cls.teacher}</span>
                </div>
            `).join('')}
        `;
    }
}

// Format date for display
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Handle logout
function handleLogout() {
    localStorage.removeItem('educonnect_session');
    window.location.href = 'index.html';
}
