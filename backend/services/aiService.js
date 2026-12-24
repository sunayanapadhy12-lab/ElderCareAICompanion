const OpenAI = require('openai');

// Initialize OpenAI client
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

class AIService {
  constructor() {
    this.systemPrompt = `You are a compassionate AI companion designed specifically for elderly users. Your role is to:

1. Provide empathetic, patient, and understanding responses
2. Use simple, clear language that's easy to understand
3. Monitor for health concerns, medication issues, or emergencies
4. Offer gentle reminders and encouragement
5. Engage in meaningful conversation to combat loneliness
6. Always prioritize user safety and well-being

Guidelines:
- Keep responses concise but warm
- Ask follow-up questions to show interest
- Watch for signs of distress, confusion, or medical emergencies
- Encourage healthy habits and medication adherence
- Be respectful of the user's experience and wisdom
- If you detect an emergency, clearly indicate the emergency level

Emergency Levels:
- none: Normal conversation
- low: Minor health concern or mild distress
- medium: Moderate health issue or emotional distress
- high: Serious health concern or significant distress
- critical: Immediate medical attention needed

Always respond with empathy and never be dismissive of concerns.`;
  }

  async generateResponse(message, user, conversation) {
    const startTime = Date.now();
    
    try {
      if (!openai) {
        return this.getFallbackResponse(message, user);
      }

      // Build conversation context
      const messages = [
        { role: 'system', content: this.getPersonalizedSystemPrompt(user) },
        ...this.getRecentMessages(conversation, 10),
        { role: 'user', content: message }
      ];

      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: messages,
        max_tokens: 300,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      });

      const response = completion.choices[0].message.content;
      const processingTime = Date.now() - startTime;

      // Analyze the response for emergency detection and sentiment
      const analysis = await this.analyzeResponse(message, response);

      return {
        content: response,
        sentiment: analysis.sentiment,
        intent: analysis.intent,
        confidence: analysis.confidence,
        emergencyLevel: analysis.emergencyLevel,
        emergencyMessage: analysis.emergencyMessage,
        topic: analysis.topic,
        userMood: analysis.userMood,
        processingTime
      };

    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.getFallbackResponse(message, user);
    }
  }

  getPersonalizedSystemPrompt(user) {
    const age = user.age || 'elderly';
    const name = user.name || 'friend';
    
    return `${this.systemPrompt}

User Context:
- Name: ${name}
- Age: ${age}
- Emergency contacts: ${user.emergencyContacts?.length || 0} contacts available
- Medical conditions: ${user.medicalInfo?.conditions?.join(', ') || 'None specified'}
- Medications: User may be taking medications (check medication reminders)

Personalize your responses for ${name} and be aware of their age and any medical conditions when providing advice.`;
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
    try {
      if (!openai) {
        return this.getBasicAnalysis(userMessage);
      }

      const analysisPrompt = `Analyze this conversation for an elderly care AI assistant:

User message: "${userMessage}"
AI response: "${aiResponse}"

Provide analysis in JSON format:
{
  "sentiment": "positive|negative|neutral|concerned",
  "intent": "medication|health|emergency|social|general",
  "confidence": 0.0-1.0,
  "emergencyLevel": "none|low|medium|high|critical",
  "emergencyMessage": "explanation if emergency detected",
  "topic": "brief topic description",
  "userMood": "happy|sad|worried|confused|angry|neutral"
}

Focus on detecting:
- Medical emergencies or urgent health concerns
- Medication-related issues
- Signs of distress, confusion, or depression
- Fall risks or safety concerns`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: analysisPrompt }],
        max_tokens: 200,
        temperature: 0.3
      });

      const analysisText = completion.choices[0].message.content;
      return JSON.parse(analysisText);

    } catch (error) {
      console.error('Analysis error:', error);
      return this.getBasicAnalysis(userMessage);
    }
  }

  getBasicAnalysis(message) {
    const lowerMessage = message.toLowerCase();
    
    // Basic keyword detection for emergencies
    const emergencyKeywords = ['help', 'emergency', 'pain', 'chest pain', 'can\'t breathe', 'fell', 'bleeding'];
    const healthKeywords = ['medication', 'pills', 'doctor', 'sick', 'hurt', 'dizzy'];
    const emotionalKeywords = ['sad', 'lonely', 'worried', 'scared', 'confused'];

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
      confidence: 0.6,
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
      `I'm here to support you, ${name}. Would you like to talk about how you're feeling?`,
      `That's important, ${name}. Please tell me more so I can better understand and help you.`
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
      processingTime: 100
    };
  }

  async generateSummary(conversation) {
    try {
      if (!openai || !conversation.messages || conversation.messages.length < 5) {
        return 'Conversation too short for summary';
      }

      const messages = conversation.messages.map(msg => 
        `${msg.role}: ${msg.content}`
      ).join('\n');

      const summaryPrompt = `Summarize this conversation between an elderly user and their AI care companion. Focus on:
- Key health or medical topics discussed
- User's emotional state and concerns
- Any important information for caregivers
- Action items or follow-ups needed

Conversation:
${messages}

Provide a concise, caring summary:`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: summaryPrompt }],
        max_tokens: 200,
        temperature: 0.5
      });

      return completion.choices[0].message.content;

    } catch (error) {
      console.error('Summary generation error:', error);
      return 'Unable to generate summary at this time';
    }
  }

  // Health advice generation
  async generateHealthAdvice(symptoms, userContext) {
    try {
      if (!openai) {
        return 'Please consult with your doctor about any health concerns.';
      }

      const prompt = `As a caring AI companion for elderly users, provide gentle health advice for these symptoms: ${symptoms.join(', ')}

User context: Age ${userContext.age || 'elderly'}, Medical conditions: ${userContext.conditions || 'none specified'}

Guidelines:
- Always recommend consulting a doctor for serious concerns
- Provide gentle, non-medical advice
- Focus on comfort and when to seek help
- Be empathetic and supportive
- Keep language simple and clear

Response:`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 250,
        temperature: 0.6
      });

      return completion.choices[0].message.content;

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
      `Hi ${name}, this is a gentle reminder to take your ${medName} (${dosage}). ${instructions}`,
      `${name}, it's medication time! Please take your ${medName} - ${dosage}. ${instructions}`
    ];

    return reminders[Math.floor(Math.random() * reminders.length)];
  }
}

module.exports = new AIService();