#!/bin/bash

# ElderCare AI - AWS Infrastructure Setup
# This script sets up the complete AWS infrastructure for the ElderCare application

echo "🏗️ Setting up AWS Infrastructure for ElderCare AI..."
echo "=================================================="

# Set variables
PROJECT_NAME="eldercare-ai"
REGION=${AWS_REGION:-us-east-1}
KEY_NAME="${PROJECT_NAME}-key"
VPC_NAME="${PROJECT_NAME}-vpc"
SECURITY_GROUP_NAME="${PROJECT_NAME}-sg"

echo "📍 Region: $REGION"
echo "🔑 Key Name: $KEY_NAME"
echo

# Check if infrastructure already exists
if [ -f "aws-infrastructure-config.json" ]; then
    echo "⚠️  Infrastructure config found. Checking existing resources..."
    EXISTING_VPC=$(cat aws-infrastructure-config.json | jq -r '.vpcId')
    if aws ec2 describe-vpcs --vpc-ids $EXISTING_VPC --region $REGION &>/dev/null; then
        echo "✅ Infrastructure already exists. Skipping creation."
        echo "📋 Using existing configuration from aws-infrastructure-config.json"
        exit 0
    else
        echo "🔄 Existing infrastructure not found. Creating new..."
        rm aws-infrastructure-config.json
    fi
fi

# Create VPC
echo "🌐 Creating VPC..."
VPC_ID=$(aws ec2 create-vpc \
    --cidr-block 10.0.0.0/16 \
    --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=$VPC_NAME},{Key=Project,Value=ElderCare}]" \
    --query 'Vpc.VpcId' \
    --output text \
    --region $REGION)

if [ $? -eq 0 ]; then
    echo "✅ VPC created: $VPC_ID"
else
    echo "❌ Failed to create VPC"
    exit 1
fi

# Enable DNS hostnames for VPC
aws ec2 modify-vpc-attribute \
    --vpc-id $VPC_ID \
    --enable-dns-hostnames \
    --region $REGION

# Create Internet Gateway
echo "🌍 Creating Internet Gateway..."
IGW_ID=$(aws ec2 create-internet-gateway \
    --tag-specifications "ResourceType=internet-gateway,Tags=[{Key=Name,Value=${PROJECT_NAME}-igw},{Key=Project,Value=ElderCare}]" \
    --query 'InternetGateway.InternetGatewayId' \
    --output text \
    --region $REGION)

echo "✅ Internet Gateway created: $IGW_ID"

# Attach Internet Gateway to VPC
aws ec2 attach-internet-gateway \
    --internet-gateway-id $IGW_ID \
    --vpc-id $VPC_ID \
    --region $REGION

echo "✅ Internet Gateway attached to VPC"

# Create Public Subnet
echo "🏠 Creating Public Subnet..."
PUBLIC_SUBNET_ID=$(aws ec2 create-subnet \
    --vpc-id $VPC_ID \
    --cidr-block 10.0.1.0/24 \
    --availability-zone ${REGION}a \
    --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=${PROJECT_NAME}-public-subnet},{Key=Project,Value=ElderCare}]" \
    --query 'Subnet.SubnetId' \
    --output text \
    --region $REGION)

echo "✅ Public Subnet created: $PUBLIC_SUBNET_ID"

# Enable auto-assign public IP for public subnet
aws ec2 modify-subnet-attribute \
    --subnet-id $PUBLIC_SUBNET_ID \
    --map-public-ip-on-launch \
    --region $REGION

# Create Private Subnet for Database
echo "🏠 Creating Private Subnet for Database..."
PRIVATE_SUBNET_ID=$(aws ec2 create-subnet \
    --vpc-id $VPC_ID \
    --cidr-block 10.0.2.0/24 \
    --availability-zone ${REGION}b \
    --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=${PROJECT_NAME}-private-subnet},{Key=Project,Value=ElderCare}]" \
    --query 'Subnet.SubnetId' \
    --output text \
    --region $REGION)

echo "✅ Private Subnet created: $PRIVATE_SUBNET_ID"

