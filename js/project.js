// js/project.js
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Route Protection Logic
    const protectedRoutes = ['/pages/dashboard.html', '/pages/browse.html', '/pages/post-project.html', '/pages/profile.html'];
    const path = window.location.pathname;
    const isProtected = protectedRoutes.some(r => path.includes(r));
    
    let currentUser = null;

    // Check Auth Session
    try {
        const { data: { session }, error } = await window.supabaseClient.auth.getSession();
        if (session) {
            currentUser = session.user;
        }
    } catch(e) {
        console.warn('Supabase not fully configured yet.');
    }

    if (isProtected && !currentUser) {
        // Redirect to login if unauthenticated
        window.location.href = '/pages/login.html';
        return;
    }

    // 2. Mock Data and Matching System
    const browseContainer = document.getElementById('projects-container');
    const recommendedContainer = document.getElementById('recommended-projects');
    
    if (browseContainer || recommendedContainer) {
        const mockProjects = [
            { id: 1, title: 'AI Study Buddy', description: 'Looking for a dev with Python and React for AI app.', required_skills: ['React', 'Python', 'API'], team_size: 3, created_at: new Date() },
            { id: 2, title: 'Open Source E-Commerce', description: 'Building a Node.js e-commerce app.', required_skills: ['Node.js', 'PostgreSQL', 'Express'], team_size: 4, created_at: new Date() },
            { id: 3, title: 'Health Tracker UX', description: 'Need a designer for Figma mockups in health tech.', required_skills: ['UI/UX', 'Figma'], team_size: 2, created_at: new Date() },
            { id: 4, title: 'Mobile Game Unity', description: 'C# developer needed for unity mobile game.', required_skills: ['C#', 'Unity'], team_size: 3, created_at: new Date() }
        ];

        async function fetchProjects() {
            let projectsToRender = mockProjects;
            
            try {
                // Fetch projects from Supabase DB
                const { data, error } = await window.supabaseClient
                    .from('Projects')
                    .select('*')
                    .order('created_at', { ascending: false });

                // If no error and we got data, override mock data
                if (!error && data && data.length > 0) {
                    projectsToRender = data;
                }
            } catch (err) {
                console.log("Supabase db fetch error, defaulting to mock data for MVP demo.");
            }

            if (browseContainer) renderProjectsHTML(projectsToRender, browseContainer);
            if (recommendedContainer) {
                const recommended = await getRecommendedProjects(projectsToRender);
                if (recommended.length === 0) {
                    recommendedContainer.innerHTML = '<p class="text-muted p-3">No specific recommendations yet. Fill out your profile skills!</p>';
                } else {
                    renderProjectsHTML(recommended, recommendedContainer);
                }
            }
        }

        // Core MVP Feature: Matching Logic based on Profile and Skills
        async function getRecommendedProjects(projects) {
            if (!currentUser) return projects.slice(0, 2);

            try {
                // Fetch User Profile
                const { data: userProfile } = await window.supabaseClient
                    .from('Users')
                    .select('*')
                    .eq('id', currentUser.id)
                    .single();
                
                if (!userProfile) return projects.slice(0, 2);

                const userSkills = (userProfile.skills || []).map(s => s.toLowerCase());
                const userInterests = (userProfile.interests || '').toLowerCase();
                const userAvailability = userProfile.availability;

                const scoredProjects = projects.map(p => {
                    let score = 0;
                    const requiredSkills = (p.required_skills || []).map(s => s.toLowerCase());
                    
                    // Match Score Component 1: Matching Skills
                    requiredSkills.forEach(skill => {
                        if (userSkills.includes(skill)) score += 1; // +1 point for each matched skill
                    });

                    // Match Score Component 2: Interest Match
                    if (userInterests && p.description.toLowerCase().includes(userInterests)) {
                        score += 1; // +1 point if interest appears in description
                    }

                    // Match Score Component 3: Availability Bonus (Basic Check)
                    if (userAvailability && score > 0) {
                        score += 1; // Assume partial availability boost if already matching
                    }

                    return { ...p, _score: score };
                });

                // Filter out 0 scores if you strictly want recommendations, but for MVP keep top scores
                const validRecommendations = scoredProjects.filter(p => p._score > 0);
                validRecommendations.sort((a, b) => b._score - a._score);
                
                // Return top 2 recommendations
                return validRecommendations.length > 0 ? validRecommendations.slice(0, 2) : projects.slice(0, 2);
            } catch (e) {
                // Fallback to top 2 if no profile data
                return projects.slice(0, 2);
            }
        }

        function renderProjectsHTML(projects, container) {
            container.innerHTML = '';
            if (projects.length === 0) {
                container.innerHTML = '<div class="col-12"><p class="text-muted p-3 text-center w-100">No projects found.</p></div>';
                return;
            }
            projects.forEach(p => {
                const skills = p.required_skills || [];
                const skillsHtml = skills.map(s => `<span class="badge badge-skill me-1 mb-1">${s}</span>`).join('');
                
                // Show badge if it has a calculated match score
                const scoreBadge = (p._score !== undefined && p._score > 0) 
                    ? `<span class="badge bg-success mb-2 px-2 py-1"><i class="bi bi-star-fill me-1"></i> Match Score: ${p._score}</span>` 
                    : '';
                
                const card = `
                    <div class="col-md-6 col-lg-4 mb-4">
                        <div class="card hover-lift h-100 p-4 border-0 shadow-sm d-flex flex-column bg-white rounded-4">
                            <h5 class="card-title text-secondary fw-bold mb-1" style="font-family: 'Outfit', sans-serif;">${p.title}</h5>
                            <div class="mb-2">${scoreBadge}</div>
                            <p class="card-text text-muted flex-grow-1 mt-2" style="font-size: 0.95rem; line-height: 1.6;">${p.description}</p>
                            
                            <div class="mb-4 mt-auto">
                                <h6 class="small fw-bold text-uppercase text-secondary mb-2 opacity-50"><i class="bi bi-stack me-1"></i>Required Sandbox</h6>
                                <div class="d-flex flex-wrap gap-2">${skillsHtml}</div>
                            </div>
                            
                            <hr class="text-muted opacity-10 my-0 mb-3">
                            
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="small fw-bold text-muted"><i class="bi bi-people-fill text-primary me-1"></i> Team: ${p.team_size}</span>
                                <button class="btn btn-primary px-4 py-2 rounded-pill fw-bold shadow-sm" onclick="alert('Algorithm triggered: Join request sent!')">Join</button>
                            </div>
                        </div>
                    </div>
                `;
                container.innerHTML += card;
            });
        }

        fetchProjects();
    }

    // 3. Post a Project Logic
    const postForm = document.getElementById('post-project-form');
    if (postForm && currentUser) {
        postForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = postForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Posting...';

            const title = document.getElementById('title').value;
            const description = document.getElementById('description').value;
            const skillsInput = document.getElementById('skills').value;
            const teamSize = document.getElementById('team_size').value;
            
            const required_skills = skillsInput.split(',').map(s => s.trim()).filter(Boolean);

            try {
                // Store in Supabase
                const { error } = await window.supabaseClient
                    .from('Projects')
                    .insert([{ 
                        title, 
                        description, 
                        required_skills, 
                        team_size: parseInt(teamSize), 
                        created_by: currentUser.id 
                    }]);

                if (error) {
                    console.warn("Supabase insert error. (Perhaps DB table 'Projects' is not set up).", error.message);
                    alert('Project Posted! (Mock message - Create Supabase tables to persist data)');
                } else {
                    alert('Project Posted Successfully!');
                }
                window.location.href = '/pages/browse.html';
            } catch (err) {
                alert('Error posting project.');
                console.error(err);
                submitBtn.disabled = false;
                submitBtn.textContent = 'Publish Project';
            }
        });
    }

    // 4. Profile Management Logic
    const profileForm = document.getElementById('profile-form');
    if (profileForm && currentUser) {
        // Load initial profile details
        async function loadProfile() {
            try {
                const { data, error } = await window.supabaseClient
                    .from('Users')
                    .select('*')
                    .eq('id', currentUser.id)
                    .single();
                
                if (data) {
                    document.getElementById('name').value = data.name || '';
                    document.getElementById('profile-skills').value = (data.skills || []).join(', ');
                    document.getElementById('interests').value = data.interests || '';
                    document.getElementById('bio').value = data.bio || '';
                    document.getElementById('availability').value = data.availability || 'Part-time';
                    updateProfileSummary(data);
                }
            } catch(e) {
                console.log('Using default empty profile state.');
            }
        }

        function updateProfileSummary(data) {
            const summary = document.getElementById('profile-summary');
            if (summary && data.name) {
                const skillsHtml = (data.skills || []).map(s => `<span class="badge badge-skill me-1 mb-1">${s}</span>`).join('');
                summary.innerHTML = `
                    <div class="d-flex align-items-center mb-4 pb-3 border-bottom">
                        <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3 shadow-sm" style="width: 55px; height: 55px; font-size: 1.6rem; font-weight: 800; font-family: 'Outfit';">
                            ${data.name.charAt(0).toUpperCase()}
                        </div>
                        <div class="text-start">
                            <h5 class="fw-bold text-secondary mb-0" style="font-family: 'Outfit';">${data.name}</h5>
                            <small class="text-muted"><i class="bi bi-envelope-check-fill text-primary me-1 opacity-75"></i>${currentUser.email}</small>
                        </div>
                    </div>
                    <div class="text-start ps-2 border-start border-3 border-primary mb-4 bg-light p-3 rounded-end">
                        <p class="text-muted small mb-0 lh-lg fst-italic">"${data.bio || 'Developer compiling bio data...'}"</p>
                    </div>
                    <div class="mb-4 text-start">
                        <strong class="d-block mb-2 text-secondary small text-uppercase fw-bold"><i class="bi bi-code-square text-primary me-2"></i>Verified Array</strong>
                        <div class="d-flex flex-wrap gap-2">${skillsHtml}</div>
                    </div>
                    <div class="mb-1 text-start"><small class="fw-bold text-secondary text-uppercase"><i class="bi bi-calendar-check text-primary me-2"></i>Availability:</small> <div class="badge bg-secondary rounded-pill ms-2 px-3 py-2 shadow-sm">${data.availability || 'N/A'}</div></div>
                `;
            }
        }

        loadProfile();

        // Save Profile Edits
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = profileForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving...';

            const name = document.getElementById('name').value;
            const skillsStr = document.getElementById('profile-skills').value;
            const interests = document.getElementById('interests').value;
            const bio = document.getElementById('bio').value;
            const availability = document.getElementById('availability').value;
            
            const skills = skillsStr.split(',').map(s => s.trim()).filter(Boolean);

            try {
                // Upsert to Supabase
                const { error } = await window.supabaseClient
                    .from('Users')
                    .upsert({ 
                        id: currentUser.id, // Must be primary key 
                        email: currentUser.email, 
                        name, 
                        skills, 
                        interests, 
                        bio, 
                        availability 
                    });

                if (error) {
                    console.warn("Supabase update error (Perhaps DB table 'Users' is missed).", error.message);
                    alert('Profile updated! (Mock save - Setup DB Tables to persist)');
                } else {
                    alert('Profile updated successfully!');
                }
                updateProfileSummary({ name, skills, bio, availability });
            } catch (err) { 
                console.error(err);
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Save Profile';
            }
        });
    }
});
