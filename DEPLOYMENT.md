# Production Deployment Guide

## Security Checklist

### Environment Variables
```bash
# Required production environment variables
NODE_ENV=production
PORT=3002
JWT_SECRET=your-256-bit-secret-key
REFRESH_TOKEN_SECRET=your-256-bit-refresh-secret
MONGODB_URI=mongodb://username:password@host:port/database
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

### Generate Secure Secrets
```bash
# Generate JWT secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Docker Deployment

### 1. Build and Run
```bash
# Build the application
docker build -t dashboard-app .

# Run with Docker Compose
docker-compose up -d

# Seed the database
docker exec dashboard-app node scripts/seed.js
```

### 2. SSL/HTTPS Setup
```bash
# Generate SSL certificates (Let's Encrypt recommended)
certbot certonly --webroot -w /var/www/html -d yourdomain.com

# Copy certificates to ssl directory
cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ./ssl/cert.pem
cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ./ssl/key.pem

# Update nginx.conf to enable HTTPS
```

## AWS Deployment

### 1. ECS with Fargate
```bash
# Build and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com
docker build -t dashboard-app .
docker tag dashboard-app:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/dashboard-app:latest
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/dashboard-app:latest
```

### 2. Application Load Balancer
- Configure ALB with SSL termination
- Set up health checks on `/api/profile`
- Configure security groups

### 3. MongoDB Atlas
```bash
# Use MongoDB Atlas for managed database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dashboard?retryWrites=true&w=majority
```

## Kubernetes Deployment

### 1. Create Kubernetes manifests
```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: dashboard-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: dashboard-app
  template:
    metadata:
      labels:
        app: dashboard-app
    spec:
      containers:
      - name: dashboard-app
        image: dashboard-app:latest
        ports:
        - containerPort: 3002
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: dashboard-secrets
              key: mongodb-uri
```

### 2. Deploy
```bash
kubectl apply -f k8s/
kubectl create secret generic dashboard-secrets --from-literal=mongodb-uri="your-connection-string"
```

## Monitoring & Logging

### 1. Application Monitoring
- Use Winston for structured logging
- Implement health checks
- Monitor memory usage and response times

### 2. Security Monitoring
- Monitor failed login attempts
- Set up alerts for suspicious activity
- Regular security audits

### 3. Database Monitoring
- Monitor connection pool
- Set up backup strategies
- Monitor query performance

## Performance Optimization

### 1. Caching
```javascript
// Add Redis for session storage
const redis = require('redis');
const client = redis.createClient(process.env.REDIS_URL);
```

### 2. Database Indexing
```javascript
// Add indexes for better performance
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
```

### 3. CDN Setup
- Use CloudFront or similar CDN
- Cache static assets
- Optimize images and assets

## Security Hardening

### 1. Additional Security Headers
```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### 2. Input Validation
- Validate all inputs
- Sanitize user data
- Use parameterized queries

### 3. Regular Updates
- Keep dependencies updated
- Regular security audits
- Monitor CVE databases

## Backup Strategy

### 1. Database Backups
```bash
# Automated MongoDB backups
mongodump --uri="mongodb://..." --out=/backups/$(date +%Y%m%d)
```

### 2. Application Backups
- Version control for code
- Environment configuration backups
- SSL certificate backups

## Scaling Considerations

### 1. Horizontal Scaling
- Load balancer configuration
- Session storage in Redis
- Database read replicas

### 2. Vertical Scaling
- Monitor resource usage
- Optimize database queries
- Implement caching strategies
