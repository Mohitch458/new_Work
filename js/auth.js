// Auth Module - Handles user authentication and session management

// DOM Elements
const authForm = document.getElementById('auth-form');
const toggleAuth = document.getElementById('toggle-auth');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const submitBtn = document.getElementById('submit-btn');
const nameGroup = document.getElementById('name-group');
const logoutBtn = document.getElementById('logout-btn');

// Check if we're on the login page
if (authForm) {
    // Check URL for action parameter
    const urlParams = new URLSearchParams(window.location.search);
    const action = urlParams.get('action');
    
    // Set initial state based on URL or default to login
    let isLogin = action !== 'signup';
    updateAuthUI(isLogin);
    
    // Toggle between login and signup
    if (toggleAuth) {
        toggleAuth.addEventListener('click', () => {
            isLogin = !isLogin;
            updateAuthUI(isLogin);
            // Update URL without reloading
            const newUrl = isLogin ? 'login.html' : 'login.html?action=signup';
            window.history.pushState({}, '', newUrl);
        });
    }
    
    // Form submission
    authForm.addEventListener('submit', handleAuthSubmit);
}

// Handle logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in on dashboard pages
    if (window.location.pathname.includes('dashboard')) {
        checkAuth();
    }
    
    // Load user data if on dashboard
    if (document.querySelector('.user-name')) {
        loadUserData();
    }
});

// Update UI based on login/signup state
function updateAuthUI(isLogin) {
    if (!authForm) return;
    
    if (isLogin) {
        authTitle.textContent = 'Welcome Back!';
        authSubtitle.textContent = 'Please enter your credentials to login.';
        submitBtn.textContent = 'Login';
        nameGroup.style.display = 'none';
        if (toggleAuth) {
            toggleAuth.textContent = "Don't have an account? Sign up";
        }
    } else {
        authTitle.textContent = 'Create Account';
        authSubtitle.textContent = 'Fill in your details to get started.';
        submitBtn.textContent = 'Sign Up';
        nameGroup.style.display = 'block';
        if (toggleAuth) {
            toggleAuth.textContent = 'Already have an account? Login';
        }
    }
}

// Handle form submission
function handleAuthSubmit(e) {
    e.preventDefault();
    
    const isLogin = submitBtn.textContent.toLowerCase().includes('login');
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.querySelector('input[name="role"]:checked').value;
    
    if (!isLogin) {
        const name = document.getElementById('name').value;
        if (!name) {
            showAlert('Please enter your full name', 'error');
            return;
        }
        registerUser(name, email, password, role);
    } else {
        loginUser(email, password, role);
    }
}

// Register a new user
function registerUser(name, email, password, role) {
    // Get existing users or initialize empty array
    const users = JSON.parse(localStorage.getItem('educonnect_users') || '[]');
    
    // Check if user already exists
    const userExists = users.some(user => user.email === email);
    if (userExists) {
        showAlert('A user with this email already exists', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: generateId(),
        name,
        email,
        password, // In a real app, passwords should be hashed
        role,
        createdAt: new Date().toISOString(),
        subjects: role === 'teacher' ? [] : ['math', 'science', 'english'] // Default subjects for demo
    };
    
    // Save user
    users.push(newUser);
    localStorage.setItem('educonnect_users', JSON.stringify(users));
    
    // Auto-login
    loginUser(email, password, role);
}

// Login user
function loginUser(email, password, role) {
    const users = JSON.parse(localStorage.getItem('educonnect_users') || '[]');
    const user = users.find(u => u.email === email && u.role === role);
    
    if (!user) {
        showAlert('No user found with this email and role', 'error');
        return;
    }
    
    if (user.password !== password) {
        showAlert('Incorrect password', 'error');
        return;
    }
    
    // Create session
    const session = {
        userId: user.id,
        role: user.role,
        loggedInAt: new Date().toISOString()
    };
    
    localStorage.setItem('educonnect_session', JSON.stringify(session));
    
    // Redirect to dashboard
    const dashboardUrl = user.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
    window.location.href = dashboardUrl;
}

// Logout user
function handleLogout() {
    localStorage.removeItem('educonnect_session');
    window.location.href = 'index.html';
}

// Check if user is authenticated
function checkAuth() {
    const session = JSON.parse(localStorage.getItem('educonnect_session') || 'null');
    const currentPath = window.location.pathname;
    const isAuthPage = currentPath.includes('login.html') || currentPath.includes('index.html');
    
    if (!session && !isAuthPage) {
        // Not logged in, redirect to login
        window.location.href = 'login.html';
        return;
    }
    
    if (session && isAuthPage) {
        // Already logged in, redirect to appropriate dashboard
        const dashboardUrl = session.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
        window.location.href = dashboardUrl;
        return;
    }
    
    // Check if user is trying to access wrong dashboard
    if (session) {
        const isTeacherDashboard = currentPath.includes('teacher-dashboard.html');
        const isStudentDashboard = currentPath.includes('student-dashboard.html');
        
        if ((isTeacherDashboard && session.role !== 'teacher') || 
            (isStudentDashboard && session.role !== 'student')) {
            // Redirect to correct dashboard
            const correctDashboard = session.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
            window.location.href = correctDashboard;
        }
    }
}

// Load user data in dashboard
function loadUserData() {
    const session = JSON.parse(localStorage.getItem('educonnect_session') || 'null');
    if (!session) return;
    
    const users = JSON.parse(localStorage.getItem('educonnect_users') || '[]');
    const user = users.find(u => u.id === session.userId);
    
    if (user && document.querySelector('.user-name')) {
        document.querySelector('.user-name').textContent = user.name;
        
        // Update page title with user's name
        document.title = `${user.name}'s Dashboard - ${document.title}`;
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

// Show alert message
function showAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alert.style.position = 'fixed';
    alert.style.top = '20px';
    alert.style.left = '50%';
    alert.style.transform = 'translateX(-50%)';
    alert.style.padding = '12px 24px';
    alert.style.borderRadius = '6px';
    alert.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    alert.style.zIndex = '1000';
    alert.style.animation = 'slideIn 0.3s ease-out';
    alert.style.fontWeight = '500';
    
    // Style based on type
    if (type === 'error') {
        alert.style.backgroundColor = '#f8d7da';
        alert.style.color = '#721c24';
        alert.style.border = '1px solid #f5c6cb';
    } else if (type === 'success') {
        alert.style.backgroundColor = '#d4edda';
        alert.style.color = '#155724';
        alert.style.border = '1px solid #c3e6cb';
    } else {
        alert.style.backgroundColor = '#d1ecf1';
        alert.style.color = '#0c5460';
        alert.style.border = '1px solid #bee5eb';
    }
    
    document.body.appendChild(alert);
    
    // Remove alert after 5 seconds
    setTimeout(() => {
        alert.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            alert.remove();
        }, 300);
    }, 5000);
}

// Add some basic styles for alerts
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translate(-50%, -30px); opacity: 0; }
        to { transform: translate(-50%, 0); opacity: 1; }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;
document.head.appendChild(style);
