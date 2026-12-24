#!/bin/bash

# ElderCare AI Companion - Setup Script
# This script sets up the development environment

set -e

echo "🏥 ElderCare AI Companion - Setup Script"
echo "========================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. Some features may not work."
    echo "   Please install Docker and Docker Compose for full functionality."
else
    echo "✅ Docker detected"
fi

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Setup backend
echo "🔧 Setting up backend..."
cd backend

# Install backend dependencies
npm install

# Create environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating backend environment file..."
    cp .env.example .env
    echo "⚠️  Please update backend/.env with your API keys and configuration"
fi

cd ..

# Setup mobile app
echo "📱 Setting up mobile app..."
cd mobile

# Install mobile dependencies
npm install

# Check if Expo CLI is installed globally
if ! command -v expo &> /dev/null; then
    echo "📦 Installing Expo CLI globally..."
    npm install -g @expo/cli
fi

cd ..

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p logs
mkdir -p uploads
mkdir -p backups

# Set up database initialization
echo "🗄️  Setting up database initialization..."
mkdir -p database/init

# Create MongoDB initialization script
cat > database/init/01-init.js << 'EOF'
// MongoDB initialization script
db = db.getSiblingDB('eldercare');

// Create collections
db.createCollection('users');
db.createCollection('medications');
db.createCollection('conversations');
db.createCollection('healthrecords');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "phone": 1 });
db.medications.createIndex({ "userId": 1, "isActive": 1 });
db.conversations.createIndex({ "userId": 1, "lastMessageAt": -1 });
db.healthrecords.createIndex({ "userId": 1, "date": -1 });
db.healthrecords.createIndex({ "userId": 1, "type": 1, "date": -1 });

print('Database initialized successfully');
EOF

# Create nginx configuration
echo "🌐 Setting up nginx configuration..."
mkdir -p nginx

cat > nginx/nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:3000;
    }

    server {
        listen 80;
        server_name localhost;

        # Security headers
        add_header X-Frame-Options DENY;
        add_header X-Content-Type-Options nosniff;
        add_header X-XSS-Protection "1; mode=block";

        # API routes
        location /api/ {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Socket.io
        location /socket.io/ {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Health check
        location /health {
            proxy_pass http://backend;
        }

        # Default response
        location / {
            return 200 'ElderCare AI Companion API';
            add_header Content-Type text/plain;
        }
    }
}
EOF

# Create development scripts
echo "📜 Creating development scripts..."

# Backend development script
cat > start-backend.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting ElderCare Backend..."
cd backend
npm run dev
EOF

# Mobile development script
cat > start-mobile.sh << 'EOF'
#!/bin/bash
echo "📱 Starting ElderCare Mobile App..."
cd mobile
expo start
EOF

# Docker development script
cat > start-docker.sh << 'EOF'
#!/bin/bash
echo "🐳 Starting ElderCare with Docker..."
docker-compose up -d
echo "✅ Services started!"
echo "📊 Check status: docker-compose ps"
echo "📋 View logs: docker-compose logs -f"
echo "🌐 API available at: http://localhost:3000"
EOF

# Make scripts executable
chmod +x start-backend.sh
chmod +x start-mobile.sh
chmod +x start-docker.sh

# Create .gitignore if it doesn't exist
if [ ! -f .gitignore ]; then
    echo "📝 Creating .gitignore..."
    cat > .gitignore << 'EOF'
# Dependencies
node_modules/
*/node_modules/

# Environment files
.env
.env.local
.env.production
backend/.env

# Logs
logs/
*.log
npm-debug.log*

# Runtime data
pids/
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# Uploads and user data
uploads/
backups/

# Database data
data/

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# IDE files
.vscode/
.idea/
*.swp
*.swo

# Mobile specific
mobile/.expo/
mobile/dist/
mobile/web-build/

# Docker
.docker/

# SSL certificates
nginx/ssl/
EOF
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next Steps:"
echo "1. Update backend/.env with your API keys:"
echo "   - OPENAI_API_KEY (for AI conversations)"
echo "   - TWILIO credentials (for SMS notifications)"
echo "   - MONGODB_URI (if using external MongoDB)"
echo ""
echo "2. Choose your development method:"
echo "   🐳 Docker (recommended): ./start-docker.sh"
echo "   🔧 Manual backend: ./start-backend.sh"
echo "   📱 Mobile app: ./start-mobile.sh"
echo ""
echo "3. For production deployment, see DEPLOYMENT.md"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Project overview"
echo "   - FEATURES.md - Complete feature list"
echo "   - DEPLOYMENT.md - Production deployment guide"
echo ""
echo "🆘 Need help? Check the documentation or create an issue on GitHub"
echo ""
EOF