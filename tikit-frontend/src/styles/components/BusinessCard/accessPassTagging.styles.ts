import { StyleSheet } from 'react-native';

export const accessPassTaggingStyles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(17, 24, 39, 0.95)', // gray-900/95
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    modalContainer: {
        width: '100%',
        maxWidth: 380,
        backgroundColor: '#1f2937', // gray-800
        borderRadius: 24,
        padding: 32,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#374151', // gray-700
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#9ca3af', // gray-400
        marginBottom: 32,
        textAlign: 'center',
    },
    visualContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        height: 140, // Ensure space for rings
    },
    relativeCircle: {
        width: 128,
        height: 128,
        justifyContent: 'center',
        alignItems: 'center',
    },
    ring: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderWidth: 4,
        borderColor: '#10b981', // emerald-500
        borderRadius: 9999,
        top: 0,
        left: 0,
    },
    mainCircle: {
        width: 128,
        height: 128,
        backgroundColor: 'rgba(16, 185, 129, 0.2)', // emerald-500/20
        borderRadius: 64,
        borderWidth: 4,
        borderColor: '#10b981', // emerald-500
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    primaryButton: {
        width: '100%',
        backgroundColor: '#16a34a', // green-600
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
    footerNote: {
        fontSize: 12,
        color: '#6b7280', // gray-500
        marginBottom: 24,
        textAlign: 'center',
    },
    cancelButton: {
        width: '100%',
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#4b5563', // gray-600
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#d1d5db', // gray-300
        fontSize: 16,
        fontWeight: '500',
    },
});
