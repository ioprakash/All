# Robust Login Dashboard

A secure, role-based login dashboard with four user roles: Super User, Admin, User, and Guest.

## Features

- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Role-Based Access Control**: Four distinct user roles with different permissions
- **Rate Limiting**: Protection against brute force attacks
- **Responsive Design**: Works on desktop and mobile devices
- **User Management**: Super users and admins can manage other users
- **Real-time Dashboard**: Role-specific dashboard content

## User Roles

### Super User
- Full system access
- User management (create, update, delete users)
- System configuration
- Access to all reports and statistics

### Admin
- User management (limited)
- Content management
- Reports and analytics
- System settings

### User
- View and update own profile
- Access to basic reports
- Standard user features

### Guest
- Limited read-only access
- View public content only
- Restricted permissions

## Setup Instructions

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Start the Server**
   ```bash
   python app.py
   ```

3. **Access the Application**
   Open your browser and go to: `http://localhost:3000`

## Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Super User | superuser | super123 |
| Admin | admin | admin123 |
| User | user | user123 |
| Guest | guest | guest123 |

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `GET /api/profile` - Get user profile (authenticated)

### User Management
- `GET /api/users` - Get all users (admin/superuser only)
- `POST /api/users` - Create new user (superuser only)
- `PUT /api/users/:id` - Update user (admin/superuser only)

### Dashboard
- `GET /api/dashboard` - Get role-specific dashboard data

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting on login attempts
- Role-based access control
- Input validation
- CORS protection

## File Structure

```
login_page/
├── app.py             # Flask server with authentication
├── requirements.txt   # Python dependencies
├── users.json         # User database (auto-generated)
├── public/
│   ├── index.html     # Main HTML file
│   ├── styles.css     # Styling
│   └── script.js      # Frontend JavaScript
└── README.md          # This file
```

## Customization

### Adding New Roles
1. Update the role validation in `server.js`
2. Add role-specific dashboard data in the `/api/dashboard` endpoint
3. Update the frontend CSS for role-specific styling

### Database Migration
The current implementation uses a JSON file for simplicity. To migrate to a real database:
1. Replace `loadUsers()` and `saveUsers()` functions
2. Update user operations to use your database queries
3. Add proper database connection and error handling

### Security Enhancements
- Change the JWT_SECRET in production
- Implement password complexity requirements
- Add email verification
- Implement session management
- Add audit logging

## Production Deployment

1. Set environment variables:
   ```bash
   export JWT_SECRET="your-secure-secret-key"
   export NODE_ENV="production"
   ```

2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "login-dashboard"
   ```

3. Set up reverse proxy with Nginx for HTTPS

## License

MIT License - Feel free to use and modify as needed.