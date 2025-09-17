# Production Role-Based Dashboard

Enterprise-grade login dashboard with comprehensive security, monitoring, and deployment features.

## 🚀 Quick Start

### Development
```bash
# Install dependencies
npm install
cd client && npm install && cd ..

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Start MongoDB (or use Docker)
docker run -d -p 27017:27017 --name mongo mongo:6

# Seed database
node scripts/seed.js

# Start development servers
npm run dev
```

### Production (Docker)
```bash
# Build and deploy
docker-compose up -d

# Seed database
docker exec dashboard-app node scripts/seed.js
```

## 🔐 Demo Accounts

**Production accounts (strong passwords):**
- **superuser** / SuperUser123!
- **admin** / Admin123!
- **user** / User123!
- **guest** / Guest123!

## 🛡️ Security Features

### Authentication & Authorization
- JWT access tokens (15min) + refresh tokens (7d)
- Bcrypt password hashing (12 rounds)
- Role-based access control (RBAC)
- Account lockout protection
- Session management

### Security Headers & Protection
- Helmet.js security headers
- CORS configuration
- Rate limiting (API: 100/15min, Auth: 5/15min)
- Input validation & sanitization
- XSS protection
- CSRF protection

### Infrastructure Security
- Docker containerization
- Non-root user execution
- Health checks
- SSL/TLS termination
- Nginx reverse proxy

## 📊 Monitoring & Logging

- Winston structured logging
- Request/response logging
- Error tracking
- Performance monitoring
- Security event logging

## 🏗️ Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Nginx     │────│   Node.js   │────│  MongoDB    │
│ (Reverse    │    │  (Express)  │    │ (Database)  │
│  Proxy)     │    │             │    │             │
└─────────────┘    └─────────────┘    └─────────────┘
```

## 🔧 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User authentication
- `POST /api/refresh` - Token refresh
- `POST /api/logout` - User logout

### Protected Routes
- `GET /api/profile` - User profile (authenticated)
- `GET /api/admin` - Admin data (admin+ only)
- `GET /api/superuser` - Superuser data (superuser only)

## 👥 Role Permissions

| Role      | Permissions                    | Access Level |
|-----------|--------------------------------|--------------|
| superuser | read, write, delete, admin, manage_users | Full system access |
| admin     | read, write, delete, admin     | Administrative access |
| user      | read, write                    | Standard user access |
| guest     | read                           | Read-only access |

## 🚀 Deployment Options

### Docker (Recommended)
```bash
docker-compose up -d
```

### AWS ECS/Fargate
- ECR for container registry
- Application Load Balancer
- MongoDB Atlas
- CloudWatch monitoring

### Kubernetes
```bash
kubectl apply -f k8s/
```

### Traditional VPS
- PM2 process manager
- Nginx reverse proxy
- MongoDB replica set
- Let's Encrypt SSL

## 📈 Performance Features

- Gzip compression
- Static file caching
- Database indexing
- Connection pooling
- Graceful shutdowns

## 🔍 Environment Variables

```bash
NODE_ENV=production
PORT=3002
JWT_SECRET=your-256-bit-secret
REFRESH_TOKEN_SECRET=your-refresh-secret
MONGODB_URI=mongodb://localhost:27017/dashboard
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

## 📋 Production Checklist

- [ ] Generate secure JWT secrets
- [ ] Configure MongoDB with authentication
- [ ] Set up SSL certificates
- [ ] Configure rate limiting
- [ ] Set up monitoring/alerting
- [ ] Configure backups
- [ ] Security audit
- [ ] Load testing
- [ ] Documentation review

## 🛠️ Development

### Tech Stack
- **Frontend**: React 18, Axios, CSS3
- **Backend**: Node.js, Express, JWT
- **Database**: MongoDB, Mongoose
- **Security**: Helmet, bcrypt, express-validator
- **Infrastructure**: Docker, Nginx

### Scripts
```bash
npm run dev          # Development mode
npm run build        # Build production
npm start            # Production mode
npm run server:dev   # Server only (dev)
```

## 📚 Documentation

- [Deployment Guide](DEPLOYMENT.md) - Production deployment instructions
- [API Documentation](API.md) - Detailed API reference
- [Security Guide](SECURITY.md) - Security best practices

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License - see LICENSE file for details
