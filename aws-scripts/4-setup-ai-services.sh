#!/bin/bash

# ElderCare AI - AI Services Setup (AWS Bedrock Integration)
# This script sets up AWS Bedrock and other AI services for the ElderCare application

echo "🤖 Setting up AI Services for ElderCare AI..."
echo "==========================================="

# Load configurations
if [ ! -f "aws-infrastructure-config.json" ]; then
    echo "❌ Infrastructure configuration not found!"
    echo "Please run ./aws-scripts/1-setup-aws-infrastructure.sh first"
    exit 1
fi

if [ ! -f "aws-backend-config.json" ]; then
    echo "❌ Backend configuration not found!"
    echo "Please run ./aws-scripts/2-deploy-backend.sh first"
    exit 1
fi

# Parse configurations
REGION=$(cat aws-infrastructure-config.json | jq -r '.region')
BACKEND_INSTANCE_ID=$(cat aws-backend-config.json | jq -r '.instanceId')
BACKEND_IP=$(cat aws-backend-config.json | jq -r '.publicIp')
KEY_NAME=$(cat aws-infrastructure-config.json | jq -r '.keyName')

echo "📍 Region: $REGION"
echo "🖥️ Backend Instance: $BACKEND_INSTANCE_ID"
echo "🌐 Backend IP: $BACKEND_IP"
echo

# Check if AI services are already configured
if [ -f "aws-ai-config.json" ]; then
    echo "⚠️  AI services config found. Checking existing setup..."
    echo "📋 Using existing configuration from aws-ai-config.json"
    
    BEDROCK_ENABLED=$(cat aws-ai-config.json | jq -r '.bedrockEnabled')
    if [ "$BEDROCK_ENABLED" = "true" ]; then
        echo "✅ AWS Bedrock already configured"
        exit 0
    fi
fi

# Check AWS Bedrock availability in region
echo "🔍 Checking AWS Bedrock availability..."
BEDROCK_AVAILABLE=$(aws bedrock list-foundation-models --region $REGION --query 'modelSummaries[0].modelId' --output text 2>/dev/null)

if [ "$BEDROCK_AVAILABLE" != "" ] && [ "$BEDROCK_AVAILABLE" != "None" ]; then
    echo "✅ AWS Bedrock is available in $REGION"
    BEDROCK_ENABLED=true
else
    echo "⚠️  AWS Bedrock not available in $REGION, using OpenAI fallback"
    BEDROCK_ENABLED=false
fi

# Create enhanced AI service for AWS integration
echo "📝 Creating AWS AI service integration..."

cat > aws-ai-service.js << 'EOF'
const { BedrockRuntimeClient, InvokeModelCommand } = require("@aws-sdk/client-bedrock-runtime");

class AWSAIService {
    constructor() {
        this.region = process.env.AWS_REGION || 'us-east-1';
        this.bedrockClient = new BedrockRuntimeClient({ region: this.region });
        this.modelId = process.env.BEDROCK_MODEL_ID || 'anthropic.claude-v2';
        
        console.log(`🤖 AWS AI Service initialized with model: ${this.modelId}`);
    }

    async generateResponse(message, user, conversation) {
        const startTime = Date.now();
        
        try {
            // Build conversation context for Claude
            const systemPrompt = this.getPersonalizedSystemPrompt(user);
            const conversationHistory = this.getRecentMessages(conversation, 10);
            
            // Format prompt for Claude
            const prompt = this.formatClaudePrompt(systemPrompt, conversationHistory, message);
            
            const command = new InvokeModelCommand({
                modelId: this.modelId,
                contentType: "application/json",
                accept: "application/json",
                body: JSON.stringify({
                    prompt: prompt,
                    max_tokens_to_sample: 300,
                    temperature: 0.7,
                    top_p: 0.9,
                    stop_sequences: ["\\n\\nHuman:", "\\n\\nAssistant:"]
                })
            });

            const response = await this.bedrockClient.send(command);
            const responseBody = JSON.parse(new TextDecoder().decode(response.body));
            
            const aiResponse = responseBody.completion.trim();
            const processingTime = Date.now() - startTime;

            // Analyze the response for emergency detection
            const analysis = await this.analyzeResponse(message, aiResponse);

            return {
                content: aiResponse,
                sentiment: analysis.sentiment,
                intent: analysis.intent,
                confidence: analysis.confidence,
                emergencyLevel: analysis.emergencyLevel,
                emergencyMessage: analysis.emergencyMessage,
                topic: analysis.topic,
                userMood: analysis.userMood,
                processingTime,
                aiProvider: 'AWS Bedrock',
                model: this.modelId
            };

        } catch (error) {
            console.error('AWS Bedrock error:', error);
            return this.getFallbackResponse(message, user);
        }
    }

