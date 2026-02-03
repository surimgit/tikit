// src/styles/sidebarMenu.styles.ts

import { StyleSheet, Dimensions, Platform } from 'react-native';

<<<<<<< HEAD
const { width, height } = Dimensions.get('window');
export const SIDEBAR_WIDTH = width * 0.8;
=======
const { width } = Dimensions.get('window');
// width가 undefined/null인 경우를 대비해 기본값(360) 설정
const SAFE_WIDTH = typeof width === 'number' && !isNaN(width) ? width : 360;
export const SIDEBAR_WIDTH = SAFE_WIDTH * 0.8;
>>>>>>> 6b5081ffcaa20fb5a03cffb4386da1a7a261026f

export const sidebarMenuStyles = StyleSheet.create({
    overlayContainer: {
        flex: 1,
        flexDirection: 'row',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#000',
    },
    sidebar: {
        width: SIDEBAR_WIDTH,
        height: '100%',
        backgroundColor: '#0F172A',
        borderRightWidth: 1,
        borderRightColor: '#1F2937',
    },
    safeArea: {
        flex: 1,
    },
    container: {
        flex: 1,
        padding: 24,
    },
    profileSection: {
        marginBottom: 30,
        marginTop: Platform.OS === 'android' ? 40 : 10,
    },
    profileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatarContainer: {
        position: 'relative',
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#7C3AED',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    statusDot: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#10B981',
        borderWidth: 2,
        borderColor: '#0F172A',
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    userEmail: {
        color: '#9CA3AF',
        fontSize: 13,
    },
    topIcons: {
        gap: 16,
        alignItems: 'flex-end',
    },
    iconButton: {
        padding: 4,
    },
    scanButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 16,
        marginBottom: 40,
        shadowColor: '#7C3AED',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    scanContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    scanIconBox: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scanTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    scanSubtitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 11,
    },
    menuContainer: {
        gap: 8,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    menuIconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#1E293B',
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuLabel: {
        color: '#F3F4F6',
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 2,
    },
    menuSubLabel: {
        color: '#6B7280',
        fontSize: 12,
    },
    footer: {
        marginTop: 'auto',
        borderTopWidth: 1,
        borderTopColor: '#1E293B',
        paddingTop: 24,
        alignItems: 'center',
    },
    logoutButton: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        backgroundColor: '#1E293B',
        borderRadius: 12,
        gap: 8,
        marginBottom: 16,
    },
    logoutText: {
        color: '#D1D5DB',
        fontSize: 14,
        fontWeight: '600',
    },
    versionText: {
        color: '#4B5563',
        fontSize: 11,
    },
});
