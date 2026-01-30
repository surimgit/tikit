package com.tikit.backend.domain.chat.service;

import com.tikit.backend.common.fcm.FcmService;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.chat.dto.*;
import com.tikit.backend.domain.chat.entity.ChatMessage;
import com.tikit.backend.domain.chat.entity.ChatParticipant;
import com.tikit.backend.domain.chat.entity.ChatRoom;
import com.tikit.backend.domain.chat.repository.ChatMessageRepository;
import com.tikit.backend.domain.chat.repository.ChatParticipantRepository;
import com.tikit.backend.domain.chat.repository.ChatRoomRepository;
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
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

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
        sendSystemMessage(chatRoom.getId(), "사용자 " + myCardId + "님이 입장했습니다.");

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
            String lastContent = (lastMsg != null) ? lastMsg.getMessage() : "";

            return ChatRoomListDto.builder()
                    .roomId(room.getId())
                    .name(room.getName())
                    .unreadCount(unreadCount)
                    .lastMessage(lastContent)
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
                    .createdAt(LocalDateTime.now().toString())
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

        return result.stream()
                .map(ChatMessageResponseDto::from)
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
    public void inviteUser(Long roomId, Long inviterCardId, Long targetCardId) {
        ChatRoom room = chatRoomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 방입니다."));

        // 1. 초대하는 사람(inviterId)이 이 방 멤버인지 확인 (보안)
        boolean isMember = room.getParticipants().stream()
                .anyMatch(p -> p.getCard().getCardId().equals(inviterCardId));
        if (!isMember) {
            throw new IllegalArgumentException("당신은 이 방 멤버가 아닙니다! 초대 권한이 없습니다.");
        }

        // 2. 이미 들어와 있는 사람인지 확인 (중복 초대 방지)
        if (chatParticipantRepository.existsByChatRoom_IdAndCard_CardId(roomId, targetCardId)) {
            throw new IllegalArgumentException("이미 방에 있는 사람입니다.");
        }

        Card targetCard = cardRepository.findById(targetCardId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 유저입니다."));

        boolean alreadyJoined = room.getParticipants().stream()
                .anyMatch(p -> p.getCard().getCardId().equals(targetCardId));

        if (alreadyJoined) {
            throw new IllegalArgumentException("이미 초대된 사람입니다.");
        }

        ChatParticipant newMember = ChatParticipant.builder()
                .chatRoom(room)
                .card(targetCard)
                .lastReadMessageId(0L)
                .build();

        chatParticipantRepository.save(newMember);

        // 누가 누구를 초대했는지 알 수 있게 메시지 구성
        sendSystemMessage(roomId, "사용자 " + inviterCardId + "님이 사용자 " + targetCardId + "님을 초대했습니다.");
    }

    @Transactional
    public List<ChatRoom> findAllRooms(){
        return chatRoomRepository.findAll();
    }
}