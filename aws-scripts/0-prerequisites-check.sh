#!/bin/bash

# ElderCare AI - AWS Prerequisites Check Script
# This script checks if all prerequisites are met before AWS deployment

echo "🔍 ElderCare AI - AWS Prerequisites Check"
echo "========================================"
echo

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check functions
check_command() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✅ $1 is installed${NC}"
        return 0
    else
        echo -e "${RED}❌ $1 is not installed${NC}"
        return 1
    fi
}

check_aws_credentials() {
    if aws sts get-caller-identity &> /dev/null; then
        echo -e "${GREEN}✅ AWS credentials are configured${NC}"
        aws sts get-caller-identity --query 'Account' --output text
        return 0
    else
        echo -e "${RED}❌ AWS credentials not configured${NC}"
        return 1
    fi
}

# Start checks
echo "🔧 Checking Prerequisites..."
echo

# Check AWS CLI
if check_command "aws"; then
    AWS_CLI_VERSION=$(aws --version 2>&1 | cut -d/ -f2 | cut -d' ' -f1)
    echo "   Version: $AWS_CLI_VERSION"
else
    echo -e "${YELLOW}📥 Install AWS CLI: https://aws.amazon.com/cli/${NC}"
    MISSING_PREREQS=true
fi

echo

# Check Node.js
if check_command "node"; then
    NODE_VERSION=$(node --version)
    echo "   Version: $NODE_VERSION"
else
    echo -e "${YELLOW}📥 Install Node.js: https://nodejs.org/${NC}"
    MISSING_PREREQS=true
fi

echo

# Check npm
if check_command "npm"; then
    NPM_VERSION=$(npm --version)
    echo "   Version: $NPM_VERSION"
fi

echo

# Check Git
if check_command "git"; then
    GIT_VERSION=$(git --version)
    echo "   Version: $GIT_VERSION"
else
    echo -e "${YELLOW}📥 Install Git: https://git-scm.com/${NC}"
    MISSING_PREREQS=true
fi

echo

# Check AWS credentials
echo "🔐 Checking AWS Configuration..."
if check_aws_credentials; then
    AWS_REGION=$(aws configure get region)
    echo "   Region: ${AWS_REGION:-us-east-1}"
else
    echo -e "${YELLOW}⚙️  Configure AWS: aws configure${NC}"
    MISSING_PREREQS=true
fi

echo

# Check if jq is available (for JSON parsing)
if check_command "jq"; then
    JQ_VERSION=$(jq --version)
    echo "   Version: $JQ_VERSION"
else
    echo -e "${YELLOW}📥 Install jq for JSON parsing (optional but recommended)${NC}"
fi

echo

# Summary
echo "📋 Prerequisites Summary"
echo "======================="

if [ "$MISSING_PREREQS" = true ]; then
    echo -e "${RED}❌ Some prerequisites are missing${NC}"
    echo
    echo "🛠️  Required Actions:"
    echo "1. Install missing tools listed above"
    echo "2. Configure AWS credentials: aws configure"
    echo "3. Run this script again to verify"
    echo
    echo "💡 Quick Setup Commands:"
    echo "   # Configure AWS"
    echo "   aws configure"
    echo "   # Enter your Access Key ID, Secret Key, Region (us-east-1), Format (json)"
    echo
    exit 1
else
    echo -e "${GREEN}✅ All prerequisites are met!${NC}"
    echo
    echo "🚀 Ready for AWS deployment!"
    echo
    echo "Next steps:"
    echo "1. Run: ./aws-scripts/1-setup-aws-infrastructure.sh"
    echo "2. Or run: ./DEPLOY_TO_AWS.bat for full automation"
    echo
fi

# Check AWS account limits and permissions
echo "🔍 Checking AWS Account Status..."
echo

# Check EC2 limits
EC2_LIMIT=$(aws ec2 describe-account-attributes --attribute-names max-instances --query 'AccountAttributes[0].AttributeValues[0].AttributeValue' --output text 2>/dev/null)
if [ "$EC2_LIMIT" ]; then
    echo -e "${GREEN}✅ EC2 instance limit: $EC2_LIMIT${NC}"
else
    echo -e "${YELLOW}⚠️  Could not check EC2 limits${NC}"
fi

# Check VPC limits
VPC_LIMIT=$(aws ec2 describe-account-attributes --attribute-names max-vpcs --query 'AccountAttributes[0].AttributeValues[0].AttributeValue' --output text 2>/dev/null)
if [ "$VPC_LIMIT" ]; then
    echo -e "${GREEN}✅ VPC limit: $VPC_LIMIT${NC}"
else
    echo -e "${YELLOW}⚠️  Could not check VPC limits${NC}"
fi

echo

# Estimated costs
echo "💰 Estimated AWS Costs"
echo "====================="
echo "Monthly estimates for ElderCare AI:"
echo "• EC2 t3.micro (Backend): ~$8-15"
echo "• DocumentDB (Database): ~$50-100"
echo "• S3 (Storage): ~$1-5"
echo "• Bedrock AI: ~$10-50 (usage-based)"
echo "• SES/SNS (Notifications): ~$1-10"
echo "• CloudWatch (Monitoring): ~$5-15"
echo "• Total: ~$75-200/month"
echo
echo "🆓 Free Tier Benefits (12 months):"
echo "• EC2: 750 hours/month free"
echo "• S3: 5GB storage free"
echo "• SES: 62,000 emails/month free"
echo "• SNS: 1,000 SMS/month free"
echo

echo "🎯 Ready to proceed with AWS deployment!"