// src/styles/chatDetail.styles.ts

import { StyleSheet } from 'react-native';

export const chatDetailStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0e14', // Dark Navy Background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#0b0e14',
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
    marginRight: 24,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  messageList: {
    flex: 1,
  },
  messageListContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end', // Revert to flex-end for Kakao style
    marginBottom: 10,
  },
  myMessageRow: {
    justifyContent: 'flex-end',
  },
  theirMessageRow: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#8b5cf6', 
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20, // Align with text better? or top? Kakao usually aligns top of message group, but row is flex-end. Let's try top: -15 hack again or margin. 
                     // Actually Kakao avatar is Top-aligned relative to the message group.
                     // But messageRow is flex-end... usually avatar needs specific handling.
                     // Let's keep flex-end for row, but maybe avatar needs to be moved up if message is long? 
                     // For simplicity, let's keep it consistent.
    top: -10,
  },
  avatarText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  messageContentContainer: {
    maxWidth: '70%',
  },
  senderName: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
    marginLeft: 1,
  },
  messageBubble: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    position: 'relative',
  },
  myMessageBubble: {
    backgroundColor: '#7c3aed', // Bright Purple
    alignSelf: 'flex-end',
  },
  theirMessageBubble: {
    backgroundColor: '#1f2937', // Dark Gray
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 15,
    color: '#ffffff',
    lineHeight: 22,
  },
  messageTime: {
    fontSize: 10,
    color: '#6b7280',
    marginHorizontal: 4,
    marginBottom: 2, // Align with bottom of bubble
  },
  myMessageTime: {
    // color: '#FFFFFFCC', // No special color needed if gray is fine
  },
  theirMessageTime: {
    // 
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#0b0e14',
    borderTopWidth: 1,
    borderTopColor: '#1f2937',
  },
  attachButton: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#1f2937',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#ffffff',
    maxHeight: 100,
    marginHorizontal: 8,
  },
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  sendButtonDisabled: {
    backgroundColor: '#374151',
    opacity: 0.5,
  },
  imageMessage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginTop: 4,
    backgroundColor: '#1f2937', 
  },
  dateSeparatorContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  dateSeparatorText: {
    fontSize: 12,
    color: '#9ca3af',
    backgroundColor: 'rgba(31, 41, 55, 0.5)', // Semi-transparent dark gray
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  systemMessageContainer: {
    alignItems: 'center',
    marginVertical: 8,
    paddingHorizontal: 20,
  },
  systemMessageText: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    backgroundColor: 'rgba(31, 41, 55, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
});



