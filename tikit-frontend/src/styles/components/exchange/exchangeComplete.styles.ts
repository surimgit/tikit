import { StyleSheet } from 'react-native';

export const exchangeCompleteStyles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    waveLayer: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        top: 0,
    },
    confetti: {
        position: 'absolute',
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    safeArea: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 60,
        paddingHorizontal: 24,
    },
    header: {
        alignItems: 'center',
        marginTop: 40,
    },
    title: {
        fontSize: 30,
        fontWeight: '800',
        color: 'white',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        color: '#9ca3af',
    },
    cardWrapper: {
        width: '100%',
        maxWidth: 320,
        aspectRatio: 2 / 3.2,
        shadowColor: "#8b5cf6",
        shadowOffset: {
            width: 0,
            height: 20,
        },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 15,
    },
    card: {
        flex: 1,
        borderRadius: 24,
        padding: 24,
        overflow: 'hidden',
    },
    badge: {
        position: 'absolute',
        top: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        gap: 6,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#374151',
    },
    cardHeader: {
        marginTop: 10,
    },
    profileIcon: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardBody: {
        marginTop: 32,
        gap: 12,
    },
    name: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
    },
    companyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    company: {
        fontSize: 18,
        color: 'rgba(255,255,255,0.95)',
        fontWeight: '500',
    },
    position: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.2)',
        marginVertical: 24,
        marginTop: 'auto',
    },
    cardFooter: {
        gap: 8,
        marginBottom: 10,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    infoText: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.8)',
    },
    actions: {
        width: '100%',
        gap: 12,
        marginBottom: 20,
    },
    primaryButton: {
        width: '100%',
        height: 56,
        borderRadius: 16,
        overflow: 'hidden',
    },
    gradientButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    primaryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        width: '100%',
        height: 56,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#374151', // gray-700
        backgroundColor: 'rgba(31, 41, 55, 0.5)', // gray-800/50
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '500',
    },
});
