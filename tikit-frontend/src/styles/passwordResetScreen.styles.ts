import { StyleSheet } from 'react-native';

export function getStyles(theme: 'dark' | 'light' | 'otaku') {
  const isDark = theme === 'dark';
  const isOtaku = theme === 'otaku';
  const textColor = isDark || isOtaku ? '#FFFFFF' : '#111827';
  const subtitleColor = isDark ? '#9CA3AF' : isOtaku ? '#C084FC' : '#6B7280';
  const bgColor = isDark ? '#111827' : isOtaku ? '#FFF0F5' : '#F9FAFB';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bgColor,
    },
    header: {
      paddingTop: 50,
      paddingHorizontal: 20,
      paddingBottom: 20,
      backgroundColor: isDark ? '#1F2937' : isOtaku ? '#FFE4E1' : '#FFFFFF',
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#374151' : '#E5E7EB',
    },
    backButton: {
      marginBottom: 10,
    },
    backButtonText: {
      fontSize: 16,
      color: isDark ? '#60A5FA' : '#2563EB',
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
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      color: textColor,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
      fontSize: 15,
    },
    placeholder: {
      color: isDark ? '#6B7280' : '#9CA3AF',
    },
    verifySection: {
      gap: 8,
    },
    verifyInputWrapper: {
      gap: 6,
    },
    sendCodeButton: {
      backgroundColor: isDark ? '#374151' : '#E5E7EB',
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
