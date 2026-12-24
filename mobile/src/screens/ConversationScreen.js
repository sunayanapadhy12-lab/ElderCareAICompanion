import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Avatar,
  IconButton,
  Chip,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSocket } from '../contexts/SocketContext';
import { conversationService } from '../services/conversationService';

export default function ConversationScreen({ navigation }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [suggestions, setSuggestions] = useState([
    "How are you feeling today?",
    "Tell me about your medications",
    "I need help with something",
    "I'm feeling worried",
    "What should I do today?"
  ]);
  const flatListRef = useRef(null);

  useEffect(() => {
    // Load recent conversation or start new one
    loadRecentConversation();
    
    // Setup socket listeners for real-time updates
    if (socket) {
      socket.on('emergency_detected', handleEmergencyDetected);
    }

    return () => {
      if (socket) {
        socket.off('emergency_detected', handleEmergencyDetected);
      }
    };
  }, [socket]);

  const loadRecentConversation = async () => {
    try {
      const response = await conversationService.getConversations(1, 1);
      if (response.conversations && response.conversations.length > 0) {
        const recentConversation = response.conversations[0];
        setConversationId(recentConversation._id);
        
        // Load full conversation details
        const fullConversation = await conversationService.getConversation(recentConversation._id);
        setMessages(fullConversation.messages || []);
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
  };

  const handleEmergencyDetected = (data) => {
    Alert.alert(
      'Emergency Detected',
      'I noticed you might need help. Are you okay?',
      [
        { text: 'I\'m Fine', style: 'cancel' },
        { text: 'Get Help', onPress: () => navigation.navigate('Emergency') },
      ]
    );
  };

  const sendMessage = async (messageText = inputText) => {
    if (!messageText.trim()) return;

    const userMessage = {
      role: 'user',
      content: messageText.trim(),
      type: 'text',
      timestamp: new Date(),
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      let response;
      
      if (conversationId) {
        // Send to existing conversation
        response = await conversationService.sendMessage(conversationId, messageText.trim());
      } else {
        // Start new conversation
        response = await conversationService.startConversation(messageText.trim());
        setConversationId(response.conversation._id);
      }

      // Add AI response
      const aiMessage = {
        role: 'assistant',
        content: response.aiResponse,
        type: 'text',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);

      // Check for emergency alerts
      if (response.conversation?.context?.emergencyLevel !== 'none') {
        handleEmergencyDetected({
          emergencyLevel: response.conversation.context.emergencyLevel
        });
      }

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Add error message
      const errorMessage = {
        role: 'assistant',
        content: "I'm having trouble responding right now. Please try again in a moment.",
        type: 'text',
        timestamp: new Date(),
        isError: true,
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionPress = (suggestion) => {
    sendMessage(suggestion);
  };

  const renderMessage = ({ item, index }) => {
    const isUser = item.role === 'user';
    const isLastMessage = index === messages.length - 1;

    return (
      <View style={[
        styles.messageContainer,
        isUser ? styles.userMessageContainer : styles.aiMessageContainer
      ]}>
        {!isUser && (
          <Avatar.Icon
            size={40}
            icon="robot"
            style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
          />
        )}
        
        <View style={[
          styles.messageBubble,
          isUser ? styles.userBubble : styles.aiBubble,
          { backgroundColor: isUser ? theme.colors.primary : theme.colors.surface }
        ]}>
          <Text style={[
            styles.messageText,
            { color: isUser ? 'white' : theme.colors.text }
          ]}>
            {item.content}
          </Text>
          
          <Text style={[
            styles.messageTime,
            { color: isUser ? 'rgba(255,255,255,0.7)' : theme.colors.placeholder }
          ]}>
            {conversationService.formatMessageTime(item.timestamp)}
          </Text>
        </View>

        {isUser && (
          <Avatar.Text
            size={40}
            label={user?.name?.charAt(0) || 'U'}
            style={[styles.avatar, { backgroundColor: theme.colors.accent }]}
          />
        )}
      </View>
    );
  };

  const renderSuggestions = () => {
    if (messages.length > 0) return null;

    return (
      <View style={styles.suggestionsContainer}>
        <Text style={styles.suggestionsTitle}>Try asking me about:</Text>
        <View style={styles.suggestionsGrid}>
          {suggestions.map((suggestion, index) => (
            <Chip
              key={index}
              mode="outlined"
              onPress={() => handleSuggestionPress(suggestion)}
              style={styles.suggestionChip}
              textStyle={styles.suggestionText}
            >
              {suggestion}
            </Chip>
          ))}
        </View>
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    messagesList: {
      flex: 1,
      paddingHorizontal: 16,
    },
    messageContainer: {
      flexDirection: 'row',
      marginVertical: 8,
      alignItems: 'flex-end',
    },
    userMessageContainer: {
      justifyContent: 'flex-end',
    },
    aiMessageContainer: {
      justifyContent: 'flex-start',
    },
    avatar: {
      marginHorizontal: 8,
    },
    messageBubble: {
      maxWidth: '70%',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 20,
      elevation: 2,
    },
    userBubble: {
      borderBottomRightRadius: 4,
    },
    aiBubble: {
      borderBottomLeftRadius: 4,
    },
    messageText: {
      fontSize: 16,
      lineHeight: 22,
    },
    messageTime: {
      fontSize: 12,
      marginTop: 4,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: theme.colors.surface,
      elevation: 4,
    },
    textInput: {
      flex: 1,
      marginRight: 12,
      fontSize: 16,
    },
    sendButton: {
      borderRadius: 25,
    },
    voiceButton: {
      marginLeft: 8,
    },
    suggestionsContainer: {
      padding: 20,
      alignItems: 'center',
    },
    suggestionsTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 16,
      textAlign: 'center',
    },
    suggestionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
    },
    suggestionChip: {
      margin: 4,
      backgroundColor: theme.colors.surface,
    },
    suggestionText: {
      fontSize: 14,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
    },
    emptyIcon: {
      marginBottom: 16,
    },
    emptyTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontSize: 16,
      color: theme.colors.placeholder,
      textAlign: 'center',
      lineHeight: 24,
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    loadingText: {
      marginLeft: 8,
      fontSize: 14,
      color: theme.colors.placeholder,
      fontStyle: 'italic',
    },
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {messages.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon 
            name="chat" 
            size={80} 
            color={theme.colors.primary} 
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyTitle}>Hello {user?.name}!</Text>
          <Text style={styles.emptySubtitle}>
            I'm your AI companion. I'm here to help with your health, medications, 
            and provide friendly conversation. How can I assist you today?
          </Text>
          {renderSuggestions()}
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item, index) => index.toString()}
          style={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          onLayout={() => flatListRef.current?.scrollToEnd()}
        />
      )}

      {loading && (
        <View style={styles.loadingContainer}>
          <Icon name="more-horiz" size={24} color={theme.colors.primary} />
          <Text style={styles.loadingText}>AI is thinking...</Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          mode="outlined"
          placeholder="Type your message..."
          value={inputText}
          onChangeText={setInputText}
          style={styles.textInput}
          multiline
          maxLength={500}
          onSubmitEditing={() => sendMessage()}
          disabled={loading}
        />
        
        <IconButton
          icon="send"
          mode="contained"
          size={24}
          onPress={() => sendMessage()}
          disabled={loading || !inputText.trim()}
          style={styles.sendButton}
        />
        
        <IconButton
          icon="microphone"
          size={24}
          onPress={() => Alert.alert('Voice Input', 'Voice input coming soon!')}
          style={styles.voiceButton}
        />
      </View>
    </KeyboardAvoidingView>
  );
}