// src/styles/timelinePage.styles.ts

import { StyleSheet } from 'react-native';

export const timelinePageStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1B2E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingTop: 20,
    backgroundColor: '#1C1B2E',
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#8B8B9A',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: 40,
    justifyContent: 'flex-end',
  },
  timelineCount: {
    fontSize: 16,
    fontWeight: '700',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  timelineIndicator: {
    alignItems: 'center',
    marginRight: 16,
    width: 24,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 3,
    borderColor: '#1C1B2E',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#2D2833',
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: '#252438',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  timestamp: {
    fontSize: 12,
    color: '#6B7280',
  },
  dateText: {
    fontSize: 13,
    color: '#8B8B9A',
  },
  changesContainer: {
    gap: 8,
  },
  changesLabel: {
    fontSize: 13,
    color: '#8B8B9A',
    marginBottom: 4,
  },
  changeItem: {
    gap: 6,
  },
  changeField: {
    fontSize: 14,
    fontWeight: '600',
  },
  changeValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 12,
  },
  changePrefix: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8B8B9A',
  },
  oldValue: {
    fontSize: 14,
    color: '#EF4444',
    textDecorationLine: 'line-through',
    flex: 1,
  },
  newValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
    flex: 1,
  },
  cardSnapshot: {
    borderRadius: 12,
    padding: 16,
    gap: 4,
    marginTop: 8,
  },
  snapshotName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  snapshotPosition: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  snapshotCompany: {
    fontSize: 13,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.85)',
  },
  snapshotDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 8,
  },
  snapshotContact: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#1F2937',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#9CA3AF',
    lineHeight: 18,
  },
});
