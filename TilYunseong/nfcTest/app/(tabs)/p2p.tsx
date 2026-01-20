import { useState } from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, Alert, TextInput, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useNFC } from '@/hooks/nfc/useNFC';

export default function P2PScreen() {
  const { 
    isSupported, 
    isEnabled,
    isPeerMode, 
    peerMessage, 
    peerMessages,
    peerStatus,
    error,
    initiatePeer, 
    respondPeer, 
    stopPeerMode,
    clearPeerHistory,
    openSettings 
  } = useNFC();

  const [messageToSend, setMessageToSend] = useState<string>('');

  const handleInitiatePeer = async () => {
    if (!messageToSend.trim()) {
      Alert.alert('Error', 'Please enter a message to send');
      return;
    }

    Alert.alert(
      'Send via NFC P2P',
      'Hold your device near another NFC device to send the message',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Send',
          onPress: async () => {
            const success = await initiatePeer(messageToSend);
            if (success) {
              Alert.alert('Success', 'Message sent successfully');
              setMessageToSend('');
            } else {
              Alert.alert('Error', 'Failed to send message');
            }
          },
        },
      ]
    );
  };

  const handleRespondPeer = async () => {
    Alert.alert(
      'Receive via NFC P2P',
      'Hold your device near the sender device to receive the message',
      [
        {
          text: 'Cancel',
          onPress: stopPeerMode,
          style: 'cancel',
        },
        {
          text: 'Ready',
          onPress: async () => {
            const success = await respondPeer();
            if (success) {
              Alert.alert('Success', 'Message received');
            } else {
              Alert.alert('Error', 'Failed to receive message');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>NFC P2P Communication</ThemedText>

        {/* NFC Status */}
        <ThemedView style={styles.statusContainer}>
          <ThemedText type="subtitle">Status</ThemedText>
          <ThemedText>Supported: {isSupported ? '✅ Yes' : '❌ No'}</ThemedText>
          <ThemedText>Enabled: {isEnabled ? '✅ Yes' : '❌ No'}</ThemedText>
          <ThemedText>P2P Active: {isPeerMode ? '🔄 Yes' : '❌ No'}</ThemedText>
          
          {!isEnabled && isSupported && (
            <TouchableOpacity style={styles.button} onPress={openSettings}>
              <ThemedText style={styles.buttonText}>Open NFC Settings</ThemedText>
            </TouchableOpacity>
          )}
        </ThemedView>

        {/* Error Display */}
        {error && (
          <ThemedView style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>❌ {error}</ThemedText>
          </ThemedView>
        )}

        {/* Send Section */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Send Message</ThemedText>
          <ThemedText style={styles.sectionDescription}>
            Become the sender and transmit a message to another NFC device
          </ThemedText>
          
          <ThemedView style={styles.inputContainer}>
            <ThemedText>Message to send:</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="Enter message"
              value={messageToSend}
              onChangeText={setMessageToSend}
              multiline
              maxLength={200}
            />
            <ThemedText style={styles.charCount}>
              {messageToSend.length}/200
            </ThemedText>
          </ThemedView>

          <TouchableOpacity 
            style={[styles.button, isPeerMode && styles.buttonDisabled]}
            onPress={handleInitiatePeer}
            disabled={!isSupported || !isEnabled || isPeerMode || !messageToSend.trim()}
          >
            <ThemedText style={styles.buttonText}>📤 Send via P2P</ThemedText>
          </TouchableOpacity>

          {peerStatus.messageStatus === 'sent' && (
            <ThemedView style={styles.statusBox}>
              <ThemedText type="defaultSemiBold">✅ Message Sent</ThemedText>
              <ThemedText style={styles.statusText}>
                "{peerStatus.lastSentMessage}"
              </ThemedText>
            </ThemedView>
          )}
        </ThemedView>

        {/* Receive Section */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Receive Message</ThemedText>
          <ThemedText style={styles.sectionDescription}>
            Become the receiver and accept messages from another NFC device
          </ThemedText>
          
          <TouchableOpacity 
            style={[styles.button, isPeerMode && styles.buttonActive]}
            onPress={isPeerMode ? stopPeerMode : handleRespondPeer}
            disabled={!isSupported || !isEnabled}
          >
            <ThemedText style={styles.buttonText}>
              {isPeerMode ? '⏹️ Stop Receiving' : '📥 Receive via P2P'}
            </ThemedText>
          </TouchableOpacity>

          {peerMessage && (
            <ThemedView style={styles.messageBox}>
              <ThemedText type="defaultSemiBold">Received Message:</ThemedText>
              <ThemedText style={styles.messageText}>{peerMessage.data}</ThemedText>
              <ThemedText style={styles.messageTime}>
                Time: {new Date(peerMessage.timestamp).toLocaleTimeString()}
              </ThemedText>
            </ThemedView>
          )}
        </ThemedView>

        {/* Message History */}
        {peerMessages.length > 0 && (
          <ThemedView style={styles.section}>
            <ThemedView style={styles.historyHeader}>
              <ThemedText type="subtitle">Message History</ThemedText>
              <TouchableOpacity onPress={clearPeerHistory}>
                <ThemedText style={styles.clearButton}>Clear</ThemedText>
              </TouchableOpacity>
            </ThemedView>

            {peerMessages.map((msg, index) => (
              <ThemedView key={msg.id} style={styles.historyItem}>
                <ThemedText type="defaultSemiBold">Message {index + 1}</ThemedText>
                <ThemedText style={styles.historyText}>{msg.data}</ThemedText>
                <ThemedText style={styles.historyTime}>
                  {new Date(msg.timestamp).toLocaleString()}
                </ThemedText>
              </ThemedView>
            ))}
          </ThemedView>
        )}

        {/* Instructions */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">How P2P Works</ThemedText>
          <ThemedText>1. Open this screen on two NFC devices</ThemedText>
          <ThemedText>2. On Device A: Enter a message and tap 'Send via P2P'</ThemedText>
          <ThemedText>3. On Device B: Tap 'Receive via P2P'</ThemedText>
          <ThemedText>4. Hold the devices back-to-back for 5-10 seconds</ThemedText>
          <ThemedText>5. The message will be transferred via NFC</ThemedText>
          <ThemedText style={styles.note}>
            ℹ️ Note: This uses NFC Forum Type 3/4 communication between devices
          </ThemedText>
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    marginBottom: 20,
    textAlign: 'center',
  },
  statusContainer: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    gap: 8,
  },
  section: {
    marginBottom: 20,
    padding: 15,
    borderRadius: 10,
    gap: 10,
  },
  sectionDescription: {
    fontSize: 13,
    opacity: 0.7,
    marginTop: 5,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonActive: {
    backgroundColor: '#FF3B30',
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorContainer: {
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  errorText: {
    color: '#FFFFFF',
  },
  inputContainer: {
    gap: 8,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    maxHeight: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    opacity: 0.6,
    textAlign: 'right',
  },
  messageBox: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    gap: 8,
    marginTop: 10,
  },
  messageText: {
    fontSize: 16,
    fontWeight: '500',
  },
  messageTime: {
    fontSize: 12,
    opacity: 0.6,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearButton: {
    color: '#007AFF',
    fontWeight: '600',
  },
  historyItem: {
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginTop: 10,
    gap: 6,
  },
  historyText: {
    fontSize: 14,
  },
  historyTime: {
    fontSize: 12,
    opacity: 0.6,
  },
  note: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    fontSize: 13,
  },
  statusBox: {
    backgroundColor: '#C8E6C9',
    padding: 12,
    borderRadius: 8,
    gap: 6,
    marginTop: 10,
  },
  statusText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
});