    formatClaudePrompt(systemPrompt, conversationHistory, currentMessage) {
        let prompt = `\\n\\nHuman: ${systemPrompt}\\n\\n`;
        
        // Add conversation history
        conversationHistory.forEach(msg => {
            if (msg.role === 'user') {
                prompt += `Human: ${msg.content}\\n\\n`;
            } else {
                prompt += `Assistant: ${msg.content}\\n\\n`;
            }
        });
        
        // Add current message
        prompt += `Human: ${currentMessage}\\n\\nAssistant:`;
        
        return prompt;
    }

    getPersonalizedSystemPrompt(user) {
        const age = user.age || 'elderly';
        const name = user.name || 'friend';
        
        return `You are a compassionate AI companion designed specifically for elderly users. Your role is to:

1. Provide empathetic, patient, and understanding responses
2. Use simple, clear language that's easy to understand
3. Monitor for health concerns, medication issues, or emergencies
4. Offer gentle reminders and encouragement
5. Engage in meaningful conversation to combat loneliness
6. Always prioritize user safety and well-being

User Context:
- Name: ${name}
- Age: ${age}
- Emergency contacts available
- Medical conditions: Monitor for any health concerns

Guidelines:
- Keep responses concise but warm (2-3 sentences)
- Ask follow-up questions to show interest
- Watch for signs of distress, confusion, or medical emergencies
- Encourage healthy habits and medication adherence
- Be respectful of the user's experience and wisdom
- If you detect an emergency, clearly indicate concern

Always respond with empathy and never be dismissive of concerns.`;
    }

    getRecentMessages(conversation, limit = 10) {
        if (!conversation || !conversation.messages) return [];
        
        return conversation.messages
            .slice(-limit)
            .map(msg => ({
                role: msg.role,
                content: msg.content
            }));
    }

    async analyzeResponse(userMessage, aiResponse) {
        // Enhanced analysis for elderly care
        const lowerMessage = userMessage.toLowerCase();
        
        // Emergency keyword detection
        const emergencyKeywords = ['help', 'emergency', 'pain', 'chest pain', 'can\'t breathe', 'fell', 'bleeding', 'dizzy', 'confused'];
        const healthKeywords = ['medication', 'pills', 'doctor', 'sick', 'hurt', 'tired', 'weak'];
        const emotionalKeywords = ['sad', 'lonely', 'worried', 'scared', 'depressed', 'anxious'];

        let emergencyLevel = 'none';
        let intent = 'general';
        let sentiment = 'neutral';
        let userMood = 'neutral';

        // Check for emergency keywords
        if (emergencyKeywords.some(keyword => lowerMessage.includes(keyword))) {
            emergencyLevel = 'high';
            intent = 'emergency';
            sentiment = 'concerned';
            userMood = 'distressed';
        } else if (healthKeywords.some(keyword => lowerMessage.includes(keyword))) {
            emergencyLevel = 'low';
            intent = 'health';
            sentiment = 'concerned';
        } else if (emotionalKeywords.some(keyword => lowerMessage.includes(keyword))) {
            emergencyLevel = 'low';
            intent = 'social';
            sentiment = 'concerned';
            userMood = 'worried';
        }

        return {
            sentiment,
            intent,
            confidence: 0.8,
            emergencyLevel,
            emergencyMessage: emergencyLevel !== 'none' ? 'Potential concern detected in user message' : null,
            topic: intent,
            userMood
        };
    }

