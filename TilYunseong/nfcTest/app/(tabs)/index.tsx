import { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Alert, ScrollView, TextInput } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useNFC } from '@/hooks/nfc/useNFC';

export default function HomeScreen() {
  const { 
    isSupported, 
    isEnabled, 
    tag, 
    isReading, 
    error,
    startReading, 
    stopReading, 
    writeText,
    getTextFromTag,
    openSettings 
  } = useNFC();

  const [textToWrite, setTextToWrite] = useState<string>('');

  const handleStartReading = async () => {
    await startReading();
  };

  const handleStopReading = async () => {
    await stopReading();
  };

  const handleWriteTag = async () => {
    if (!textToWrite.trim()) {
      Alert.alert('Error', 'Please enter text to write');
      return;
    }

    Alert.alert(
      'Write to NFC Tag',
      'Place your NFC tag near the device',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Write',
          onPress: async () => {
            const success = await writeText(textToWrite);
            if (success) {
              Alert.alert('Success', 'Text written to NFC tag');
              setTextToWrite('');
            } else {
              Alert.alert('Error', 'Failed to write to NFC tag');
            }
          },
        },
      ]
    );
  };

  const handleOpenSettings = () => {
    openSettings();
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>NFC Reader/Writer</ThemedText>

        {/* NFC Status */}
        <ThemedView style={styles.statusContainer}>
          <ThemedText type="subtitle">NFC Status</ThemedText>
          <ThemedText>Supported: {isSupported ? '✅ Yes' : '❌ No'}</ThemedText>
          <ThemedText>Enabled: {isEnabled ? '✅ Yes' : '❌ No'}</ThemedText>
          
          {!isEnabled && isSupported && (
            <TouchableOpacity style={styles.button} onPress={handleOpenSettings}>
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

        {/* Read Section */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Read NFC Tag</ThemedText>
          
          <TouchableOpacity 
            style={[styles.button, isReading && styles.buttonActive]}
            onPress={isReading ? handleStopReading : handleStartReading}
            disabled={!isSupported || !isEnabled}
          >
            <ThemedText style={styles.buttonText}>
              {isReading ? '⏹️ Stop Reading' : '📖 Start Reading'}
            </ThemedText>
          </TouchableOpacity>

          {tag && (
            <ThemedView style={styles.tagInfo}>
              <ThemedText type="defaultSemiBold">Tag Information:</ThemedText>
              <ThemedText>ID: {tag.id}</ThemedText>
              <ThemedText>Tech Types: {tag.techTypes.join(', ')}</ThemedText>
              
              {getTextFromTag(tag) && (
                <ThemedView style={styles.tagContent}>
                  <ThemedText type="defaultSemiBold">Content:</ThemedText>
                  <ThemedText>{getTextFromTag(tag)}</ThemedText>
                </ThemedView>
              )}
            </ThemedView>
          )}
        </ThemedView>

        {/* Write Section */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Write to NFC Tag</ThemedText>
          
          <ThemedView style={styles.inputContainer}>
            <ThemedText>Text to write:</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="Enter text to write"
              value={textToWrite}
              onChangeText={setTextToWrite}
              autoCapitalize="none"
            />
          </ThemedView>

          <TouchableOpacity 
            style={styles.button}
            onPress={handleWriteTag}
            disabled={!isSupported || !isEnabled || !textToWrite.trim()}
          >
            <ThemedText style={styles.buttonText}>✍️ Write to Tag</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {/* Instructions */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Instructions</ThemedText>
          <ThemedText>1. Ensure NFC is enabled on your device</ThemedText>
          <ThemedText>2. Tap 'Start Reading' to scan NFC tags</ThemedText>
          <ThemedText>3. Place your device near an NFC tag</ThemedText>
          <ThemedText>4. To write, enter text and tap 'Write to Tag'</ThemedText>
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
  tagInfo: {
    marginTop: 15,
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    gap: 8,
  },
  tagContent: {
    marginTop: 10,
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#C8E6C9',
    gap: 5,
  },
  inputContainer: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    minHeight: 50,
  },
});

