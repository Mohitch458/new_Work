// Teacher Dashboard Functionality

// DOM Elements
const navItems = document.querySelectorAll('.nav-menu li');
const dashboardSections = document.querySelectorAll('.dashboard-section');
const addSubjectBtn = document.getElementById('add-subject-btn');
const addSubjectModal = document.getElementById('add-subject-modal');
const closeModalBtns = document.querySelectorAll('.close-modal');
const addSubjectForm = document.getElementById('add-subject-form');
const subjectsContainer = document.getElementById('subjects-container');

// State
let currentUser = null;
let subjects = [];

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication and load user data
    checkAuth();
    loadUserData();
    
    // Initialize navigation
    setupNavigation();
    
    // Initialize modals
    setupModals();
    
    // Load subjects
    loadSubjects();
    
    // Show overview section by default
    showSection('overview');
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
        } else {
            section.classList.add('hidden');
        }
    });
}

// Setup modals
function setupModals() {
    // Add Subject Modal
    if (addSubjectBtn) {
        addSubjectBtn.addEventListener('click', () => {
            addSubjectModal.classList.add('show');
        });
    }
    
    // Close modals when clicking the X button
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = btn.closest('.modal');
            if (modal) {
                modal.classList.remove('show');
            }
        });
    });
    
    // Close modals when clicking outside the modal content
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('show');
        }
    });
    
    // Handle add subject form submission
    if (addSubjectForm) {
        addSubjectForm.addEventListener('submit', handleAddSubject);
    }
}

// Handle adding a new subject
function handleAddSubject(e) {
    e.preventDefault();
    
    const name = document.getElementById('subject-name').value;
    const code = document.getElementById('subject-code').value;
    
    if (!name || !code) {
        showAlert('Please fill in all fields', 'error');
        return;
    }
    
    // Create new subject
    const newSubject = {
        id: generateId(),
        name,
        code: code.toUpperCase(),
        teacherId: currentUser?.id,
        createdAt: new Date().toISOString(),
        students: [] // Will store student IDs enrolled in this subject
    };
    
    // Add to subjects array
    subjects.push(newSubject);
    
    // Save to localStorage
    saveSubjects();
    
    // Update UI
    renderSubjects();
    
    // Close modal and reset form
    addSubjectModal.classList.remove('show');
    addSubjectForm.reset();
    
    showAlert('Subject added successfully!', 'success');
    
    // Update stats
    updateStats();
}

// Load subjects from localStorage
function loadSubjects() {
    const session = JSON.parse(localStorage.getItem('educonnect_session') || 'null');
    if (!session) return;
    
    // In a real app, this would come from an API
    // For demo, we'll use localStorage
    const savedSubjects = JSON.parse(localStorage.getItem('educonnect_subjects') || '[]');
    
    // Filter subjects for this teacher
    subjects = savedSubjects.filter(subject => subject.teacherId === session.userId);
    
    // If no subjects, add some sample data for demo
    if (subjects.length === 0) {
        subjects = [
            {
                id: generateId(),
                name: 'Mathematics',
                code: 'MATH101',
                teacherId: session.userId,
                createdAt: new Date().toISOString(),
                students: []
            },
            {
                id: generateId(),
                name: 'Science',
                code: 'SCI201',
                teacherId: session.userId,
                createdAt: new Date().toISOString(),
                students: []
            },
            {
                id: generateId(),
                name: 'English',
                code: 'ENG101',
                teacherId: session.userId,
                createdAt: new Date().toISOString(),
                students: []
            }
        ];
        saveSubjects();
    }
    
    // Render subjects
    renderSubjects();
    
    // Update stats
    updateStats();
}

// Save subjects to localStorage
function saveSubjects() {
    const session = JSON.parse(localStorage.getItem('educonnect_session') || 'null');
    if (!session) return;
    
    // Get all subjects
    const allSubjects = JSON.parse(localStorage.getItem('educonnect_subjects') || '[]');
    
    // Remove teacher's existing subjects
    const otherSubjects = allSubjects.filter(subject => subject.teacherId !== session.userId);
    
    // Add current subjects
    const updatedSubjects = [...otherSubjects, ...subjects];
    
    // Save to localStorage
    localStorage.setItem('educonnect_subjects', JSON.stringify(updatedSubjects));
}

// Render subjects in the UI
function renderSubjects() {
    if (!subjectsContainer) return;
    
    if (subjects.length === 0) {
        subjectsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <p>No subjects found. Add your first subject to get started.</p>
            </div>
        `;
        return;
    }
    
    subjectsContainer.innerHTML = subjects.map(subject => `
        <div class="subject-card" data-id="${subject.id}">
            <div class="subject-header">
                <h3>${subject.name}</h3>
                <span class="subject-code">${subject.code}</span>
            </div>
            <div class="subject-body">
                <div class="subject-stats">
                    <div class="stat">
                        <span class="stat-value">${subject.students?.length || 0}</span>
                        <span class="stat-label">Students</span>
                    </div>
                    <div class="stat">
                        <span class="stat-value">12</span>
                        <span class="stat-label">Lessons</span>
                    </div>
                </div>
                <div class="subject-actions">
                    <button class="btn btn-secondary btn-sm" data-action="view" data-id="${subject.id}">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-primary btn-sm" data-action="attendance" data-id="${subject.id}">
                        <i class="fas fa-clipboard-check"></i> Attendance
                    </button>
                    <button class="btn btn-primary btn-sm" data-action="notes" data-id="${subject.id}">
                        <i class="fas fa-sticky-note"></i> Notes
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to action buttons
    document.querySelectorAll('.subject-actions button').forEach(button => {
        button.addEventListener('click', (e) => {
            const action = e.target.closest('button').getAttribute('data-action');
            const subjectId = e.target.closest('button').getAttribute('data-id');
            const subject = subjects.find(s => s.id === subjectId);
            
            if (!subject) return;
            
            switch (action) {
                case 'view':
                    viewSubject(subject);
                    break;
                case 'attendance':
                    openAttendanceModal(subject);
                    break;
                case 'notes':
                    openNotesModal(subject);
                    break;
            }
        });
    });
}

// View subject details
function viewSubject(subject) {
    // In a real app, this would navigate to a subject detail page
    alert(`Viewing ${subject.name} (${subject.code})`);
}

// Open attendance modal
function openAttendanceModal(subject) {
    // In a real app, this would show a modal with student list and attendance options
    alert(`Taking attendance for ${subject.name}`);
}

// Open notes modal
function openNotesModal(subject) {
    // In a real app, this would show a modal with notes for the subject
    alert(`Viewing notes for ${subject.name}`);
}

// Update dashboard stats
function updateStats() {
    // Update subject count
    const subjectCount = document.getElementById('subject-count');
    if (subjectCount) {
        subjectCount.textContent = subjects.length;
    }
    
    // Update student count (in a real app, this would be the actual count)
    const studentCount = document.getElementById('student-count');
    if (studentCount) {
        studentCount.textContent = '24'; // Hardcoded for demo
    }
}

// Load user data
function loadUserData() {
    const session = JSON.parse(localStorage.getItem('educonnect_session') || 'null');
    if (!session) return;
    
    const users = JSON.parse(localStorage.getItem('educonnect_users') || '[]');
    currentUser = users.find(user => user.id === session.userId);
    
    if (currentUser && document.querySelector('.user-name')) {
        document.querySelector('.user-name').textContent = currentUser.name;
        document.title = `${currentUser.name}'s Dashboard - ${document.title}`;
    }
}

// Helper function to generate unique ID
function generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
