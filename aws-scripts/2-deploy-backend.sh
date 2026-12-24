#!/bin/bash

# ElderCare AI - Backend Deployment to AWS EC2
# This script deploys the Node.js backend to AWS EC2 with full configuration

echo "🚀 Deploying ElderCare AI Backend to AWS EC2..."
echo "=============================================="

# Load infrastructure configuration
if [ ! -f "aws-infrastructure-config.json" ]; then
    echo "❌ Infrastructure configuration not found!"
    echo "Please run ./aws-scripts/1-setup-aws-infrastructure.sh first"
    exit 1
fi

# Parse configuration
REGION=$(cat aws-infrastructure-config.json | jq -r '.region')
VPC_ID=$(cat aws-infrastructure-config.json | jq -r '.vpcId')
PUBLIC_SUBNET_ID=$(cat aws-infrastructure-config.json | jq -r '.publicSubnetId')
WEB_SECURITY_GROUP_ID=$(cat aws-infrastructure-config.json | jq -r '.webSecurityGroupId')
KEY_NAME=$(cat aws-infrastructure-config.json | jq -r '.keyName')
S3_BUCKET_NAME=$(cat aws-infrastructure-config.json | jq -r '.s3BucketName')
IAM_ROLE_NAME=$(cat aws-infrastructure-config.json | jq -r '.iamRoleName')

echo "📍 Region: $REGION"
echo "🔑 Key Name: $KEY_NAME"
echo "🪣 S3 Bucket: $S3_BUCKET_NAME"
echo

# Check if EC2 instance already exists
if [ -f "aws-backend-config.json" ]; then
    echo "⚠️  Backend config found. Checking existing instance..."
    EXISTING_INSTANCE=$(cat aws-backend-config.json | jq -r '.instanceId')
    INSTANCE_STATE=$(aws ec2 describe-instances --instance-ids $EXISTING_INSTANCE --query 'Reservations[0].Instances[0].State.Name' --output text --region $REGION 2>/dev/null)
    
    if [ "$INSTANCE_STATE" = "running" ] || [ "$INSTANCE_STATE" = "pending" ]; then
        echo "✅ Backend instance already running: $EXISTING_INSTANCE"
        echo "📋 Using existing configuration from aws-backend-config.json"
        PUBLIC_IP=$(cat aws-backend-config.json | jq -r '.publicIp')
        echo "🌐 Backend URL: http://$PUBLIC_IP:3000"
        exit 0
    else
        echo "🔄 Existing instance not running. Creating new..."
        rm aws-backend-config.json
    fi
fi

# Get latest Amazon Linux 2 AMI
echo "🔍 Finding latest Amazon Linux 2 AMI..."
AMI_ID=$(aws ec2 describe-images \
    --owners amazon \
    --filters "Name=name,Values=amzn2-ami-hvm-*-x86_64-gp2" "Name=state,Values=available" \
    --query 'Images | sort_by(@, &CreationDate) | [-1].ImageId' \
    --output text \
    --region $REGION)

echo "✅ Using AMI: $AMI_ID"

# Create user data script for EC2 instance
echo "📝 Creating EC2 user data script..."
cat > ec2-user-data.sh << 'EOF'
#!/bin/bash

# Update system
yum update -y

# Install Node.js 18.x
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# Install Git
yum install -y git

# Install PM2 globally
npm install -g pm2

# Install CloudWatch agent
yum install -y amazon-cloudwatch-agent

# Create application directory
mkdir -p /opt/eldercare-ai
cd /opt/eldercare-ai

# Create application user
useradd -r -s /bin/false eldercare
chown eldercare:eldercare /opt/eldercare-ai

# Create systemd service for the application
cat > /etc/systemd/system/eldercare-ai.service << 'SYSTEMD_EOF'
[Unit]
Description=ElderCare AI Backend
After=network.target

[Service]
Type=simple
User=eldercare
WorkingDirectory=/opt/eldercare-ai
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
SYSTEMD_EOF

# Enable the service
systemctl enable eldercare-ai

# Install nginx for reverse proxy
yum install -y nginx

# Configure nginx
cat > /etc/nginx/conf.d/eldercare.conf << 'NGINX_EOF'
server {
    listen 80;
    server_name _;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";

    # API routes
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Health check
    location /health {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Socket.io
    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Default location
    location / {
        return 200 'ElderCare AI Backend is running';
        add_header Content-Type text/plain;
    }
}
NGINX_EOF

# Start and enable nginx
systemctl start nginx
systemctl enable nginx

# Create log directory
mkdir -p /var/log/eldercare-ai
chown eldercare:eldercare /var/log/eldercare-ai

# Signal that user data script is complete
touch /tmp/user-data-complete

EOF

# Launch EC2 instance
echo "🚀 Launching EC2 instance..."
INSTANCE_ID=$(aws ec2 run-instances \
    --image-id $AMI_ID \
    --count 1 \
    --instance-type t3.micro \
    --key-name $KEY_NAME \
    --security-group-ids $WEB_SECURITY_GROUP_ID \
    --subnet-id $PUBLIC_SUBNET_ID \
    --iam-instance-profile Name=$IAM_ROLE_NAME \
    --user-data file://ec2-user-data.sh \
    --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=ElderCare-Backend},{Key=Project,Value=ElderCare},{Key=Environment,Value=Production}]" \
    --query 'Instances[0].InstanceId' \
    --output text \
    --region $REGION)

