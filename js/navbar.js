// js/navbar.js
document.addEventListener('DOMContentLoaded', () => {
    const navbarContainer = document.getElementById('navbar-container');
    if (!navbarContainer) return;

    // Render the dynamic navbar based on Authentication State
    const renderNavbar = async () => {
        let isLoggedIn = false;
        
        try {
            const { data: { session }, error } = await window.supabaseClient.auth.getSession();
            if (!error && session) {
                isLoggedIn = true;
            }
        } catch (err) {
            console.warn("Supabase auth not fully initialized, defaulting to logged out state.");
        }
        
        // Find current page to set active link styling
        const currentPath = window.location.pathname;
        const isActive = (path) => currentPath.includes(path) ? 'active' : '';

        // Generate Links
        let navLinks = '';
        if (isLoggedIn) {
            navLinks = `
                <li class="nav-item mx-1">
                    <a class="nav-link ${isActive('dashboard')}" href="/pages/dashboard.html">Dashboard</a>
                </li>
                <li class="nav-item mx-1">
                    <a class="nav-link ${isActive('browse')}" href="/pages/browse.html">Browse Projects</a>
                </li>
                <li class="nav-item mx-1">
                    <a class="nav-link ${isActive('post-project')}" href="/pages/post-project.html">Post Project</a>
                </li>
                <li class="nav-item mx-1">
                    <a class="nav-link ${isActive('profile')}" href="/pages/profile.html">Profile</a>
                </li>
                <li class="nav-item ms-lg-4 d-flex align-items-center mt-3 mt-lg-0">
                    <button id="logout-btn" class="btn btn-outline-danger btn-sm rounded-pill px-4 fw-bold shadow-sm">Logout</button>
                </li>
            `;
        } else {
            navLinks = `
                <li class="nav-item mx-1">
                    <a class="nav-link ${isActive('login')}" href="/pages/login.html">Login</a>
                </li>
                <li class="nav-item ms-lg-3 mt-3 mt-lg-0">
                    <a class="btn btn-primary rounded-pill px-4 shadow-sm" href="/pages/signup.html">Get Started <i class="bi bi-arrow-right ms-1"></i></a>
                </li>
            `;
        }

        // Inject Navbar HTML - Light minimal design
        navbarContainer.innerHTML = `
            <nav class="navbar navbar-expand-lg fixed-top shadow-sm py-3">
                <div class="container">
                    <a class="navbar-brand d-flex align-items-center" href="/">
                        <div class="bg-primary text-white rounded p-2 me-2 d-flex align-items-center justify-content-center" style="width: 35px; height: 35px;">
                            <i class="bi bi-rocket-takeoff-fill fs-5"></i>
                        </div>
                        Skill<span>Sync</span>
                    </a>
                    <button class="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                        <i class="bi bi-list fs-2 text-secondary"></i>
                    </button>
                    <div class="collapse navbar-collapse" id="navbarNav">
                        <ul class="navbar-nav ms-auto align-items-lg-center">
                            ${navLinks}
                        </ul>
                    </div>
                </div>
            </nav>
        `;

        // Attach Logout Event Listener
        if (isLoggedIn) {
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', async () => {
                    await window.supabaseClient.auth.signOut();
                    window.location.href = '/pages/login.html';
                });
            }
        }
    };

    renderNavbar();
});
