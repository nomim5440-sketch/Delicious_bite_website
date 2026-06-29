// Get form elements
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const showSignupBtn = document.getElementById('showSignup');
const showLoginBtn = document.getElementById('showLogin');

// Switch between login and signup forms
showSignupBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    clearMessages();
});

showLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    clearMessages();
});

// Handle Signup
document.getElementById('signupFormElement').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const errorMsg = document.getElementById('signupError');
    const successMsg = document.getElementById('signupSuccess');

    // Clear previous messages
    errorMsg.classList.remove('show');
    successMsg.classList.remove('show');

    // Validation
    if (password !== confirmPassword) {
        showError(errorMsg, 'Passwords do not match!');
        return;
    }

    if (password.length < 6) {
        showError(errorMsg, 'Password must be at least 6 characters!');
        return;
    }

    // Get existing users from localStorage
    let users = JSON.parse(localStorage.getItem('users')) || [];

    // Check if email already exists
    const userExists = users.some(user => user.email === email);

    if (userExists) {
        showError(errorMsg, 'Email already registered! Please login.');
        return;
    }

    // Create new user object
    const newUser = {
        name: name,
        email: email,
        password: password, // In production, you should hash this!
        createdAt: new Date().toISOString()
    };

    // Add user to array
    users.push(newUser);

    // Save to localStorage
    localStorage.setItem('users', JSON.stringify(users));

    // Show success message
    successMsg.textContent = 'Account created successfully! Please login.';
    successMsg.classList.add('show');

    // Clear form
    document.getElementById('signupFormElement').reset();

    // Redirect to login after 2 seconds
    setTimeout(() => {
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        clearMessages();
    }, 2000);
});

// Handle Login
document.getElementById('loginFormElement').addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorMsg = document.getElementById('loginError');

    // Clear previous messages
    errorMsg.classList.remove('show');

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];

    // Find user with matching email and password
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        showError(errorMsg, 'Invalid email or password!');
        return;
    }

    // Send credentials to local server
    fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: email, password: password })
    })
        .catch(err => console.error('Error logging to server:', err)); // Non-blocking

    // Store logged in user (keep existing functionality for frontend state)
    localStorage.setItem('currentUser', JSON.stringify({
        name: user.name,
        email: user.email,
        loginTime: new Date().toISOString()
    }));

    // Show success and redirect
    errorMsg.style.color = '#4ecca3';
    errorMsg.textContent = 'Login successful! Redirecting...';
    errorMsg.classList.add('show');

    // Redirect to main page after 1 second
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
});

// Helper function to show error messages
function showError(element, message) {
    element.textContent = message;
    element.classList.add('show');
}

// Clear all messages
function clearMessages() {
    document.getElementById('loginError').classList.remove('show');
    document.getElementById('signupError').classList.remove('show');
    document.getElementById('signupSuccess').classList.remove('show');
}

// Check if user is already logged in (remove auto-redirect)
window.addEventListener('load', () => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        // Show a message instead of auto-redirect
        const user = JSON.parse(currentUser);
        if (confirm(`You are already logged in as ${user.name}. Do you want to go to home page?`)) {
            window.location.href = 'index.html';
        }
    }
});
