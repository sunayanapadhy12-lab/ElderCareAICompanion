#!/bin/bash

# ElderCare AI Companion - Production Deployment Script
# This script deploys the application to production environment

set -e  # Exit on any error

echo "🚀 ElderCare AI Companion - Production Deployment"
echo "=================================================="

# Configuration
PROJECT_NAME="eldercare-ai-companion"
BACKEND_IMAGE="eldercare-backend"
FRONTEND_IMAGE="eldercare-mobile"
DOCKER_REGISTRY="your-registry.com"
PRODUCTION_SERVER="your-production-server.com"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed. Please install Node.js first."
        exit 1
    fi
    
    # Check if environment files exist
    if [ ! -f "backend/.env.production" ]; then
        log_error "Production environment file not found: backend/.env.production"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Build backend Docker image
build_backend() {
    log_info "Building backend Docker image..."
    
    cd backend
    
    # Install production dependencies
    npm ci --only=production
    
    # Build Docker image
    docker build -t ${BACKEND_IMAGE}:latest .
    docker tag ${BACKEND_IMAGE}:latest ${DOCKER_REGISTRY}/${BACKEND_IMAGE}:latest
    docker tag ${BACKEND_IMAGE}:latest ${DOCKER_REGISTRY}/${BACKEND_IMAGE}:$(date +%Y%m%d-%H%M%S)
    
    cd ..
    log_success "Backend Docker image built successfully"
}

# Build mobile app for production
build_mobile() {
    log_info "Building mobile app for production..."
    
    cd mobile
    
    # Install dependencies
    npm ci
    
    # Build for production
    if command -v eas &> /dev/null; then
        log_info "Building with EAS Build..."
        eas build --platform all --non-interactive
    else
        log_warning "EAS CLI not found. Building with Expo..."
        npx expo build:android --type apk
        npx expo build:ios --type archive
    fi
    
    cd ..
    log_success "Mobile app built successfully"
}

# Deploy to cloud infrastructure
deploy_infrastructure() {
    log_info "Deploying infrastructure..."
    
    # Deploy using Docker Compose
    if [ -f "docker-compose.prod.yml" ]; then
        docker-compose -f docker-compose.prod.yml up -d
        log_success "Infrastructure deployed with Docker Compose"
    else
        log_warning "docker-compose.prod.yml not found. Skipping infrastructure deployment."
    fi
}

# Deploy backend to production
deploy_backend() {
    log_info "Deploying backend to production..."
    
    # Push Docker image to registry
    docker push ${DOCKER_REGISTRY}/${BACKEND_IMAGE}:latest
    
    # Deploy to production server (example using SSH)
    ssh ${PRODUCTION_SERVER} << EOF
        docker pull ${DOCKER_REGISTRY}/${BACKEND_IMAGE}:latest
        docker stop eldercare-backend || true
        docker rm eldercare-backend || true
        docker run -d \
            --name eldercare-backend \
            --restart unless-stopped \
            -p 3000:3000 \
            --env-file /opt/eldercare/.env.production \
            ${DOCKER_REGISTRY}/${BACKEND_IMAGE}:latest
EOF
    
    log_success "Backend deployed to production"
}

# Run database migrations
run_migrations() {
    log_info "Running database migrations..."
    
    cd backend
    
    # Run any database setup scripts
    if [ -f "scripts/migrate.js" ]; then
        node scripts/migrate.js
        log_success "Database migrations completed"
    else
        log_warning "No migration scripts found"
    fi
    
    cd ..
}

# Health check
health_check() {
    log_info "Performing health check..."
    
    # Wait for services to start
    sleep 30
    
    # Check backend health
    if curl -f http://${PRODUCTION_SERVER}:3000/health > /dev/null 2>&1; then
        log_success "Backend health check passed"
    else
        log_error "Backend health check failed"
        exit 1
    fi
    
    log_success "All health checks passed"
}

# Setup monitoring
setup_monitoring() {
    log_info "Setting up monitoring..."
    
    # Deploy monitoring stack (example)
    if [ -f "monitoring/docker-compose.yml" ]; then
        cd monitoring
        docker-compose up -d
        cd ..
        log_success "Monitoring stack deployed"
    else
        log_warning "Monitoring configuration not found"
    fi
}

# Setup SSL certificates
setup_ssl() {
    log_info "Setting up SSL certificates..."
    
    # Use Let's Encrypt for SSL (example)
    ssh ${PRODUCTION_SERVER} << 'EOF'
        if command -v certbot &> /dev/null; then
            certbot --nginx -d eldercare-api.yourdomain.com --non-interactive --agree-tos --email admin@yourdomain.com
        else
            echo "Certbot not installed. Please install SSL certificates manually."
        fi
EOF
    
    log_success "SSL setup completed"
}

# Backup current deployment
backup_current() {
    log_info "Creating backup of current deployment..."
    
    BACKUP_DIR="backups/$(date +%Y%m%d-%H%M%S)"
    mkdir -p ${BACKUP_DIR}
    
    # Backup database
    ssh ${PRODUCTION_SERVER} << EOF
        mongodump --host localhost --db eldercare --out /tmp/backup-$(date +%Y%m%d)
        tar -czf /tmp/eldercare-backup-$(date +%Y%m%d).tar.gz /tmp/backup-$(date +%Y%m%d)
EOF
    
    log_success "Backup created successfully"
}

# Rollback function
rollback() {
    log_warning "Rolling back deployment..."
    
    # Rollback to previous Docker image
    ssh ${PRODUCTION_SERVER} << 'EOF'
        docker stop eldercare-backend
        docker run -d \
            --name eldercare-backend-rollback \
            --restart unless-stopped \
            -p 3000:3000 \
            --env-file /opt/eldercare/.env.production \
            eldercare-backend:previous
EOF
    
    log_success "Rollback completed"
}

# Main deployment function
main() {
    echo "Starting deployment process..."
    
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-build)
                SKIP_BUILD=true
                shift
                ;;
            --rollback)
                rollback
                exit 0
                ;;
            --health-check-only)
                health_check
                exit 0
                ;;
            *)
                log_error "Unknown option: $1"
                exit 1
                ;;
        esac
    done
    
    # Execute deployment steps
    check_prerequisites
    backup_current
    
    if [ "$SKIP_BUILD" != true ]; then
        build_backend
        build_mobile
    fi
    
    deploy_infrastructure
    deploy_backend
    run_migrations
    setup_ssl
    setup_monitoring
    health_check
    
    log_success "🎉 Deployment completed successfully!"
    log_info "Backend URL: https://${PRODUCTION_SERVER}"
    log_info "Health Check: https://${PRODUCTION_SERVER}/health"
    log_info "Monitoring: https://monitoring.${PRODUCTION_SERVER}"
}

# Trap errors and provide rollback option
trap 'log_error "Deployment failed! Run with --rollback to revert changes."' ERR

# Run main function
main "$@"