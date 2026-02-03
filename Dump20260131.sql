-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: tikit_dev
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `access_passes`
--

DROP TABLE IF EXISTS `access_passes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `access_passes` (
  `pass_id` bigint NOT NULL AUTO_INCREMENT,
  `card_id` bigint NOT NULL COMMENT '권한을 부여받은 명함 ID',
  `nfc_uuid` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '기기 검증용 암호화 키',
  `is_master` tinyint(1) DEFAULT '0' COMMENT 'TRUE면 마스터키',
  `start_at` datetime NOT NULL COMMENT '시작 시간',
  `end_at` datetime NOT NULL COMMENT '만료 시간',
  `status` enum('PENDING','ACTIVE','EXPIRED','REVOKED') COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING' COMMENT '대기, 유효, 만료, 회수',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `group_id` bigint NOT NULL COMMENT '권한 그룹',
  `issuer_user_id` bigint NOT NULL COMMENT '발급자',
  `revoked_at` datetime DEFAULT NULL COMMENT '폐기 시각',
  `revoked_reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '폐기 사유',
  PRIMARY KEY (`pass_id`),
  KEY `card_id` (`card_id`),
  KEY `idx_nfc_uuid` (`nfc_uuid`),
  KEY `idx_access_passes_group` (`group_id`),
  KEY `idx_access_passes_issuer` (`issuer_user_id`),
  CONSTRAINT `access_passes_ibfk_1` FOREIGN KEY (`card_id`) REFERENCES `cards` (`card_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_access_passes_group` FOREIGN KEY (`group_id`) REFERENCES `nfc_device_groups` (`group_id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_access_passes_issuer` FOREIGN KEY (`issuer_user_id`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='발급된 출입증 관리';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `cards`
--

DROP TABLE IF EXISTS `cards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cards` (
  `card_id` bigint NOT NULL AUTO_INCREMENT COMMENT '명함 고유 ID',
  `user_id` bigint NOT NULL COMMENT '명함 소유자',
  `card_type` enum('GENERAL','PASS') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nickname` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '명함에 표시될 이름',
  `card_email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '명함용 이메일',
  `person_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '개인 연락처',
  `company_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '회사 연락처',
  `fax_num` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'FAX 번호',
  `position` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '직책',
  `organization` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '소속',
  `address` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '주소',
  `web_url` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '웹 주소',
  `introduction` text COLLATE utf8mb4_unicode_ci COMMENT '자기소개',
  `profile_image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'S3 이미지 URL',
  `design_template` int DEFAULT '1' COMMENT '디자인 테마 ID',
  `is_public` tinyint(1) DEFAULT '1' COMMENT '검색 노출 여부 ex)기간 만료된 임시출입증',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`card_id`),
  KEY `idx_cards_user_id` (`user_id`),
  CONSTRAINT `cards_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='명함(페르소나) 테이블';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `chat_messages`
--

DROP TABLE IF EXISTS `chat_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_messages` (
  `message_id` bigint NOT NULL AUTO_INCREMENT,
  `room_id` bigint NOT NULL,
  `sender_card_id` bigint DEFAULT NULL COMMENT '보낸 사람(탈퇴 시 NULL 가능)',
  `content` text COLLATE utf8mb4_unicode_ci COMMENT '메시지 내용',
  `msg_type` enum('TEXT','IMAGE','SYSTEM') COLLATE utf8mb4_unicode_ci DEFAULT 'TEXT',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `sender` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`message_id`),
  KEY `sender_card_id` (`sender_card_id`),
  KEY `idx_chat_paging` (`room_id`,`message_id` DESC),
  CONSTRAINT `chat_messages_ibfk_1` FOREIGN KEY (`room_id`) REFERENCES `chat_rooms` (`room_id`) ON DELETE CASCADE,
  CONSTRAINT `chat_messages_ibfk_2` FOREIGN KEY (`sender_card_id`) REFERENCES `cards` (`card_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=312 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='채팅 메시지 로그';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `chat_participants`
--

DROP TABLE IF EXISTS `chat_participants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_participants` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `room_id` bigint NOT NULL,
  `card_id` bigint NOT NULL COMMENT '참여자(명함)',
  `room_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '내가 설정한 방 이름',
  `alarm_on` tinyint(1) DEFAULT '1' COMMENT '알림 수신 여부',
  `last_read_message_id` bigint DEFAULT '0' COMMENT '안 읽은 메시지 계산용',
  `joined_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_room_card` (`room_id`,`card_id`),
  UNIQUE KEY `UKsj2mxfbyq5k40k8611n4g5sv` (`room_id`,`card_id`),
  KEY `card_id` (`card_id`),
  CONSTRAINT `chat_participants_ibfk_1` FOREIGN KEY (`room_id`) REFERENCES `chat_rooms` (`room_id`) ON DELETE CASCADE,
  CONSTRAINT `chat_participants_ibfk_2` FOREIGN KEY (`card_id`) REFERENCES `cards` (`card_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='채팅방 참여자 목록';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `chat_rooms`
--

DROP TABLE IF EXISTS `chat_rooms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_rooms` (
  `room_id` bigint NOT NULL AUTO_INCREMENT,
  `room_type` enum('DM','GROUP') COLLATE utf8mb4_unicode_ci DEFAULT 'DM',
  `related_group_id` bigint DEFAULT NULL COMMENT '그룹 채팅일 경우 연결(싸피 14기 공지방)',
  `custom_room_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`room_id`),
  KEY `related_group_id` (`related_group_id`),
  CONSTRAINT `chat_rooms_ibfk_1` FOREIGN KEY (`related_group_id`) REFERENCES `group_types` (`group_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='채팅방(갠톡, 사적인 단톡)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `folders`
--

DROP TABLE IF EXISTS `folders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `folders` (
  `folder_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '폴더 주인',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '폴더 이름',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`folder_id`),
  UNIQUE KEY `uk_user_folder` (`user_id`,`name`),
  CONSTRAINT `folders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='사용자 지정 명함첩 구분용 폴더';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `group_members`
--

DROP TABLE IF EXISTS `group_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `group_members` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `group_id` bigint NOT NULL,
  `card_id` bigint NOT NULL COMMENT '참여한 명함',
  `joined_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `group_id` (`group_id`),
  KEY `card_id` (`card_id`),
  CONSTRAINT `group_members_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `group_types` (`group_id`) ON DELETE CASCADE,
  CONSTRAINT `group_members_ibfk_2` FOREIGN KEY (`card_id`) REFERENCES `cards` (`card_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='그룹 소속 멤버';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `group_types`
--

DROP TABLE IF EXISTS `group_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `group_types` (
  `group_id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '그룹명',
  `category` enum('SCHOOL','COMPANY','CLUB','OTHER') COLLATE utf8mb4_unicode_ci DEFAULT 'OTHER',
  `code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '입장 코드',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`group_id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='소속/그룹 정의';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `nfc_device_group_map`
--

DROP TABLE IF EXISTS `nfc_device_group_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nfc_device_group_map` (
  `group_id` bigint NOT NULL,
  `device_id` bigint NOT NULL,
  PRIMARY KEY (`group_id`,`device_id`),
  KEY `idx_group_map_device` (`device_id`),
  CONSTRAINT `fk_group_map_device` FOREIGN KEY (`device_id`) REFERENCES `nfc_devices` (`device_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_group_map_group` FOREIGN KEY (`group_id`) REFERENCES `nfc_device_groups` (`group_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='NFC 권한 그룹-기기 매핑';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `nfc_device_groups`
--

DROP TABLE IF EXISTS `nfc_device_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nfc_device_groups` (
  `group_id` bigint NOT NULL AUTO_INCREMENT,
  `owner_user_id` bigint NOT NULL COMMENT '그룹 소유자(기기 등록자)',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '권한 그룹 이름 (A/B/C 등)',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`group_id`),
  UNIQUE KEY `uk_nfc_device_groups_owner_name` (`owner_user_id`,`name`),
  CONSTRAINT `fk_nfc_device_groups_owner` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='NFC 권한 그룹';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `nfc_devices`
--

DROP TABLE IF EXISTS `nfc_devices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nfc_devices` (
  `device_id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '기기 이름 (기숙사 정문)',
  `auth_token` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '장비 인증 토큰',
  `security_contact` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '보안 담당자 연락처',
  `owner_user_id` bigint NOT NULL COMMENT '기기 소유자(등록자)',
  `device_uid` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '태깅 시 들어오는 고유 식별값',
  `location_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '기기 위치명',
  `location_addr` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '기기 위치 주소',
  `status` enum('ACTIVE','INACTIVE') COLLATE utf8mb4_unicode_ci DEFAULT 'ACTIVE' COMMENT '기기 상태',
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '장비 메모',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`device_id`),
  UNIQUE KEY `auth_token` (`auth_token`),
  UNIQUE KEY `uk_nfc_devices_uid` (`device_uid`),
  KEY `idx_nfc_devices_owner` (`owner_user_id`),
  CONSTRAINT `fk_nfc_devices_owner` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='NFC 태깅 장비(게이트)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `notification_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `noti_type` enum('EXCHANGE_REQ','CHAT_INVITE','SECURITY_ALERT','CARD_UPDATE','ETC','CARD_UPDATED','CARD_SHARE_REQUEST','CARD_SHARE_ACCEPTED','CARD_SHARE_REJECTED','EXCHANGE_SESSION_CODE','PASS_ISSUED','PASS_REVOKED','GUESTBOOK_CREATED') COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '알림 제목',
  `message` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '알림 내용',
  `related_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '클릭 시 이동할 링크/ID',
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`notification_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=189 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='알림 목록';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `token` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expired_at` datetime NOT NULL,
  `revoked` bit(1) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_refresh_token_token` (`token`),
  KEY `idx_refresh_tokens_expired_at` (`expired_at`),
  KEY `idx_refresh_tokens_user_id` (`user_id`),
  CONSTRAINT `fk_refresh_tokens_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `relations`
--

DROP TABLE IF EXISTS `relations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `relations` (
  `relation_id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL COMMENT '명함을 가진 사람(User ID)',
  `target_card_id` bigint NOT NULL COMMENT '저장된 명함(Card ID)',
  `status` enum('LINKED','TRASH','WAITING') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `memo` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '뒷면 메모',
  `tags` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '태그 (#개발자, #부산)',
  `folder_id` bigint DEFAULT NULL COMMENT '소속된 폴더 ID(없으면 미분류)',
  `meet_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '교환 시간',
  `meet_place_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '만난 장소명 (예: 스타벅스)',
  `meet_place_addr` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '장소 주소',
  `meet_kakao_place_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '카카오 장소 ID (하이퍼링크용, 이건 쓸 일 없을거 같긴 함)',
  `meet_lat` decimal(10,7) DEFAULT NULL COMMENT '위도 (Latitude)',
  `meet_lng` decimal(10,7) DEFAULT NULL COMMENT '경도 (Longitude)',
  `meet_weather` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `meet_temp` double DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`relation_id`),
  KEY `folder_id` (`folder_id`),
  KEY `idx_relations_owner_id` (`owner_id`),
  KEY `idx_relations_target_card_id` (`target_card_id`),
  KEY `idx_relations_status` (`status`),
  CONSTRAINT `relations_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `relations_ibfk_2` FOREIGN KEY (`target_card_id`) REFERENCES `cards` (`card_id`) ON DELETE CASCADE,
  CONSTRAINT `relations_ibfk_3` FOREIGN KEY (`folder_id`) REFERENCES `folders` (`folder_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='명함첩(관계) 테이블';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `security_alerts`
--

DROP TABLE IF EXISTS `security_alerts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `security_alerts` (
  `alert_id` bigint NOT NULL AUTO_INCREMENT,
  `owner_user_id` bigint NOT NULL COMMENT '기기 소유자 ID',
  `device_id` bigint NOT NULL COMMENT '기기 ID',
  `group_id` bigint NOT NULL COMMENT '권한 그룹 ID',
  `card_id` bigint DEFAULT NULL COMMENT '태깅된 명함 ID',
  `pass_owner_user_id` bigint DEFAULT NULL COMMENT '출입증(명함) 소유자 ID',
  `nfc_uuid` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '태깅된 출입 토큰 원문',
  `device_uid` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '기기 고유 식별값',
  `device_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '기기 이름',
  `location_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '기기 위치명',
  `revoked_count` bigint DEFAULT NULL COMMENT '폐기된 그룹 토큰 수',
  `severity` enum('LOW','MEDIUM','HIGH') COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '보안 알림 심각도',
  `title` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '알림 제목',
  `message` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '알림 메시지',
  `related_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '관련 URL',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`alert_id`),
  KEY `fk_security_alerts_card` (`card_id`),
  KEY `idx_security_alerts_owner` (`owner_user_id`),
  KEY `idx_security_alerts_device` (`device_id`),
  KEY `idx_security_alerts_group` (`group_id`),
  KEY `idx_security_alerts_created_at` (`created_at`),
  KEY `idx_security_alerts_pass_owner` (`pass_owner_user_id`),
  CONSTRAINT `fk_security_alerts_card` FOREIGN KEY (`card_id`) REFERENCES `cards` (`card_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_security_alerts_device` FOREIGN KEY (`device_id`) REFERENCES `nfc_devices` (`device_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_security_alerts_group` FOREIGN KEY (`group_id`) REFERENCES `nfc_device_groups` (`group_id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_security_alerts_owner` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_security_alerts_pass_owner` FOREIGN KEY (`pass_owner_user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='보안 알림 이벤트';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `security_team_members`
--

DROP TABLE IF EXISTS `security_team_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `security_team_members` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_user_id` bigint NOT NULL COMMENT '담당 기기 소유자',
  `user_id` bigint NOT NULL COMMENT '보안팀 멤버',
  `active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_security_team_unique` (`owner_user_id`,`user_id`),
  KEY `fk_security_team_member` (`user_id`),
  CONSTRAINT `fk_security_team_member` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_security_team_owner` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='기기 소유자별 보안팀 매핑';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` bigint NOT NULL AUTO_INCREMENT COMMENT '사용자 고유 ID',
  `login_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '로그인 아이디',
  `password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'BCrypt 암호화 비밀번호',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '실명',
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '계정 찾기용 이메일',
  `phone_number` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '본인인증 및 찾기용 전화번호',
  `provider` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'GENERAL' COMMENT 'kakao, google, general',
  `fcm_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'FCM 토큰 (로그아웃 시 NULL)',
  `device_uuid` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '기기 식별 UUID',
  `main_card_id` bigint DEFAULT NULL COMMENT '앱 선택 시 처음 나타날 카드 ID',
  `is_admin` tinyint(1) DEFAULT '0' COMMENT '관리자 여부',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `login_id` (`login_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phone_number` (`phone_number`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='사용자 관리 테이블';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `wallet_sync_state`
--

DROP TABLE IF EXISTS `wallet_sync_state`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wallet_sync_state` (
  `owner_id` bigint NOT NULL,
  `last_update_id` bigint NOT NULL DEFAULT '0' COMMENT '동기화 확인용',
  `pending_card_ids` json DEFAULT NULL COMMENT '갱신이 필요한 카드 ID 목록(JSON Array)',
  `occurred_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`owner_id`),
  CONSTRAINT `wallet_sync_state_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='명함첩 동기화 상태';
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-02  1:07:27