# Create Route Table for Public Subnet
echo "🛣️ Creating Public Route Table..."
PUBLIC_ROUTE_TABLE_ID=$(aws ec2 create-route-table \
    --vpc-id $VPC_ID \
    --tag-specifications "ResourceType=route-table,Tags=[{Key=Name,Value=${PROJECT_NAME}-public-rt},{Key=Project,Value=ElderCare}]" \
    --query 'RouteTable.RouteTableId' \
    --output text \
    --region $REGION)

echo "✅ Public Route Table created: $PUBLIC_ROUTE_TABLE_ID"

# Create route to Internet Gateway
aws ec2 create-route \
    --route-table-id $PUBLIC_ROUTE_TABLE_ID \
    --destination-cidr-block 0.0.0.0/0 \
    --gateway-id $IGW_ID \
    --region $REGION

# Associate Route Table with Public Subnet
aws ec2 associate-route-table \
    --route-table-id $PUBLIC_ROUTE_TABLE_ID \
    --subnet-id $PUBLIC_SUBNET_ID \
    --region $REGION

echo "✅ Public Route Table configured"

# Create Security Group for Web Servers
echo "🔒 Creating Web Security Group..."
WEB_SECURITY_GROUP_ID=$(aws ec2 create-security-group \
    --group-name "${SECURITY_GROUP_NAME}-web" \
    --description "Security group for ElderCare AI web servers" \
    --vpc-id $VPC_ID \
    --tag-specifications "ResourceType=security-group,Tags=[{Key=Name,Value=${SECURITY_GROUP_NAME}-web},{Key=Project,Value=ElderCare}]" \
    --query 'GroupId' \
    --output text \
    --region $REGION)

echo "✅ Web Security Group created: $WEB_SECURITY_GROUP_ID"

# Create Security Group for Database
echo "🔒 Creating Database Security Group..."
DB_SECURITY_GROUP_ID=$(aws ec2 create-security-group \
    --group-name "${SECURITY_GROUP_NAME}-db" \
    --description "Security group for ElderCare AI database" \
    --vpc-id $VPC_ID \
    --tag-specifications "ResourceType=security-group,Tags=[{Key=Name,Value=${SECURITY_GROUP_NAME}-db},{Key=Project,Value=ElderCare}]" \
    --query 'GroupId' \
    --output text \
    --region $REGION)

echo "✅ Database Security Group created: $DB_SECURITY_GROUP_ID"

# Configure Web Security Group Rules
echo "🔐 Configuring Web Security Group Rules..."

# SSH access (restrict this in production)
aws ec2 authorize-security-group-ingress \
    --group-id $WEB_SECURITY_GROUP_ID \
    --protocol tcp \
    --port 22 \
    --cidr 0.0.0.0/0 \
    --region $REGION

# HTTP access
aws ec2 authorize-security-group-ingress \
    --group-id $WEB_SECURITY_GROUP_ID \
    --protocol tcp \
    --port 80 \
    --cidr 0.0.0.0/0 \
    --region $REGION

# HTTPS access
aws ec2 authorize-security-group-ingress \
    --group-id $WEB_SECURITY_GROUP_ID \
    --protocol tcp \
    --port 443 \
    --cidr 0.0.0.0/0 \
    --region $REGION

# Node.js app port
aws ec2 authorize-security-group-ingress \
    --group-id $WEB_SECURITY_GROUP_ID \
    --protocol tcp \
    --port 3000 \
    --cidr 0.0.0.0/0 \
    --region $REGION

echo "✅ Web Security Group rules configured"

# Configure Database Security Group Rules
echo "🔐 Configuring Database Security Group Rules..."

# MongoDB port (27017) - only from web security group
aws ec2 authorize-security-group-ingress \
    --group-id $DB_SECURITY_GROUP_ID \
    --protocol tcp \
    --port 27017 \
    --source-group $WEB_SECURITY_GROUP_ID \
    --region $REGION

echo "✅ Database Security Group rules configured"

# Create Key Pair
echo "🔑 Creating Key Pair..."
if [ ! -f "${KEY_NAME}.pem" ]; then
    aws ec2 create-key-pair \
        --key-name $KEY_NAME \
        --query 'KeyMaterial' \
        --output text \
        --region $REGION > ${KEY_NAME}.pem

    if [ $? -eq 0 ]; then
        chmod 400 ${KEY_NAME}.pem
        echo "✅ Key Pair created: ${KEY_NAME}.pem"
        echo "⚠️  Keep this file safe! You'll need it to access your EC2 instance"
    else
        echo "❌ Failed to create Key Pair"
    fi