if [ $? -eq 0 ]; then
    echo "✅ EC2 instance launched: $INSTANCE_ID"
else
    echo "❌ Failed to launch EC2 instance"
    exit 1
fi

# Wait for instance to be running
echo "⏳ Waiting for instance to be running..."
aws ec2 wait instance-running --instance-ids $INSTANCE_ID --region $REGION

# Get public IP
PUBLIC_IP=$(aws ec2 describe-instances \
    --instance-ids $INSTANCE_ID \
    --query 'Reservations[0].Instances[0].PublicIpAddress' \
    --output text \
    --region $REGION)

echo "✅ Instance is running with IP: $PUBLIC_IP"

# Wait for user data script to complete
echo "⏳ Waiting for instance initialization..."
for i in {1..30}; do
    if ssh -i ${KEY_NAME}.pem -o StrictHostKeyChecking=no ec2-user@$PUBLIC_IP "test -f /tmp/user-data-complete" 2>/dev/null; then
        echo "✅ Instance initialization complete"
        break
    fi
    echo "   Waiting... ($i/30)"
    sleep 30
done

# Upload backend code
echo "📤 Uploading backend code..."

# Create deployment package
echo "📦 Creating deployment package..."
cd backend
npm install --production
tar -czf ../eldercare-backend.tar.gz .
cd ..

# Upload to S3
aws s3 cp eldercare-backend.tar.gz s3://$S3_BUCKET_NAME/deployments/ --region $REGION

# Download and extract on EC2
ssh -i ${KEY_NAME}.pem -o StrictHostKeyChecking=no ec2-user@$PUBLIC_IP << SSH_EOF
# Download deployment package
aws s3 cp s3://$S3_BUCKET_NAME/deployments/eldercare-backend.tar.gz /tmp/ --region $REGION

# Extract to application directory
sudo tar -xzf /tmp/eldercare-backend.tar.gz -C /opt/eldercare-ai/
sudo chown -R eldercare:eldercare /opt/eldercare-ai/

# Install dependencies
cd /opt/eldercare-ai
sudo -u eldercare npm install --production

# Create environment file
sudo -u eldercare cat > .env << 'ENV_EOF'
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://localhost:27017/eldercare
JWT_SECRET=your-super-secure-jwt-secret-change-in-production
JWT_EXPIRES_IN=7d
LOG_LEVEL=info
ENV_EOF

# Start the application
sudo systemctl start eldercare-ai
sudo systemctl status eldercare-ai

# Check if application is running
sleep 10
curl -f http://localhost:3000/health || echo "Application not responding"

SSH_EOF

# Test the deployment
echo "🧪 Testing backend deployment..."
sleep 30

# Test health endpoint
if curl -f http://$PUBLIC_IP/health; then
    echo "✅ Backend health check passed"
else
    echo "⚠️  Backend health check failed, but instance is running"
fi

# Clean up temporary files
rm -f ec2-user-data.sh eldercare-backend.tar.gz

# Save backend configuration
echo "💾 Saving backend configuration..."
cat > aws-backend-config.json << EOF
{
    "instanceId": "$INSTANCE_ID",
    "publicIp": "$PUBLIC_IP",
    "region": "$REGION",
    "keyName": "$KEY_NAME",
    "securityGroupId": "$WEB_SECURITY_GROUP_ID",
    "subnetId": "$PUBLIC_SUBNET_ID",
    "deployedAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
    "backendUrl": "http://$PUBLIC_IP:3000",
    "healthUrl": "http://$PUBLIC_IP/health"
}
EOF

echo "✅ Backend configuration saved to aws-backend-config.json"

echo
echo "🎉 Backend Deployment Complete!"
echo "==============================="
echo "📋 Summary:"
echo "• Instance ID: $INSTANCE_ID"
echo "• Public IP: $PUBLIC_IP"
echo "• Backend URL: http://$PUBLIC_IP:3000"
echo "• Health Check: http://$PUBLIC_IP/health"
echo "• SSH Access: ssh -i ${KEY_NAME}.pem ec2-user@$PUBLIC_IP"
echo
echo "🔧 Management Commands:"
echo "• Check status: ssh -i ${KEY_NAME}.pem ec2-user@$PUBLIC_IP 'sudo systemctl status eldercare-ai'"
echo "• View logs: ssh -i ${KEY_NAME}.pem ec2-user@$PUBLIC_IP 'sudo journalctl -u eldercare-ai -f'"
echo "• Restart app: ssh -i ${KEY_NAME}.pem ec2-user@$PUBLIC_IP 'sudo systemctl restart eldercare-ai'"
echo
echo "🚀 Next Steps:"
echo "1. Run: ./aws-scripts/3-deploy-frontend.sh"
echo "2. Or continue with: ./DEPLOY_TO_AWS.bat"
echo