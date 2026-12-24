# ElderCare AI Companion - Deployment Guide

This guide covers deploying the ElderCare AI Companion to production environments and publishing to app stores.

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ and npm
- Expo CLI and EAS CLI
- Google Play Console account
- Apple Developer account (for iOS)
- Cloud hosting account (AWS, Google Cloud, or similar)

## Backend Deployment

### 1. Environment Setup

Create production environment file:
```bash
cp backend/.env.example backend/.env
```

Update the following variables:
- `MONGODB_URI`: Production MongoDB connection string
- `REDIS_URL`: Production Redis connection string
- `JWT_SECRET`: Strong secret key for JWT tokens
- `OPENAI_API_KEY`: Your OpenAI API key
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`: Twilio credentials

### 2. Docker Deployment

Build and start services:
```bash
docker-compose up -d
```

Check service status:
```bash
docker-compose ps
docker-compose logs backend
```

### 3. Cloud Deployment (AWS Example)

#### Using AWS ECS:

1. Build and push Docker image:
```bash
# Build image
docker build -t eldercare-backend ./backend

# Tag for ECR
docker tag eldercare-backend:latest your-account.dkr.ecr.region.amazonaws.com/eldercare-backend:latest

# Push to ECR
docker push your-account.dkr.ecr.region.amazonaws.com/eldercare-backend:latest
```

2. Create ECS task definition and service
3. Set up Application Load Balancer
4. Configure auto-scaling

#### Using Google Cloud Run:

```bash
# Build and deploy
gcloud builds submit --tag gcr.io/your-project/eldercare-backend ./backend
gcloud run deploy eldercare-backend --image gcr.io/your-project/eldercare-backend --platform managed
```

### 4. Database Setup

#### MongoDB Atlas (Recommended):

1. Create MongoDB Atlas cluster
2. Set up database user and network access
3. Update `MONGODB_URI` in environment variables

#### Self-hosted MongoDB:

```bash
# Initialize replica set (required for transactions)
docker exec -it eldercare-mongodb mongo --eval "rs.initiate()"
```

### 5. SSL/TLS Configuration

Update `nginx/nginx.conf` with your domain and SSL certificates:

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    location / {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Mobile App Deployment

### 1. Configure App

Update `mobile/app.json` with your app details:
- App name and slug
- Bundle identifier (iOS) and package name (Android)
- Version numbers
- Icons and splash screens

### 2. Build Configuration

Create `eas.json`:
```json
{
  "cli": {
    "version": ">= 3.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

### 3. Update API Endpoint

Update `mobile/src/services/authService.js`:
```javascript
const API_BASE_URL = 'https://your-api-domain.com/api';
```

### 4. Build for Production

#### Android:

```bash
cd mobile
eas build --platform android --profile production
```

#### iOS:

```bash
cd mobile
eas build --platform ios --profile production
```

### 5. Submit to App Stores

#### Google Play Store:

```bash
eas submit --platform android
```

#### Apple App Store:

```bash
eas submit --platform ios
```

## Monitoring and Maintenance

### 1. Health Checks

The backend includes health check endpoints:
- `GET /health` - Basic health check
- Docker health checks configured

### 2. Logging

Configure centralized logging:
```bash
# View logs
docker-compose logs -f backend

# Log rotation
docker-compose exec backend npm run logs:rotate
```

### 3. Monitoring

Set up monitoring with:
- Application Performance Monitoring (APM)
- Error tracking (Sentry)
- Uptime monitoring
- Database monitoring

### 4. Backup Strategy

#### Database Backups:

```bash
# MongoDB backup
docker exec eldercare-mongodb mongodump --out /backup

# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker exec eldercare-mongodb mongodump --out /backup/eldercare_$DATE
```

#### File Backups:

- User uploaded files
- Application logs
- Configuration files

### 5. Security Updates

Regular maintenance tasks:
- Update Docker images
- Update npm dependencies
- Security patches
- SSL certificate renewal

## Scaling Considerations

### 1. Horizontal Scaling

- Use load balancer (nginx, AWS ALB)
- Multiple backend instances
- Session management with Redis
- Database read replicas

### 2. Performance Optimization

- CDN for static assets
- Database indexing
- Caching strategies
- Image optimization

### 3. High Availability

- Multi-region deployment
- Database clustering
- Automated failover
- Backup and disaster recovery

## Troubleshooting

### Common Issues:

1. **Database Connection Issues**
   - Check MongoDB connection string
   - Verify network connectivity
   - Check authentication credentials

2. **API Errors**
   - Check environment variables
   - Verify external service credentials
   - Review application logs

3. **Mobile App Issues**
   - Update API endpoints
   - Check app permissions
   - Verify push notification setup

### Debug Commands:

```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs backend
docker-compose logs mongodb

# Access container shell
docker-compose exec backend sh

# Test API endpoints
curl -X GET http://localhost:3000/health
```

## Security Checklist

- [ ] Strong JWT secret
- [ ] HTTPS enabled
- [ ] Database authentication
- [ ] API rate limiting
- [ ] Input validation
- [ ] Error handling (no sensitive data exposure)
- [ ] Regular security updates
- [ ] Backup encryption
- [ ] Access logging
- [ ] Firewall configuration

## Performance Checklist

- [ ] Database indexes
- [ ] API response caching
- [ ] Image optimization
- [ ] CDN setup
- [ ] Gzip compression
- [ ] Connection pooling
- [ ] Query optimization
- [ ] Memory monitoring
- [ ] CPU monitoring
- [ ] Disk space monitoring