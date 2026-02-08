import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const accessPassTaggingStyles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(17, 24, 39, 0.95)', // bg-gray-900/95
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    modalContainer: {
        width: Math.min(SCREEN_WIDTH - 40, 380), // Match NFCExchange
        backgroundColor: '#1f2937', // bg-gray-900
        borderRadius: 24,
        padding: 32,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 10,
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
        height: 60,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 4,
    },
    statusTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 14,
        color: '#9ca3af', // text-gray-400
        textAlign: 'center',
    },
    animationArea: {
        height: 200,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        position: 'relative',
    },
    phoneWrapper: {
        zIndex: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    ring: {
        position: 'absolute',
        width: 100, // Match Ripple logic in AccessPassTagging
        height: 100,
        borderRadius: 50,
        zIndex: -1,
    },
    actionArea: {
        width: '100%',
        alignItems: 'center',
    },
    infoBox: {
        padding: 20,
        borderRadius: 16,
        backgroundColor: 'rgba(139, 92, 246, 0.1)', // Default, overridden by inline
        borderWidth: 1,
        width: '100%',
        marginBottom: 12,
    },
    infoBoxText: {
        textAlign: 'center',
        color: '#d1d5db',
        fontSize: 13,
        lineHeight: 18,
        marginTop: 12,
    },
    roleButton: {
        width: '100%',
        height: 56,
        borderRadius: 16,
        overflow: 'hidden',
    },
    basicButton: {
        width: '100%',
        height: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    subButtonText: {
        color: '#9ca3af',
        fontSize: 14,
    },
    footerNote: {
        fontSize: 12,
        color: '#6b7280',
        marginBottom: 24,
        textAlign: 'center',
    },
    // Legacy styles (can be removed if no longer used, but keeping safe for now)
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        marginBottom: 8,
    },
    visualContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        height: 140,
    },
    relativeCircle: {
        width: 128,
        height: 128,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mainCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        backgroundColor: '#1f2937',
    },
    primaryButton: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 16,
    },
    primaryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    cancelButton: {
        width: '100%',
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#d1d5db', // gray-300
        fontSize: 16,
        fontWeight: '500',
    },
});
