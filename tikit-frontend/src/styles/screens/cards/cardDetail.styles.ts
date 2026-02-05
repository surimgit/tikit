// src/styles/cardDetail.styles.ts

import { StyleSheet } from 'react-native';

export const cardDetailStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 5, // Reduced from 10
    paddingBottom: 8, // Reduced from 12
    backgroundColor: '#000000',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 0, // Reduced from 10 to 0
  },
  card: {
    borderRadius: 16,
    padding: 20,
    gap: 10,
  },
  mainCard: {
    backgroundColor: '#7C3AED',
    borderRadius: 16,
    paddingVertical: 24, // Reduced from 40 to 24 to pull content up
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 16, // Reduced from 20
  },
  avatar: {
    width: 44, // Reduced from 48
    height: 44, // Reduced from 48
    borderRadius: 22,
    backgroundColor: '#FFFFFF20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8, // Reduced from 12
  },
  avatarText: {
    fontSize: 18, // Reduced from 20
    fontWeight: '700',
    color: '#FFFFFF',
  },
  name: {
    fontSize: 18, // Reduced from 20
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2, // Reduced from 4
  },
  position: {
    fontSize: 14, // Reduced from 16
    color: '#FFFFFFCC',
    marginBottom: 2, // Reduced from 4
  },
  company: {
    fontSize: 13, // Reduced from 14
    color: '#FFFFFF99',
    marginBottom: 16, // Reduced from 20
  },
  contactInfo: {
    width: '100%',
    gap: 8, // Reduced from 12
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10, // Reduced from 12
  },
  infoText: {
    fontSize: 13, // Reduced from 14
    color: '#FFFFFF',
    flex: 1,
  },
  section: {
    backgroundColor: '#2D2833',
    borderRadius: 12,
    padding: 12, // Reduced from 14
    marginBottom: 8, // Reduced from 10
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8, // Reduced from 10
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15, // Reduced from 16
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  infoGrid: {
    gap: 8, // Reduced from 12
  },
  infoIcon: {
    fontSize: 18, // Reduced from 20
  },
  infoItem: {
    gap: 2, // Reduced from 4
  },
  infoLabel: {
    fontSize: 11, // Reduced from 12
    color: '#9CA3AF',
  },
  infoValue: {
    fontSize: 13, // Reduced from 14
    color: '#FFFFFF',
  },
  infoRowSpaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rowLabel: {
    fontSize: 14,
    color: '#D1D5DB',
  },
  rowValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500', 
  },
  label: {
    color: '#9CA3AF',
    fontSize: 13, // Reduced from 14
    fontWeight: '600',
    marginTop: 12, // Reduced from 16
    marginBottom: 6, // Reduced from 8
  },
  input: {
    backgroundColor: '#1F1B24',
    color: '#FFFFFF',
    padding: 10, // Reduced from 12
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#374151',
    fontSize: 14, // Reduced from 16
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6, // Reduced from 8
  },
  tag: {
    paddingVertical: 4, // Reduced from 6
    paddingHorizontal: 10, // Reduced from 12
    backgroundColor: '#3B3547',
    borderRadius: 16,
  },
  tagText: {
    fontSize: 11, // Reduced from 12
    fontWeight: '500',
    color: '#A78BFA',
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6, // Reduced from 8
  },
  voiceButtonText: {
    fontSize: 11, // Reduced from 12
    color: '#A78BFA',
  },
  memoInput: {
    minHeight: 48, // Reduced from 60
    backgroundColor: '#1F1B24',
    borderRadius: 10, // Reduced from 12
    padding: 8, // Reduced from 10
    fontSize: 13, // Reduced from 14
    color: '#FFFFFF',
    textAlignVertical: 'top',
  },
  buttonContainer: {
    paddingVertical: 10, // Reduced from 12
    paddingBottom: 16, // Reduced from 20
  },
  editButton: {
    borderRadius: 12,
    paddingVertical: 12, // Reduced from 14
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    fontSize: 14, // Reduced from 15
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
