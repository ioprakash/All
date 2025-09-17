class LoginDashboard {
    constructor() {
        this.token = localStorage.getItem('token');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
        this.init();
    }

    init() {
        this.bindEvents();
        if (this.token && this.user) {
            this.showDashboard();
        } else {
            this.showLogin();
        }
    }

    bindEvents() {
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());
    }

    setupSidebar() {
        // Hide role-specific menu items
        const adminItems = document.querySelectorAll('.admin-only');
        const superuserItems = document.querySelectorAll('.superuser-only');
        
        adminItems.forEach(item => {
            item.style.display = ['superuser', 'admin'].includes(this.user.role) ? 'flex' : 'none';
        });
        
        superuserItems.forEach(item => {
            item.style.display = this.user.role === 'superuser' ? 'flex' : 'none';
        });
        
        // Handle menu item clicks
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                
                const page = item.dataset.page;
                this.loadPage(page);
            });
        });
    }

    async loadPage(page) {
        switch(page) {
            case 'overview':
                const dashboardData = await this.fetchDashboardData();
                this.renderOverview(dashboardData);
                break;
            case 'profile':
                this.renderProfile();
                break;
            case 'users':
                await this.renderUserManagement();
                break;
            case 'reports':
                this.renderReports();
                break;
            case 'security':
                this.renderSecurity();
                break;
            case 'settings':
                this.renderSettings();
                break;
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('authError');

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (response.ok) {
                this.token = data.token;
                this.user = data.user;
                localStorage.setItem('token', this.token);
                localStorage.setItem('user', JSON.stringify(this.user));
                this.showDashboard();
                errorDiv.textContent = '';
            } else {
                errorDiv.textContent = data.error || 'Login failed';
            }
        } catch (error) {
            errorDiv.textContent = 'Network error. Please try again.';
        }
    }

    handleLogout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.showLogin();
    }

    showLogin() {
        document.getElementById('loginContainer').classList.remove('hidden');
        document.getElementById('dashboardContainer').classList.add('hidden');
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    }

    async showDashboard() {
        document.getElementById('loginContainer').classList.add('hidden');
        document.getElementById('dashboardContainer').classList.remove('hidden');
        
        document.getElementById('userInfo').textContent = `${this.user.username} (${this.user.role})`;
        
        this.setupSidebar();
        
        try {
            const dashboardData = await this.fetchDashboardData();
            this.renderDashboard(dashboardData);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
            this.handleLogout();
        }
    }

    async fetchDashboardData() {
        const response = await fetch('/api/dashboard', {
            headers: {
                'Authorization': `Bearer ${this.token}`,
            },
        });

        if (!response.ok) {
            throw new Error('Failed to fetch dashboard data');
        }

        return response.json();
    }

    async renderDashboard(data) {
        document.getElementById('dashboardTitle').textContent = data.title;
        this.renderOverview(data);
    }

    renderOverview(data) {
        const content = document.getElementById('dashboardContent');
        content.innerHTML = '';

        // Welcome card
        const welcomeCard = this.createCard('<i class="fas fa-home"></i> Welcome', `
            <p>Welcome to your ${this.user.role} dashboard!</p>
            <p>You are logged in as: <strong>${this.user.username}</strong></p>
            <p>Email: <strong>${this.user.email}</strong></p>
        `);
        content.appendChild(welcomeCard);

        // Permissions card
        const permissionsCard = this.createCard('<i class="fas fa-key"></i> Your Permissions', `
            <ul class="permissions-list">
                ${data.permissions.map(permission => `<li>${permission}</li>`).join('')}
            </ul>
        `);
        content.appendChild(permissionsCard);

        // Stats card
        if (data.stats) {
            const statsHtml = Object.entries(data.stats).map(([key, value]) => `
                <div class="stat-item">
                    <div class="stat-value">${value}</div>
                    <div class="stat-label">${this.formatStatLabel(key)}</div>
                </div>
            `).join('');

            const statsCard = this.createCard('<i class="fas fa-chart-line"></i> Statistics', `
                <div class="stats-grid">
                    ${statsHtml}
                </div>
            `);
            content.appendChild(statsCard);
        }
    }

    renderProfile() {
        const content = document.getElementById('dashboardContent');
        content.innerHTML = '';
        
        const profileCard = this.createCard('<i class="fas fa-user"></i> Profile Information', `
            <div style="display: grid; gap: 15px;">
                <div><strong>Username:</strong> ${this.user.username}</div>
                <div><strong>Role:</strong> <span class="role-badge ${this.user.role}">${this.user.role}</span></div>
                <div><strong>Email:</strong> ${this.user.email}</div>
                <div><strong>Status:</strong> <span class="status-active">Active</span></div>
            </div>
        `);
        content.appendChild(profileCard);
    }

    renderReports() {
        const content = document.getElementById('dashboardContent');
        content.innerHTML = '';
        
        const reportsCard = this.createCard('<i class="fas fa-chart-bar"></i> Reports & Analytics', `
            <p>Reports and analytics will be available here based on your role permissions.</p>
            <div class="stats-grid" style="margin-top: 20px;">
                <div class="stat-item">
                    <div class="stat-value">24</div>
                    <div class="stat-label">This Month</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">156</div>
                    <div class="stat-label">Total Reports</div>
                </div>
            </div>
        `);
        content.appendChild(reportsCard);
    }

    renderSecurity() {
        const content = document.getElementById('dashboardContent');
        content.innerHTML = '';
        
        const passwordCard = this.createCard('<i class="fas fa-key"></i> Change Password', `
            <form id="passwordChangeForm">
                <div class="form-group">
                    <label>Current Password</label>
                    <input type="password" id="currentPassword" required>
                </div>
                <div class="form-group">
                    <label>New Password</label>
                    <input type="password" id="newPassword" required>
                </div>
                <div class="form-group">
                    <label>Confirm New Password</label>
                    <input type="password" id="confirmPassword" required>
                </div>
                <button type="submit" class="btn-primary">
                    <i class="fas fa-save"></i> Change Password
                </button>
            </form>
            <div id="passwordError" class="error-message hidden"></div>
        `);
        content.appendChild(passwordCard);
        
        document.getElementById('passwordChangeForm').addEventListener('submit', (e) => this.handlePasswordChange(e));
    }

    async handlePasswordChange(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const errorDiv = document.getElementById('passwordError');
        
        if (newPassword !== confirmPassword) {
            errorDiv.textContent = 'New passwords do not match';
            errorDiv.classList.remove('hidden');
            return;
        }
        
        errorDiv.classList.add('hidden');
        
        try {
            const response = await fetch('/api/change-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`,
                },
                body: JSON.stringify({ currentPassword, newPassword }),
            });

            const data = await response.json();

            if (response.ok) {
                errorDiv.innerHTML = '<div style="color: var(--success); background: rgba(16, 185, 129, 0.1); border-color: rgba(16, 185, 129, 0.2);">Password changed successfully!</div>';
                errorDiv.classList.remove('hidden');
                document.getElementById('passwordChangeForm').reset();
                setTimeout(() => errorDiv.classList.add('hidden'), 3000);
            } else {
                errorDiv.textContent = data.error || 'Password change failed';
                errorDiv.classList.remove('hidden');
            }
        } catch (error) {
            errorDiv.textContent = 'Network error. Please try again.';
        }
    }

    renderSettings() {
        const content = document.getElementById('dashboardContent');
        content.innerHTML = '';
        
        const settingsCard = this.createCard('<i class="fas fa-cog"></i> System Settings', `
            <p>System configuration and settings management.</p>
            <div style="margin-top: 20px;">
                <div style="padding: 15px; background: rgba(16, 185, 129, 0.1); border-radius: 8px; margin: 10px 0;">
                    <strong>Security Settings</strong><br>
                    <small>Manage authentication and access controls</small>
                </div>
                <div style="padding: 15px; background: rgba(16, 185, 129, 0.1); border-radius: 8px; margin: 10px 0;">
                    <strong>System Configuration</strong><br>
                    <small>Configure system-wide settings</small>
                </div>
            </div>
        `);
        content.appendChild(settingsCard);
    }

    async renderUserManagement() {
        const content = document.getElementById('dashboardContent');
        content.innerHTML = '';
        
        try {
            const response = await fetch('/api/users', {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                },
            });

            if (response.ok) {
                const users = await response.json();
                const userManagementCard = this.createCard('<i class="fas fa-users"></i> User Management', `
                    <table class="user-table">
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Role</th>
                                <th>Email</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users.map(user => `
                                <tr>
                                    <td>${user.username}</td>
                                    <td><span class="role-badge ${user.role}">${user.role}</span></td>
                                    <td>${user.email}</td>
                                    <td class="${user.active ? 'status-active' : 'status-inactive'}">
                                        ${user.active ? 'Active' : 'Inactive'}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `);
                
                content.appendChild(userManagementCard);
            }
        } catch (error) {
            console.error('Failed to load users:', error);
        }
    }

    createCard(title, content) {
        const card = document.createElement('div');
        card.className = 'dashboard-card';
        card.innerHTML = `
            <h3>${title}</h3>
            ${content}
        `;
        return card;
    }

    async resetPassword(userId) {
        if (!confirm('Reset password to "password123"?')) return;
        
        try {
            const response = await fetch(`/api/users/${userId}/reset-password`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ newPassword: 'password123' })
            });
            
            if (response.ok) {
                alert('Password reset to "password123"');
            }
        } catch (error) {
            alert('Failed to reset password');
        }
    }
    
    async toggleStatus(userId) {
        try {
            const response = await fetch(`/api/users/${userId}/toggle-status`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            if (response.ok) {
                this.renderUserManagement();
            }
        } catch (error) {
            alert('Failed to update user status');
        }
    }

    formatStatLabel(key) {
        return key.replace(/([A-Z])/g, ' $1')
                 .replace(/^./, str => str.toUpperCase())
                 .replace(/([a-z])([A-Z])/g, '$1 $2');
    }
}

// Initialize the application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new LoginDashboard();
});