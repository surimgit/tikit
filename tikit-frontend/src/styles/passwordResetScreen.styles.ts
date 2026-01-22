import { StyleSheet } from 'react-native';

export function getStyles() {
  const textColor = '#FFFFFF';
  const subtitleColor = '#9CA3AF';
  const bgColor = '#111827';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bgColor,
    },
    header: {
      paddingTop: 50,
      paddingHorizontal: 20,
      paddingBottom: 20,
      backgroundColor: '#1F2937',
      borderBottomWidth: 1,
      borderBottomColor: '#374151',
    },
    backButton: {
      marginBottom: 10,
    },
    backButtonText: {
      fontSize: 16,
      color: '#60A5FA',
      fontWeight: '600',
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: textColor,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: 20,
    },
    description: {
      fontSize: 14,
      color: subtitleColor,
      lineHeight: 20,
      marginBottom: 24,
      textAlign: 'center',
    },
    form: {
      gap: 16,
    },
    label: {
      fontSize: 14,
      color: textColor,
      fontWeight: '600',
      marginBottom: 6,
    },
    input: {
      height: 50,
      borderRadius: 12,
      paddingHorizontal: 16,
      backgroundColor: '#1F2937',
      color: textColor,
      borderWidth: 1,
      borderColor: '#374151',
      fontSize: 15,
    },
    placeholder: {
      color: '#6B7280',
    },
    verifySection: {
      gap: 8,
    },
    verifyInputWrapper: {
      gap: 6,
    },
    sendCodeButton: {
      backgroundColor: '#374151',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 10,
      alignSelf: 'flex-start',
    },
    sendCodeButtonText: {
      fontSize: 14,
      color: textColor,
      fontWeight: '600',
    },
    submitButton: {
      marginTop: 24,
      backgroundColor: '#2563EB',
      height: 54,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 5,
    },
    submitButtonDisabled: {
      backgroundColor: '#9CA3AF',
      shadowOpacity: 0.1,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
  });
}