else
    echo "✅ Key Pair already exists: ${KEY_NAME}.pem"
fi

# Create S3 Bucket for application assets
echo "🪣 Creating S3 Bucket..."
BUCKET_NAME="${PROJECT_NAME}-assets-$(date +%s)"
aws s3 mb s3://$BUCKET_NAME --region $REGION

if [ $? -eq 0 ]; then
    echo "✅ S3 Bucket created: $BUCKET_NAME"
    
    # Enable versioning
    aws s3api put-bucket-versioning \
        --bucket $BUCKET_NAME \
        --versioning-configuration Status=Enabled \
        --region $REGION
    
    # Block public access (security best practice)
    aws s3api put-public-access-block \
        --bucket $BUCKET_NAME \
        --public-access-block-configuration "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true" \
        --region $REGION
    
    echo "✅ S3 Bucket configured with versioning and security"
else
    echo "❌ Failed to create S3 Bucket"
    BUCKET_NAME=""
fi

# Create IAM Role for EC2 instances
echo "👤 Creating IAM Role for EC2..."
ROLE_NAME="${PROJECT_NAME}-ec2-role"

# Create trust policy
cat > ec2-trust-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "Service": "ec2.amazonaws.com"
            },
            "Action": "sts:AssumeRole"
        }
    ]
}
EOF

# Create IAM role
aws iam create-role \
    --role-name $ROLE_NAME \
    --assume-role-policy-document file://ec2-trust-policy.json \
    --description "IAM role for ElderCare AI EC2 instances" \
    --region $REGION

# Attach policies to role
aws iam attach-role-policy \
    --role-name $ROLE_NAME \
    --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess \
    --region $REGION

aws iam attach-role-policy \
    --role-name $ROLE_NAME \
    --policy-arn arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy \
    --region $REGION

# Create instance profile
aws iam create-instance-profile \
    --instance-profile-name $ROLE_NAME \
    --region $REGION

aws iam add-role-to-instance-profile \
    --instance-profile-name $ROLE_NAME \
    --role-name $ROLE_NAME \
    --region $REGION

echo "✅ IAM Role created: $ROLE_NAME"

# Clean up temporary files
rm -f ec2-trust-policy.json

# Save comprehensive configuration
echo "💾 Saving infrastructure configuration..."
cat > aws-infrastructure-config.json << EOF
{
    "projectName": "$PROJECT_NAME",
    "region": "$REGION",
    "vpcId": "$VPC_ID",
    "publicSubnetId": "$PUBLIC_SUBNET_ID",
    "privateSubnetId": "$PRIVATE_SUBNET_ID",
    "webSecurityGroupId": "$WEB_SECURITY_GROUP_ID",
    "dbSecurityGroupId": "$DB_SECURITY_GROUP_ID",
    "keyName": "$KEY_NAME",
    "internetGatewayId": "$IGW_ID",
    "publicRouteTableId": "$PUBLIC_ROUTE_TABLE_ID",
    "s3BucketName": "$BUCKET_NAME",
    "iamRoleName": "$ROLE_NAME",
    "createdAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF

echo "✅ Configuration saved to aws-infrastructure-config.json"

echo
echo "🎉 AWS Infrastructure Setup Complete!"
echo "===================================="
echo "📋 Summary:"
echo "• VPC: $VPC_ID"
echo "• Public Subnet: $PUBLIC_SUBNET_ID"
echo "• Private Subnet: $PRIVATE_SUBNET_ID"
echo "• Web Security Group: $WEB_SECURITY_GROUP_ID"
echo "• DB Security Group: $DB_SECURITY_GROUP_ID"
echo "• Key Pair: ${KEY_NAME}.pem"
echo "• S3 Bucket: $BUCKET_NAME"
echo "• IAM Role: $ROLE_NAME"
echo
echo "🚀 Next Steps:"
echo "1. Run: ./aws-scripts/2-deploy-backend.sh"
echo "2. Or continue with: ./DEPLOY_TO_AWS.bat"
echo