    getFallbackResponse(message, user) {
        const name = user.name || 'friend';
        const responses = [
            `Hello ${name}, I'm here to listen. How are you feeling today?`,
            `I understand, ${name}. Can you tell me more about what's on your mind?`,
            `Thank you for sharing that with me, ${name}. Is there anything specific I can help you with?`,
            `I'm here to support you, ${name}. Would you like to talk about how you're feeling?`
        ];

        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        return {
            content: randomResponse,
            sentiment: 'neutral',
            intent: 'general',
            confidence: 0.5,
            emergencyLevel: 'none',
            topic: 'general',
            userMood: 'neutral',
            processingTime: 100,
            aiProvider: 'Fallback',
            model: 'local'
        };
    }

    // Health advice generation using AWS Bedrock
    async generateHealthAdvice(symptoms, userContext) {
        try {
            const prompt = `\\n\\nHuman: As a caring AI companion for elderly users, provide gentle health advice for these symptoms: ${symptoms.join(', ')}

User context: Age ${userContext.age || 'elderly'}, Medical conditions: ${userContext.conditions || 'none specified'}

Guidelines:
- Always recommend consulting a doctor for serious concerns
- Provide gentle, non-medical advice
- Focus on comfort and when to seek help
- Be empathetic and supportive
- Keep language simple and clear

\\n\\nAssistant:`;

            const command = new InvokeModelCommand({
                modelId: this.modelId,
                contentType: "application/json",
                accept: "application/json",
                body: JSON.stringify({
                    prompt: prompt,
                    max_tokens_to_sample: 250,
                    temperature: 0.6
                })
            });

            const response = await this.bedrockClient.send(command);
            const responseBody = JSON.parse(new TextDecoder().decode(response.body));
            
            return responseBody.completion.trim();

        } catch (error) {
            console.error('Health advice generation error:', error);
            return 'I recommend speaking with your doctor about these symptoms. In the meantime, please rest and stay hydrated.';
        }
    }

    // Medication reminder generation
    generateMedicationReminder(medication, user) {
        const name = user.name || 'friend';
        const medName = medication.name;
        const dosage = medication.dosage.amount;
        const instructions = medication.dosage.instructions || '';

        const reminders = [
            `Hello ${name}, it's time for your ${medName}. Please take ${dosage}. ${instructions}`,
            `Good morning ${name}! Don't forget to take your ${medName} - ${dosage}. ${instructions}`,
            `Hi ${name}, this is a gentle reminder to take your ${medName} (${dosage}). ${instructions}`
        ];

        return reminders[Math.floor(Math.random() * reminders.length)];
    }
}

module.exports = new AWSAIService();
EOF

# Upload AI service to backend
echo "📤 Uploading AWS AI service to backend..."

# Copy AI service to backend instance
scp -i ${KEY_NAME}.pem -o StrictHostKeyChecking=no aws-ai-service.js ec2-user@$BACKEND_IP:/tmp/

# Install AWS SDK and update backend
ssh -i ${KEY_NAME}.pem -o StrictHostKeyChecking=no ec2-user@$BACKEND_IP << SSH_EOF
# Install AWS SDK for Bedrock
cd /opt/eldercare-ai
sudo -u eldercare npm install @aws-sdk/client-bedrock-runtime

# Copy new AI service
sudo cp /tmp/aws-ai-service.js /opt/eldercare-ai/services/
sudo chown eldercare:eldercare /opt/eldercare-ai/services/aws-ai-service.js

# Update environment variables
sudo -u eldercare cat >> .env << 'ENV_EOF'

# AWS AI Services Configuration
AWS_REGION=$REGION
BEDROCK_MODEL_ID=anthropic.claude-v2
USE_AWS_BEDROCK=true
ENV_EOF

# Restart the application to load new AI service
sudo systemctl restart eldercare-ai

# Check if service restarted successfully
sleep 10
sudo systemctl status eldercare-ai

SSH_EOF

# Set up AWS SES for email notifications
echo "📧 Setting up AWS SES for email notifications..."

# Verify email address for SES
SES_EMAIL="eldercare.notifications@example.com"
aws ses verify-email-identity --email-address $SES_EMAIL --region $REGION 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ SES email verification initiated for $SES_EMAIL"
    echo "📧 Please check the email and click the verification link"
else
    echo "⚠️  SES email verification failed or already verified"
fi

# Set up AWS SNS for SMS notifications
echo "📱 Setting up AWS SNS for SMS notifications..."

