package com.tikit.backend.domain.chat.service;

import com.tikit.backend.common.fcm.FcmService;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.chat.dto.*;
import com.tikit.backend.domain.chat.entity.ChatMessage;
import com.tikit.backend.domain.chat.entity.ChatParticipant;
import com.tikit.backend.domain.chat.entity.ChatRoom;
import com.tikit.backend.domain.chat.repository.ChatMessageRepository;
import com.tikit.backend.domain.chat.repository.ChatParticipantRepository;
import com.tikit.backend.domain.chat.repository.ChatRoomRepository;
import com.tikit.backend.domain.wallet.entity.Relation;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.extern.slf4j.Slf4j;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatRoomRepository chatRoomRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ChatParticipantRepository chatParticipantRepository;
    private final RedisMessageListenerContainer redisMessageListener;
    private final RedisSubscriber redisSubscriber;
    private final RedisPublisher redisPublisher;
    private final CardRepository cardRepository;
    private final FcmService fcmService;
    private final RelationRepository relationRepository;

    // 채팅방의 대화 주제(Topic)를 저장하는 메모리 저장소 (Key: roomId, Value: ChannelTopic)
    private Map<Long, ChannelTopic> topics = new ConcurrentHashMap<>();

    @PostConstruct
    public void init() {
        redisMessageListener.addMessageListener(redisSubscriber, new PatternTopic("account.*"));
        log.info("알림 채널(account.*) 구독 시작");
    }


    /**
     * 방 생성 (생성자 자동 입장 + 입장 메시지 발송)
     */
    @Transactional
    public ChatRoomResponseDto createRoom(String name, Long myCardId) {
        // 1. 방 생성
        ChatRoom chatRoom = ChatRoom.builder()
                .name(name)
                .build();
        chatRoomRepository.save(chatRoom);

        // 2. 내 카드 조회
        Card myCard = cardRepository.findById(myCardId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 유저입니다.")) ;

        // 3. 참여자 연결
        ChatParticipant host = ChatParticipant.builder()
                .chatRoom(chatRoom)
                .card(myCard)
                .lastReadMessageId(0L)
                .build();
        chatParticipantRepository.save(host);

        // 3. "방장이 입장했습니다" 시스템 메시지 전송
        sendSystemMessage(chatRoom.getId(), myCard.getNickname() + "님이 입장했습니다.");

        return ChatRoomResponseDto.builder()
                .roomId(chatRoom.getId())
                .name(chatRoom.getName())
                .build();
    }

    /**
     * 내 방 목록 조회
     */
    @Transactional
    public List<ChatRoomListDto> findMyRooms (Long myCardId) {
        List<ChatRoom> myRooms = chatRoomRepository.findByParticipants_Card_CardId(myCardId);

        return myRooms.stream().map(room -> {
            // 내 정보 가져오기
            ChatParticipant me = room.getParticipants().stream()
                    .filter(p -> p.getCard().getCardId().equals(myCardId))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("참여자 명부에 내가 없음"));

            int unreadCount = chatMessageRepository.countUnreadMessage(room.getId(), me.getLastReadMessageId());

            ChatMessage lastMsg = chatMessageRepository.findFirstByRoomIdOrderByCreatedAtDesc(room.getId());
            if (lastMsg != null) {
                System.out.println("방(" + room.getId() + ") 마지막 메시지 시간: " + lastMsg.getCreatedAt());
            }
            String lastContent = (lastMsg != null) ? lastMsg.getMessage() : "";

            // 1:1 채팅방인 경우 상대방 프로필 이미지 설정
            String profileImageUrl = null;
            if (room.getParticipants().size() == 2) {
                profileImageUrl = room.getParticipants().stream()
                        .filter(p -> !p.getCard().getCardId().equals(myCardId)) // 나 아닌 사람
                        .findFirst()
                        .map(p -> p.getCard().getProfileImageUrl())
                        .orElse(null);
            }

            return ChatRoomListDto.builder()
                    .roomId(room.getId())
                    .name(room.getName())
                    .unreadCount(unreadCount)
                    .lastMessage(lastContent)
                    .lastMessageTime(lastMsg != null ? lastMsg.getCreatedAt() : null) // 시간 설정 추가
                    .profileImageUrl(profileImageUrl) // 프로필 이미지 추가
                    .build();
        }).toList();
    }

    /**
     * 방 나가기 (명부 삭제 + 퇴장 메시지 발송)
     */
    @Transactional
    public void leaveRoom(Long roomId, Long userId) {
        // 1. 명부에서 삭제 (이제 이 방 못 들어옴)
        ChatParticipant participant = chatParticipantRepository.findByChatRoom_IdAndCard_CardId(roomId, userId)
                .orElseThrow(() -> new IllegalArgumentException("참여자가 아닙니다."));

        chatParticipantRepository.delete(participant);

        // 2. "OO님이 나갔습니다" 시스템 메시지 전송
        sendSystemMessage(roomId, "사용자 " + userId + "님이 나갔습니다.");
    }

    /**
     * (공통) 시스템 메시지 저장 및 전송 헬퍼 메서드
     */
    private void sendSystemMessage(Long roomId, String content) {
        ChatMessageDto sysMsg = new ChatMessageDto();
        sysMsg.setType(ChatMessageDto.MessageType.SYSTEM);
        sysMsg.setRoomId(roomId);
        sysMsg.setMessage(content);

        // 저장
        saveMessage(sysMsg);

        // 실시간 전송 (Topic이 메모리에 없으면 가져옴)
        ChannelTopic topic = getTopic(roomId);
        redisPublisher.publish(topic, sysMsg);
    }

    // 3. 채팅방 입장 (Redis Topic 구독)
    public void enterChatRoom(Long roomId) {
        ChannelTopic topic = topics.get(roomId);
        if (topic == null) {
            topic = new ChannelTopic(String.valueOf(roomId));
            redisMessageListener.addMessageListener(redisSubscriber, topic);
            topics.put(roomId, topic);
            log.info("Redis Topic 구독 시작: RoomId={}", roomId);
        }
    }

    // 4. Redis로 메시지 전송
    public ChannelTopic getTopic(Long roomId) {
        ChannelTopic topic = topics.get(roomId);

        if (topic == null) {
            enterChatRoom(roomId); // 토픽 생성 및 리스너 등록
            topic = topics.get(roomId); // 다시 조회
        }
        return topic;
    }

    public void sendMessage(ChatMessageDto message) {

        if (message.getCreatedAt() == null) {
            message.setCreatedAt(LocalDateTime.now().toString());
        }

        // 방에 처음 글 쓰는 거면 토픽부터 생성
        if (ChatMessageDto.MessageType.SYSTEM.equals(message.getType())) {
            enterChatRoom(message.getRoomId());
        }

        // 안 읽은 사람 수 계산 (전체 인원 - 1)
        int totalMembers = (int) chatParticipantRepository.countByChatRoom_Id(message.getRoomId());
        message.setUnreadCount(totalMembers - 1);

        redisPublisher.publish(getTopic(message.getRoomId()), message);
    }

    // 5. 채팅 메시지 저장 (DB)
    @Async
    @Transactional
    public void saveMessage(ChatMessageDto messageDto) {
        LocalDateTime now = LocalDateTime.now();

        ChatMessage chatMessage = ChatMessage.builder()
                .type(ChatMessage.MessageType.valueOf(messageDto.getType().name()))
                .roomId(messageDto.getRoomId())
                .senderId(messageDto.getSenderId())
                .message(messageDto.getMessage())
                .createdAt(now)
                .build();

        ChatMessage savedMsg = chatMessageRepository.save(chatMessage);

        if(!ChatMessageDto.MessageType.SYSTEM.name().equals(messageDto.getType().name())) {
            chatParticipantRepository.findByChatRoom_IdAndCard_CardId(messageDto.getRoomId(), messageDto.getSenderId())
                    .ifPresent(participant -> {
                        participant.updateLastReadMessageId(savedMsg.getId());
                    });

            notifyRoomMembers(savedMsg);
        }
    }

    private void notifyRoomMembers(ChatMessage message) {
        Card sender = cardRepository.findById(message.getSenderId())
                .orElseThrow(() -> new IllegalArgumentException("보낸 사람 정보를 찾을 수 없습니다."));
        String senderName = sender.getNickname(); // 명함 이름 (예: "홍길동"

        List<ChatParticipant> participants = chatParticipantRepository.findByChatRoomId(message.getRoomId());

        List<String> fcmTokens = new ArrayList<>();

        for(ChatParticipant p : participants) {
            Card card = p.getCard();

            Long userId = card.getOwner().getUserId();
            Long targetCardId = card.getCardId();

            // 보낸 사람(나) 제외
            if(targetCardId.equals(message.getSenderId())) continue;

            ChatRoomListUpdateDto updateDto = ChatRoomListUpdateDto.builder()
                    .roomId(message.getRoomId())
                    .targetCardId(targetCardId)
                    .lastMessage(message.getMessage())
                    .createdAt(LocalDateTime.now().toString() )
                    .unreadCountIncrement(1)
                    .build();

            redisPublisher.publish(new ChannelTopic("account." + userId), updateDto);

            String token = card.getOwner().getFcmToken();
            if(token != null && !token.isBlank()) {
                fcmTokens.add(token);
            }
        }

        if (!fcmTokens.isEmpty()) {
            Map<String, String> data = new HashMap<>();
            data.put("roomId", String.valueOf(message.getRoomId()));
            data.put("type", "CHAT");

            String title = senderName;
            String body = message.getType() == ChatMessage.MessageType.IMAGE ? "(사진)" : message.getMessage();

            fcmService.sendToTokenList(
                    fcmTokens,
                    title,
                    body,
                    data
            );
        }
    }

    // 6. 채팅 내역 조회 + 읽음 처리
    @Transactional
    public List<ChatMessageResponseDto> getChatHistory(Long roomId, Long myCardId, Long lastMessageId,int size) {
        // 1. 읽음 처리
        updateLastReadeMessageId(roomId, myCardId);

        Pageable pageable = PageRequest.of(0, size);
        List<ChatMessage> entities;

        if (lastMessageId == null) {
            // 처음 진입: 그냥 제일 최신 거 size개
            entities = chatMessageRepository.findByRoomIdOrderByIdDesc(roomId, pageable);
        } else {
            // 스크롤 업: lastMessageId보다 작은(옛날) 거 size개
            entities = chatMessageRepository.findByRoomIdAndIdLessThanOrderByIdDesc(roomId, lastMessageId, pageable);
        }

        List<ChatMessage> result = new ArrayList<>(entities);
        Collections.reverse(result);

        List<ChatParticipant> members = chatParticipantRepository.findByChatRoomId(roomId);
        int totalMembers = members.size();

        return result.stream()
                .map(msg -> {
                    long readCount = members.stream()
                            .filter(m -> m.getLastReadMessageId() >= msg.getId())
                            .count();

                    int unreadCount = totalMembers - (int) readCount;

                    return ChatMessageResponseDto.from(msg, Math.max(unreadCount, 0));
                })
                .toList();
    }

    private void updateLastReadeMessageId(Long roomId, Long myCardId){
        ChatMessage lastMessage = chatMessageRepository.findTopByRoomIdOrderByIdDesc(roomId);

        Long lastReadMessageId = (lastMessage == null) ? 0L : lastMessage.getId();

        ChatParticipant me = chatParticipantRepository.findByChatRoom_IdAndCard_CardId(roomId, myCardId)
                .orElseThrow(() -> new IllegalArgumentException("참여자가 아닙니다."));

        me.updateLastReadMessageId(lastReadMessageId);
    }

    /**
     *  멤버 초대 로직
     * A가 만든 방에서 B도 C를 초대 가능함
     */
    @Transactional
    public void inviteUser(Long roomId, Long inviterCardId, List<Long> targetCardIds) {
        ChatRoom room = chatRoomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 방입니다."));

        // 1. 초대하는 사람(inviterId)이 이 방 멤버인지 확인 (보안)
        Card inviterCard = room.getParticipants().stream()
                .map(ChatParticipant::getCard)
                .filter(c -> c.getCardId().equals(inviterCardId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("해당 방의 멤버가 아닙니다."));

        String inviterNickname = inviterCard.getNickname();

        // 2. 초대 성공한 사람들의 이름을 담을 리스트
        List<String> invitedNames = new ArrayList<>();

        // 3. 타겟 리스트 순회
        for (Long targetCardId : targetCardIds) {
            // 본인을 초대하는 경우 스킵
            if (targetCardId.equals(inviterCardId)) continue;

            // 이미 방에 참여 중인지 체크 (DB 쿼리) -> 존재하면 스킵
            if (chatParticipantRepository.existsByChatRoom_IdAndCard_CardId(roomId, targetCardId)) {
                continue;
            }

            // 카드 정보 조회
            Card targetCard = cardRepository.findById(targetCardId)
                    .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 카드 ID: " + targetCardId));

            // 참여 정보 저장
            ChatParticipant newMember = ChatParticipant.builder()
                    .chatRoom(room)
                    .card(targetCard)
                    .lastReadMessageId(0L) // 처음 들어오면 읽은 메시지 없음
                    .build();

            chatParticipantRepository.save(newMember);

            invitedNames.add(targetCard.getNickname());
        }

        // 4. 시스템 메시지 전송 (초대된 사람이 1명이라도 있을 때만)
        if (!invitedNames.isEmpty()) {
            String namesString = String.join(", ", invitedNames); // "철수, 영희, 훈이"

            // 예: "사용자 1님이 철수, 영희, 훈이님을 초대했습니다."
            sendSystemMessage(roomId, inviterNickname + "님이 " + namesString + "님을 초대했습니다.");
        }
    }

    public List<InviteCandidateDto> getInviteCandidates(Long roomId, Long myCardId) {
        // 현재 방에 초대되어 있는 멤버들의 ID 조회 (거르기 위한 용도)
        Set<Long> currentMemberIds = chatParticipantRepository.findByChatRoomId(roomId).stream()
                .map(p -> p.getCard().getCardId())
                .collect(Collectors.toSet());

        // Relation 테이블은 User ID로 조회하기 때문에 카드 owner 찾아줘야됨
        Card myCard = cardRepository.findById(myCardId)
                .orElseThrow(() -> new IllegalArgumentException("내 카드를 찾을 수 없습니다."));
        Long myUserId = myCard.getOwner().getUserId();

        // 명함첩 리스트 가져오기
        List<Relation> myRelations = relationRepository.findByOwner_UserId(myUserId);

        return myRelations.stream()
                .map(Relation::getTargetCard)
                .filter(friendCard -> !friendCard.getCardId().equals(myCardId)) // 나 제외
                .filter(friendCard -> !currentMemberIds.contains(friendCard.getCardId())) // 이미 방에 있는 사람 제외
                .map(card -> InviteCandidateDto.builder()
                        .cardId(card.getCardId())
                        .nickname(card.getNickname())
                        .profileImage(card.getProfileImageUrl())
                        .organization(card.getOrganization())
                        .position(card.getPosition())
                        .build())
                .toList();
    }

    @Transactional
    public void updateRoomName(Long roomId, String newName) {
        ChatRoom room = chatRoomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 방입니다."));

        room.updateName(newName);

        sendSystemMessage(roomId, "채팅방 이름이 '" + newName + "'(으)로 변경되었습니다.");
    }

    @Transactional
    public List<ChatRoom> findAllRooms(){
        return chatRoomRepository.findAll();
    }

    /**
     * 현재 채팅방 참여자 목록 조회
     */
    @Transactional(readOnly = true)
    public List<ChatParticipantDto> getRoomParticipants(Long roomId) {
        return chatParticipantRepository.findByChatRoomId(roomId).stream()
                .map(participant -> {
                    Card card = participant.getCard();
                    return ChatParticipantDto.builder()
                            .cardId(card.getCardId())
                            .nickname(card.getNickname()) // 닉네임 필수!
                            .profileImage(card.getProfileImageUrl())
                            .organization(card.getOrganization())
                            .position(card.getPosition())
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(Long roomId, Long myCardId, Long messageId) {
        // 1. 내 정보 가져오기
        ChatParticipant me = chatParticipantRepository.findByChatRoom_IdAndCard_CardId(roomId, myCardId)
                .orElseThrow(() -> new IllegalArgumentException("참여자가 아닙니다."));

        if (me.getLastReadMessageId() >= messageId) return;

        // 2. DB 업데이트
        me.updateLastReadMessageId(messageId);

        ChatReadDto readEvent = ChatReadDto.builder()
                .roomId(roomId)
                .senderId(myCardId)
                .messageId(messageId)
                .build();

        redisPublisher.publish(getTopic(roomId), readEvent);
    }
}