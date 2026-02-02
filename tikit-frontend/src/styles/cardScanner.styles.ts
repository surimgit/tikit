import { StyleSheet } from 'react-native';

export const cardScannerStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: { color: '#FFFFFF', fontSize: 24 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    width: 300,
    height: 180,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#3B82F6',
    borderWidth: 3,
  },
  topLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  topRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  bottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  instruction: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 40,
    textAlign: 'center',
  },
  actions: {
    padding: 20,
    paddingBottom: 40,
  },
  scanButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  
  // Added for ScanModal compatibility
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: 'rgba(0,0,0,0.5)', // Optional: dim background around
  },
  subtitle: {
    color: '#E5E7EB',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  scanFrame: {
    width: 300,
    height: 180,
    marginTop: 30,
    marginBottom: 50,
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute', top: 0, left: 0, width: 30, height: 30, borderColor: '#3B82F6', borderTopWidth: 4, borderLeftWidth: 4,
  },
  cornerTR: {
    position: 'absolute', top: 0, right: 0, width: 30, height: 30, borderColor: '#3B82F6', borderTopWidth: 4, borderRightWidth: 4,
  },
  cornerBL: {
    position: 'absolute', bottom: 0, left: 0, width: 30, height: 30, borderColor: '#3B82F6', borderBottomWidth: 4, borderLeftWidth: 4,
  },
  cornerBR: {
    position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderColor: '#3B82F6', borderBottomWidth: 4, borderRightWidth: 4,
  },
  controls: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 40,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
  },
});
