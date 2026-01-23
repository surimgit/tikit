import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { createCardModalStyles } from '@/styles/createCardModal.styles';

const styles = createCardModalStyles;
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

