// js/auth.js
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    // Handle Signup
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorMsg = document.getElementById('error-msg');
            const submitBtn = signupForm.querySelector('button[type="submit"]');

            errorMsg.classList.add('d-none');
            
            // Basic Frontend Validation
            if (!email.includes('@')) {
                errorMsg.textContent = 'Please enter a valid email containing "@".';
                errorMsg.classList.remove('d-none');
                return;
            }
            if (password.length < 6) {
                errorMsg.textContent = 'Password must be at least 6 characters long.';
                errorMsg.classList.remove('d-none');
                return;
            }

            // Processing UI state
            submitBtn.disabled = true;
            submitBtn.textContent = 'Signing up...';

            try {
                // Call Supabase Auth API
                const { data, error } = await window.supabaseClient.auth.signUp({
                    email,
                    password,
                });

                if (error) throw error;
                
                alert('Signup successful! Please check your email for confirmation or login.');
                window.location.href = '/pages/login.html';
            } catch (error) {
                errorMsg.textContent = error.message;
                errorMsg.classList.remove('d-none');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Sign Up';
            }
        });
    }

    // Handle Login
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorMsg = document.getElementById('error-msg');
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            
            errorMsg.classList.add('d-none');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Logging in...';

            try {
                // Call Supabase Auth API
                const { data, error } = await window.supabaseClient.auth.signInWithPassword({
                    email,
                    password,
                });

                if (error) throw error;
                
                // Redirect on success
                window.location.href = '/pages/dashboard.html';
            } catch (error) {
                errorMsg.textContent = error.message;
                errorMsg.classList.remove('d-none');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Login';
            }
        });
    }
});
