const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Rate limiting
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: { error: 'Too many login attempts, please try again later.' }
});

// Load users from JSON file
const loadUsers = () => {
  try {
    const data = fs.readFileSync('users.json', 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Save users to JSON file
const saveUsers = (users) => {
  fs.writeFileSync('users.json', JSON.stringify(users, null, 2));
};

// Initialize default users if file doesn't exist
const initializeUsers = async () => {
  const users = loadUsers();
  if (users.length === 0) {
    const defaultUsers = [
      {
        id: 1,
        username: 'superuser',
        password: await bcrypt.hash('super123', 10),
        role: 'superuser',
        email: 'super@example.com',
        active: true
      },
      {
        id: 2,
        username: 'admin',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin',
        email: 'admin@example.com',
        active: true
      },
      {
        id: 3,
        username: 'user',
        password: await bcrypt.hash('user123', 10),
        role: 'user',
        email: 'user@example.com',
        active: true
      },
      {
        id: 4,
        username: 'guest',
        password: await bcrypt.hash('guest123', 10),
        role: 'guest',
        email: 'guest@example.com',
        active: true
      }
    ];
    saveUsers(defaultUsers);
  }
};

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Role-based access control
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// Routes
app.post('/api/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const users = loadUsers();
  const user = users.find(u => u.username === username && u.active);

  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      email: user.email
    }
  });
});

app.get('/api/profile', authenticateToken, (req, res) => {
  const users = loadUsers();
  const user = users.find(u => u.id === req.user.id);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    username: user.username,
    role: user.role,
    email: user.email
  });
});

// Super user and admin routes
app.get('/api/users', authenticateToken, requireRole(['superuser', 'admin']), (req, res) => {
  const users = loadUsers();
  const safeUsers = users.map(u => ({
    id: u.id,
    username: u.username,
    role: u.role,
    email: u.email,
    active: u.active
  }));
  res.json(safeUsers);
});

app.post('/api/users', authenticateToken, requireRole(['superuser']), async (req, res) => {
  const { username, password, role = 'guest', email } = req.body;
  
  if (!username || !password || !email) {
    return res.status(400).json({ error: 'Username, password, and email required' });
  }

  const users = loadUsers();
  
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ error: 'Username already exists' });
  }

  const newUser = {
    id: Math.max(...users.map(u => u.id), 0) + 1,
    username,
    password: await bcrypt.hash(password, 10),
    role,
    email,
    active: true
  };

  users.push(newUser);
  saveUsers(users);

  res.status(201).json({ message: 'User created successfully' });
});

app.put('/api/users/:id', authenticateToken, requireRole(['superuser', 'admin']), async (req, res) => {
  const userId = parseInt(req.params.id);
  const { username, email, role, active } = req.body;
  
  const users = loadUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (username) users[userIndex].username = username;
  if (email) users[userIndex].email = email;
  if (role) users[userIndex].role = role;
  if (typeof active === 'boolean') users[userIndex].active = active;
  
  saveUsers(users);
  res.json({ message: 'User updated successfully' });
});

// Change password endpoint
app.post('/api/change-password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new password required' });
  }

  const users = loadUsers();
  const userIndex = users.findIndex(u => u.id === req.user.id);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const user = users[userIndex];
  
  if (!await bcrypt.compare(currentPassword, user.password)) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }

  users[userIndex].password = await bcrypt.hash(newPassword, 10);
  saveUsers(users);
  
  res.json({ message: 'Password changed successfully' });
});

// Dashboard data based on role
app.get('/api/dashboard', authenticateToken, (req, res) => {
  const role = req.user.role;
  
  const dashboardData = {
    superuser: {
      title: 'Super User Dashboard',
      permissions: ['Full System Access', 'User Management', 'System Configuration', 'All Reports'],
      stats: { totalUsers: loadUsers().length, activeUsers: loadUsers().filter(u => u.active).length }
    },
    admin: {
      title: 'Admin Dashboard',
      permissions: ['User Management', 'Content Management', 'Reports', 'Settings'],
      stats: { managedUsers: loadUsers().filter(u => u.role !== 'superuser').length }
    },
    user: {
      title: 'User Dashboard',
      permissions: ['View Profile', 'Update Profile', 'Basic Reports'],
      stats: { profileComplete: true }
    },
    guest: {
      title: 'Guest Dashboard',
      permissions: ['View Public Content', 'Limited Access'],
      stats: { accessLevel: 'Limited' }
    }
  };

  res.json(dashboardData[role] || dashboardData.guest);
});

// Initialize and start server
initializeUsers().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Default credentials:');
    console.log('Super User: superuser/super123');
    console.log('Admin: admin/admin123');
    console.log('User: user/user123');
    console.log('Guest: guest/guest123');
  });
});