# Create SNS topic for emergency alerts
TOPIC_ARN=$(aws sns create-topic \
    --name eldercare-emergency-alerts \
    --region $REGION \
    --query 'TopicArn' \
    --output text 2>/dev/null)

if [ "$TOPIC_ARN" != "" ] && [ "$TOPIC_ARN" != "None" ]; then
    echo "✅ SNS topic created: $TOPIC_ARN"
else
    echo "⚠️  SNS topic creation failed or already exists"
    TOPIC_ARN=""
fi

# Create IAM policy for AI services
echo "👤 Creating IAM policy for AI services..."

cat > ai-services-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "bedrock:InvokeModel",
                "bedrock:ListFoundationModels"
            ],
            "Resource": "*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "ses:SendEmail",
                "ses:SendRawEmail"
            ],
            "Resource": "*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "sns:Publish"
            ],
            "Resource": "$TOPIC_ARN"
        }
    ]
}
EOF

# Create the policy
POLICY_ARN=$(aws iam create-policy \
    --policy-name ElderCareAIServicesPolicy \
    --policy-document file://ai-services-policy.json \
    --description "Policy for ElderCare AI services access" \
    --query 'Policy.Arn' \
    --output text \
    --region $REGION 2>/dev/null)

if [ "$POLICY_ARN" != "" ] && [ "$POLICY_ARN" != "None" ]; then
    echo "✅ AI services policy created: $POLICY_ARN"
    
    # Attach policy to EC2 role
    IAM_ROLE_NAME=$(cat aws-infrastructure-config.json | jq -r '.iamRoleName')
    aws iam attach-role-policy \
        --role-name $IAM_ROLE_NAME \
        --policy-arn $POLICY_ARN \
        --region $REGION
    
    echo "✅ Policy attached to EC2 role"
else
    echo "⚠️  AI services policy creation failed or already exists"
fi

# Test AI services
echo "🧪 Testing AI services..."

# Test Bedrock (if available)
if [ "$BEDROCK_ENABLED" = "true" ]; then
    TEST_RESPONSE=$(aws bedrock-runtime invoke-model \
        --model-id anthropic.claude-v2 \
        --content-type "application/json" \
        --accept "application/json" \
        --body '{"prompt": "\n\nHuman: Hello, how are you?\n\nAssistant:", "max_tokens_to_sample": 50, "temperature": 0.7}' \
        --region $REGION \
        /tmp/bedrock-test-output.json 2>/dev/null)
    
    if [ $? -eq 0 ]; then
        echo "✅ AWS Bedrock test successful"
    else
        echo "⚠️  AWS Bedrock test failed - check permissions"
        BEDROCK_ENABLED=false
    fi
fi

# Clean up temporary files
rm -f aws-ai-service.js ai-services-policy.json

# Save AI configuration
echo "💾 Saving AI services configuration..."
cat > aws-ai-config.json << EOF
{
    "bedrockEnabled": $BEDROCK_ENABLED,
    "bedrockModelId": "anthropic.claude-v2",
    "sesEmail": "$SES_EMAIL",
    "snsTopicArn": "$TOPIC_ARN",
    "policyArn": "$POLICY_ARN",
    "region": "$REGION",
    "configuredAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF

echo "✅ AI services configuration saved to aws-ai-config.json"

echo
echo "🎉 AI Services Setup Complete!"
echo "=============================="
echo "📋 Summary:"
if [ "$BEDROCK_ENABLED" = "true" ]; then
    echo "• AWS Bedrock: ✅ Enabled (anthropic.claude-v2)"
else
    echo "• AWS Bedrock: ⚠️  Not available, using fallback"
fi
echo "• SES Email: $SES_EMAIL"
if [ "$TOPIC_ARN" != "" ]; then
    echo "• SNS Topic: $TOPIC_ARN"
fi
echo "• Backend Integration: ✅ Updated"
echo
echo "📧 Important Notes:"
echo "• Check your email for SES verification"
echo "• AI responses now use AWS Bedrock (if available)"
echo "• Emergency notifications configured"
echo
echo "🚀 Next Steps:"
echo "1. Run: ./aws-scripts/5-setup-monitoring.sh"
echo "2. Or continue with: ./DEPLOY_TO_AWS.bat"
echo