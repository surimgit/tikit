import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';

interface CreateCardModalProps {
  onSelectScan: () => void;
  onSelectManual: () => void;
  onClose: () => void;
}

export function CreateCardModal({ onSelectScan, onSelectManual, onClose }: CreateCardModalProps) {
  return (
    <Modal visible={true} transparent animationType="fade">
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>명함 생성 방법 선택</Text>
          
          <TouchableOpacity style={styles.option} onPress={onSelectScan}>
            <Text style={styles.optionIcon}>📷</Text>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>명함 스캔</Text>
              <Text style={styles.optionDescription}>카메라로 명함을 스캔하여 자동 입력</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.option} onPress={onSelectManual}>
            <Text style={styles.optionIcon}>✏️</Text>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>직접 입력</Text>
              <Text style={styles.optionDescription}>정보를 직접 입력하여 명함 생성</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>취소</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: '#1F2937',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151',
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  optionIcon: {
    fontSize: 32,
  },
  optionText: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  optionDescription: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  arrow: {
    fontSize: 24,
    color: '#6B7280',
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
});
