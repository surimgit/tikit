import { Dimensions, StyleSheet } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const exchangeCardStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: {
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  wifiIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1F2937',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  wifiIcon: { fontSize: 16 },
  wifiText: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '600',
  },
  swipeHint: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: SCREEN_WIDTH - 60,
    height: 400,
  },
  cardContent: {
    flex: 1,
    borderRadius: 24,
    padding: 24,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryIcon: { fontSize: 24 },
  cardInfo: {
    gap: 8,
  },
  name: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  position: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  company: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
  },
  cardFooter: {
    alignItems: 'flex-end',
  },
  cardCount: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
  },
  navigation: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 24,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1F2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
  },
  instructions: {
    padding: 20,
    gap: 8,
    alignItems: 'center',
  },
  instructionText: {
    color: '#6B7280',
    fontSize: 12,
  },
});
