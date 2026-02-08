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
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='발급된 출입증 관리';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `access_passes`
--

LOCK TABLES `access_passes` WRITE;
/*!40000 ALTER TABLE `access_passes` DISABLE KEYS */;
INSERT INTO `access_passes` VALUES (8,105,'4a7c0afa-8b46-4bdb-a99a-669ff59ee6d8',1,'2026-02-05 23:33:42','2027-02-07 23:33:42','ACTIVE',NULL,7,34,NULL,NULL),(9,131,'5c66a90a-962f-4eb5-99ed-333d820f3090',0,'2026-02-09 01:22:26','2026-02-09 05:22:26','REVOKED',NULL,7,34,'2026-02-09 01:24:16','관리자 회수'),(10,118,'83e3f296-ace6-4284-85b1-a013ace31dd6',0,'2026-02-09 02:07:06','2026-02-09 06:07:06','ACTIVE',NULL,7,34,NULL,NULL);
/*!40000 ALTER TABLE `access_passes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `account_devices`
--

DROP TABLE IF EXISTS `account_devices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `account_devices` (
  `account_device_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `device_uid` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`account_device_id`),
  UNIQUE KEY `uk_account_devices_user_uid` (`user_id`,`device_uid`),
  KEY `idx_account_devices_user` (`user_id`),
  KEY `idx_account_devices_uid` (`device_uid`),
  CONSTRAINT `fk_account_devices_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `account_devices`
--

LOCK TABLES `account_devices` WRITE;
/*!40000 ALTER TABLE `account_devices` DISABLE KEYS */;
/*!40000 ALTER TABLE `account_devices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `card_history`
--

DROP TABLE IF EXISTS `card_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `card_history` (
  `history_id` bigint NOT NULL AUTO_INCREMENT COMMENT '히스토리 고유 ID',
  `card_id` bigint NOT NULL COMMENT '어떤 명함의 기록인지 (FK)',
  `field_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '변경된 컬럼명 (예: nickname, person_phone)',
  `old_value` text COLLATE utf8mb4_unicode_ci COMMENT '변경 전 값 (모든 타입을 문자열로 변환하여 저장)',
  `new_value` text COLLATE utf8mb4_unicode_ci COMMENT '변경 후 값 (모든 타입을 문자열로 변환하여 저장)',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '수정 일시',
  PRIMARY KEY (`history_id`),
  KEY `card_id` (`card_id`),
  CONSTRAINT `card_history_ibfk_1` FOREIGN KEY (`card_id`) REFERENCES `cards` (`card_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='명함 수정 이력 로그';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `card_history`
--

LOCK TABLES `card_history` WRITE;
/*!40000 ALTER TABLE `card_history` DISABLE KEYS */;
INSERT INTO `card_history` VALUES (30,105,'companyPhone',NULL,'','2026-02-08 16:57:40'),(31,105,'faxNum',NULL,'','2026-02-08 16:57:40'),(32,105,'address',NULL,'','2026-02-08 16:57:40'),(33,105,'profileImageUrl',NULL,'','2026-02-08 16:57:40'),(34,105,'designTemplate','null','2','2026-02-08 16:57:40'),(35,117,'profileImageUrl','','https://dnmsu2spha214.cloudfront.net/b2fdc03b-db5c-47e2-a533-e0edaf24093e.jpeg','2026-02-08 17:39:08'),(36,118,'profileImageUrl','https://dnmsu2spha214.cloudfront.net/e241be96-cb32-48c4-b219-220b77a7cac6.jpeg','https://dnmsu2spha214.cloudfront.net/649cca54-46cb-4767-9171-02a4d57a8d26.jpeg','2026-02-08 18:45:31'),(37,117,'cardEmail','ipado@gmail.com','iPado@gmail.com','2026-02-08 23:35:54'),(38,117,'organization','Madrid','Real Madrid CF','2026-02-08 23:35:54'),(39,105,'address','','부산시 동래구 한양아파트','2026-02-09 02:11:09'),(40,105,'designTemplate','2','3','2026-02-09 02:11:09'),(41,105,'address','부산시 동래구 한양아파트','부산시 녹산 갑을병원','2026-02-09 02:19:48'),(42,105,'designTemplate','3','1','2026-02-09 02:19:48'),(43,105,'nickname','User A','최연웅','2026-02-09 02:22:42'),(44,105,'position','Staff','DF','2026-02-09 02:22:42'),(45,105,'address','부산시 녹산 갑을병원','동래한양아파트','2026-02-09 02:22:42'),(46,105,'designTemplate','1','4','2026-02-09 02:22:42'),(47,105,'nickname','최연웅','호두감자','2026-02-09 02:27:28'),(48,105,'position','DF','Goat','2026-02-09 02:27:28'),(49,105,'profileImageUrl','','https://dnmsu2spha214.cloudfront.net/6722cc86-9544-47ee-aaa5-adcfcad2e134.jpeg','2026-02-09 02:27:28'),(50,105,'nickname','호두감자','호두','2026-02-09 02:30:49'),(51,105,'profileImageUrl','https://dnmsu2spha214.cloudfront.net/6722cc86-9544-47ee-aaa5-adcfcad2e134.jpeg','https://dnmsu2spha214.cloudfront.net/2b048bdf-0394-4e4d-8505-af19f95caba4.jpeg','2026-02-09 02:30:49');
/*!40000 ALTER TABLE `card_history` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=132 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='명함(페르소나) 테이블';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cards`
--

LOCK TABLES `cards` WRITE;
/*!40000 ALTER TABLE `cards` DISABLE KEYS */;
INSERT INTO `cards` VALUES (105,34,'GENERAL','호두','asdf@test.com','01012112222','','','Goat','Tikit','동래한양아파트',NULL,NULL,'https://dnmsu2spha214.cloudfront.net/2b048bdf-0394-4e4d-8505-af19f95caba4.jpeg',4,1,NULL,NULL),(117,42,'GENERAL','CR7','iPado@gmail.com','','','','Egoist','Real Madrid CF','Portugal',NULL,NULL,'https://dnmsu2spha214.cloudfront.net/b2fdc03b-db5c-47e2-a533-e0edaf24093e.jpeg',1,1,NULL,NULL),(118,44,'GENERAL','Goat','goat@gmail.com','0101111234','','','메슬렁','Inter Miami','USA',NULL,NULL,'https://dnmsu2spha214.cloudfront.net/649cca54-46cb-4767-9171-02a4d57a8d26.jpeg',1,1,NULL,NULL),(121,45,'GENERAL','최연웅','email@email.com','01012345678','','','Frontend','SSAFY 14TH','부산광역시',NULL,NULL,'',1,1,NULL,NULL),(123,42,'GENERAL','홍길동','','','','','의적','조선','충청도',NULL,NULL,'',1,1,NULL,NULL),(130,42,'GENERAL','사스날','london@naver.com','0104444444','','','4등','이피엘','런던',NULL,NULL,'',3,1,NULL,NULL),(131,41,'GENERAL','김윤성','kys01@email.com','01014721472','','','Frontend','SSAFY 14TH','부산 강서구 명지동',NULL,NULL,'',1,1,NULL,NULL);
/*!40000 ALTER TABLE `cards` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=527 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='채팅 메시지 로그';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_messages`
--

LOCK TABLES `chat_messages` WRITE;
/*!40000 ALTER TABLE `chat_messages` DISABLE KEYS */;
INSERT INTO `chat_messages` VALUES (494,32,NULL,'CR7님이 입장했습니다.','SYSTEM','2026-02-09 00:34:22',NULL),(495,32,NULL,'CR7님이 Goat님을 초대했습니다.','SYSTEM','2026-02-09 00:34:22',NULL),(496,32,117,'1','TEXT','2026-02-09 00:41:17',NULL),(497,33,NULL,'CR7님이 입장했습니다.','SYSTEM','2026-02-09 01:16:00',NULL),(498,33,NULL,'CR7님이 User A님을 초대했습니다.','SYSTEM','2026-02-09 01:16:00',NULL),(499,34,NULL,'User A님이 입장했습니다.','SYSTEM','2026-02-09 02:14:07',NULL),(500,34,NULL,'User A님이 Goat, 최연웅님을 초대했습니다.','SYSTEM','2026-02-09 02:14:07',NULL),(501,35,NULL,'User A님이 입장했습니다.','SYSTEM','2026-02-09 02:20:18',NULL),(502,35,NULL,'User A님이 Goat, CR7님을 초대했습니다.','SYSTEM','2026-02-09 02:20:18',NULL),(503,35,105,'안녕하세요','TEXT','2026-02-09 02:20:23',NULL),(504,35,105,'ㅎ.ㅎ','TEXT','2026-02-09 02:20:26',NULL),(505,35,105,'안녕감자','TEXT','2026-02-09 02:20:30',NULL),(506,35,105,'https://dnmsu2spha214.cloudfront.net/42168021-05c6-4d98-9780-e41ea34ea990.jpeg','IMAGE','2026-02-09 02:20:38',NULL),(507,36,NULL,'최연웅님이 입장했습니다.','SYSTEM','2026-02-09 02:23:12',NULL),(508,36,NULL,'최연웅님이 Goat, CR7님을 초대했습니다.','SYSTEM','2026-02-09 02:23:12',NULL),(509,36,105,'https://dnmsu2spha214.cloudfront.net/4d2c7c6f-b4f5-440a-8e69-9c2b89c396db.jpeg','IMAGE','2026-02-09 02:23:18',NULL),(510,36,105,'안녕하세요','TEXT','2026-02-09 02:23:21',NULL),(511,36,105,'안녕감자','TEXT','2026-02-09 02:23:23',NULL),(512,36,NULL,'최연웅님이 김윤성, 최연웅님을 초대했습니다.','SYSTEM','2026-02-09 02:23:30',NULL),(513,36,105,'안녕하세요','TEXT','2026-02-09 02:23:33',NULL),(514,37,NULL,'호두감자님이 입장했습니다.','SYSTEM','2026-02-09 02:27:59',NULL),(515,37,NULL,'호두감자님이 Goat, CR7님을 초대했습니다.','SYSTEM','2026-02-09 02:27:59',NULL),(516,37,105,'안농','TEXT','2026-02-09 02:28:03',NULL),(517,37,105,'ㅎ.ㅎ','TEXT','2026-02-09 02:28:04',NULL),(518,37,105,'https://dnmsu2spha214.cloudfront.net/c808475c-aec6-46db-8869-383d0761e8fa.jpeg','IMAGE','2026-02-09 02:28:09',NULL),(519,37,NULL,'호두감자님이 최연웅, 김윤성님을 초대했습니다.','SYSTEM','2026-02-09 02:28:16',NULL),(520,37,105,'안녕감자','TEXT','2026-02-09 02:28:20',NULL),(521,38,NULL,'호두님이 입장했습니다.','SYSTEM','2026-02-09 02:31:14',NULL),(522,38,NULL,'호두님이 최연웅, 김윤성님을 초대했습니다.','SYSTEM','2026-02-09 02:31:14',NULL),(523,38,105,'안농','TEXT','2026-02-09 02:31:19',NULL),(524,38,105,'https://dnmsu2spha214.cloudfront.net/bcca4c94-9321-4bd5-ad82-1717b04665b9.jpeg','IMAGE','2026-02-09 02:31:24',NULL),(525,38,NULL,'호두님이 Goat, CR7님을 초대했습니다.','SYSTEM','2026-02-09 02:31:30',NULL),(526,38,105,'Siiiiiiiuuuuuuuuu','TEXT','2026-02-09 02:31:34',NULL);
/*!40000 ALTER TABLE `chat_messages` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='채팅방 참여자 목록';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_participants`
--

LOCK TABLES `chat_participants` WRITE;
/*!40000 ALTER TABLE `chat_participants` DISABLE KEYS */;
INSERT INTO `chat_participants` VALUES (45,32,117,NULL,1,496,NULL),(46,32,118,NULL,1,0,NULL),(47,33,117,NULL,1,498,NULL),(48,33,105,NULL,1,498,NULL),(49,34,105,NULL,1,500,NULL),(50,34,118,NULL,1,0,NULL),(51,34,121,NULL,1,500,NULL),(52,35,105,NULL,1,506,NULL),(53,35,118,NULL,1,0,NULL),(54,35,117,NULL,1,0,NULL),(55,36,105,NULL,1,513,NULL),(56,36,118,NULL,1,0,NULL),(57,36,117,NULL,1,0,NULL),(58,36,131,NULL,1,0,NULL),(59,36,121,NULL,1,0,NULL),(60,37,105,NULL,1,520,NULL),(61,37,118,NULL,1,0,NULL),(62,37,117,NULL,1,0,NULL),(63,37,121,NULL,1,0,NULL),(64,37,131,NULL,1,0,NULL),(65,38,105,NULL,1,526,NULL),(66,38,121,NULL,1,0,NULL),(67,38,131,NULL,1,0,NULL),(68,38,118,NULL,1,0,NULL),(69,38,117,NULL,1,0,NULL);
/*!40000 ALTER TABLE `chat_participants` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='채팅방(갠톡, 사적인 단톡)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_rooms`
--

LOCK TABLES `chat_rooms` WRITE;
/*!40000 ALTER TABLE `chat_rooms` DISABLE KEYS */;
INSERT INTO `chat_rooms` VALUES (32,'DM',NULL,'Goat','2026-02-09 00:34:21'),(33,'DM',NULL,'User A','2026-02-09 01:15:59'),(34,'DM',NULL,'Goat, 최연웅','2026-02-09 02:14:07'),(35,'DM',NULL,'Goat, CR7','2026-02-09 02:20:17'),(36,'DM',NULL,'Goat, CR7','2026-02-09 02:23:12'),(37,'DM',NULL,'Goat, CR7','2026-02-09 02:27:58'),(38,'DM',NULL,'최연웅, 김윤성','2026-02-09 02:31:14');
/*!40000 ALTER TABLE `chat_rooms` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `folders`
--

LOCK TABLES `folders` WRITE;
/*!40000 ALTER TABLE `folders` DISABLE KEYS */;
/*!40000 ALTER TABLE `folders` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `group_members`
--

LOCK TABLES `group_members` WRITE;
/*!40000 ALTER TABLE `group_members` DISABLE KEYS */;
/*!40000 ALTER TABLE `group_members` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `group_types`
--

LOCK TABLES `group_types` WRITE;
/*!40000 ALTER TABLE `group_types` DISABLE KEYS */;
/*!40000 ALTER TABLE `group_types` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `nfc_device_group_map`
--

LOCK TABLES `nfc_device_group_map` WRITE;
/*!40000 ALTER TABLE `nfc_device_group_map` DISABLE KEYS */;
INSERT INTO `nfc_device_group_map` VALUES (7,6);
/*!40000 ALTER TABLE `nfc_device_group_map` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='NFC 권한 그룹';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `nfc_device_groups`
--

LOCK TABLES `nfc_device_groups` WRITE;
/*!40000 ALTER TABLE `nfc_device_groups` DISABLE KEYS */;
INSERT INTO `nfc_device_groups` VALUES (7,34,'DEVICE-60CE01A4AE30','2026-02-07 23:33:42');
/*!40000 ALTER TABLE `nfc_device_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `nfc_device_keys`
--

DROP TABLE IF EXISTS `nfc_device_keys`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nfc_device_keys` (
  `key_id` bigint NOT NULL AUTO_INCREMENT,
  `device_uid` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `public_key_pem` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `active` tinyint(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`key_id`),
  UNIQUE KEY `uk_nfc_device_keys_uid` (`device_uid`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `nfc_device_keys`
--

LOCK TABLES `nfc_device_keys` WRITE;
/*!40000 ALTER TABLE `nfc_device_keys` DISABLE KEYS */;
INSERT INTO `nfc_device_keys` VALUES (3,'60CE01A4AE30','-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEvwKhxoUs0mX9ZkQ4+imfE8dbbq4Fp1YgTYQhVyFP/E/76+N924HJ78lPF0tG0ycfcg6raNrnajf1zIgmbl1RVQ==\n-----END PUBLIC KEY-----\n',1,'2026-02-05 10:39:40.889247');
/*!40000 ALTER TABLE `nfc_device_keys` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `nfc_device_provisions`
--

DROP TABLE IF EXISTS `nfc_device_provisions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nfc_device_provisions` (
  `provision_id` bigint NOT NULL AUTO_INCREMENT,
  `device_uid` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `auth_token_hash` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `issued_at` datetime(6) NOT NULL,
  `expires_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`provision_id`),
  UNIQUE KEY `uk_nfc_device_provisions_uid` (`device_uid`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `nfc_device_provisions`
--

LOCK TABLES `nfc_device_provisions` WRITE;
/*!40000 ALTER TABLE `nfc_device_provisions` DISABLE KEYS */;
/*!40000 ALTER TABLE `nfc_device_provisions` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='NFC 태깅 장비(게이트)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `nfc_devices`
--

LOCK TABLES `nfc_devices` WRITE;
/*!40000 ALTER TABLE `nfc_devices` DISABLE KEYS */;
INSERT INTO `nfc_devices` VALUES (6,'기숙사 정문','35fcfa0ed43c883d3a9c256cc0ab20bb1196f767585b6f5c434310c45bd5b5bd','01012345678',34,'60CE01A4AE30','본관 1층 로비','부산광역시 ...','ACTIVE','야간에는 출입 제한','2026-02-07 23:33:42');
/*!40000 ALTER TABLE `nfc_devices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `notification_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `noti_type` enum('EXCHANGE_REQ','CHAT_INVITE','SECURITY_ALERT','CARD_UPDATE','ETC','CARD_UPDATED','CARD_SHARE_REQUEST','CARD_SHARE_ACCEPTED','CARD_SHARE_REJECTED','EXCHANGE_SESSION_CODE','PASS_ISSUED','PASS_REVOKED','GUESTBOOK_CREATED','CARD_EXCHANGED','CARD_DELETED') COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '알림 제목',
  `message` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '알림 내용',
  `related_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '클릭 시 이동할 링크/ID',
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`notification_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=461 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='알림 목록';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (375,34,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:112',0,'2026-02-08 01:40:11'),(430,34,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:118',0,'2026-02-08 18:57:46'),(436,44,'CARD_UPDATED','명함 교환 완료','이미 교환된 명함입니다.','EXCHANGE:117',0,'2026-02-08 19:20:15'),(438,44,'CARD_UPDATED','명함 교환 완료','이미 교환된 명함입니다.','EXCHANGE:117',0,'2026-02-08 19:20:52'),(440,44,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:117',0,'2026-02-08 19:21:47'),(441,42,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:118',0,'2026-02-08 19:24:57'),(442,44,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:117',0,'2026-02-08 19:24:58'),(443,44,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:119',0,'2026-02-08 19:29:23'),(444,44,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:120',0,'2026-02-08 19:35:17'),(445,41,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:122',0,'2026-02-08 20:38:19'),(446,45,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:105',0,'2026-02-08 23:08:28'),(447,34,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:121',0,'2026-02-08 23:08:29'),(448,41,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:125',0,'2026-02-08 23:58:57'),(449,42,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:105',0,'2026-02-09 00:07:11'),(450,34,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:117',0,'2026-02-09 00:07:11'),(451,41,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:124',0,'2026-02-09 00:30:14'),(452,41,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:129',0,'2026-02-09 00:31:20'),(453,41,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:128',0,'2026-02-09 00:40:32'),(454,46,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:126',0,'2026-02-09 00:44:19'),(455,42,'CARD_DELETED','명함 삭제','내 명함이 삭제되었습니다.','CARD:127',0,'2026-02-09 00:53:14'),(456,41,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:105',0,'2026-02-09 01:22:04'),(457,34,'CARD_EXCHANGED','명함 교환 완료','새 명함이 도착했습니다.','EXCHANGE:131',0,'2026-02-09 01:22:05'),(458,41,'PASS_ISSUED','임시 출입증 발급','임시 출입 권한이 발급되었습니다.','PASS:9',0,'2026-02-09 01:22:26'),(459,41,'PASS_REVOKED','임시 출입증 회수','임시 출입 권한이 회수되었습니다.','PASS:9',0,'2026-02-09 01:24:16'),(460,44,'PASS_ISSUED','임시 출입증 발급','임시 출입 권한이 발급되었습니다.','PASS:10',0,'2026-02-09 02:07:06');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pass_requests`
--

DROP TABLE IF EXISTS `pass_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pass_requests` (
  `request_id` bigint NOT NULL AUTO_INCREMENT,
  `requester_user_id` bigint NOT NULL COMMENT '대상 사용자(User)',
  `issuer_user_id` bigint NOT NULL COMMENT '발급 관리자(User)',
  `card_id` bigint NOT NULL COMMENT '권한 받을 명함 ID',
  `group_id` bigint DEFAULT NULL COMMENT '권한 그룹(선택)',
  `device_id` bigint DEFAULT NULL COMMENT '단일 게이트(선택)',
  `status` enum('APPROVED','REJECTED','CANCELLED','EXPIRED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'APPROVED',
  `start_at` datetime NOT NULL,
  `end_at` datetime NOT NULL,
  `reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '발급 사유',
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '관리자 메모',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `decided_at` datetime DEFAULT NULL,
  PRIMARY KEY (`request_id`),
  KEY `fk_pass_requests_requester` (`requester_user_id`),
  KEY `fk_pass_requests_card` (`card_id`),
  KEY `fk_pass_requests_group` (`group_id`),
  KEY `fk_pass_requests_device` (`device_id`),
  CONSTRAINT `fk_pass_requests_card` FOREIGN KEY (`card_id`) REFERENCES `cards` (`card_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_pass_requests_device` FOREIGN KEY (`device_id`) REFERENCES `nfc_devices` (`device_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_pass_requests_group` FOREIGN KEY (`group_id`) REFERENCES `nfc_device_groups` (`group_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_pass_requests_requester` FOREIGN KEY (`requester_user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='임시 출입증 발급 이력(관리자 직접 발급 포함)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pass_requests`
--

LOCK TABLES `pass_requests` WRITE;
/*!40000 ALTER TABLE `pass_requests` DISABLE KEYS */;
INSERT INTO `pass_requests` VALUES (1,41,34,131,7,6,'APPROVED','2026-02-09 01:22:26','2026-02-09 05:22:26','임시 출입 권한 부여',NULL,NULL,NULL,NULL),(2,44,34,118,7,6,'APPROVED','2026-02-09 02:07:06','2026-02-09 06:07:06','임시 출입 권한 부여',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `pass_requests` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=150 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='명함첩(관계) 테이블';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `relations`
--

LOCK TABLES `relations` WRITE;
/*!40000 ALTER TABLE `relations` DISABLE KEYS */;
INSERT INTO `relations` VALUES (136,34,118,'LINKED',NULL,NULL,NULL,'2026-02-08 18:57:45','307호','부산광역시 강서구 307호',NULL,35.0927200,128.9092348,'맑음',-2.4,'2026-02-08 18:57:45.479550'),(137,44,105,'LINKED',NULL,NULL,NULL,'2026-02-08 18:57:45','307호','부산광역시 강서구 307호',NULL,35.0927200,128.9092348,'맑음',-2.4,'2026-02-08 18:57:45.485109'),(142,44,117,'LINKED',NULL,NULL,NULL,'2026-02-08 19:24:57','307호','부산광역시 강서구 307호',NULL,35.0927272,128.9092623,'맑음',-2.7,'2026-02-08 19:24:57.329135'),(144,34,121,'LINKED',NULL,NULL,NULL,'2026-02-08 23:08:28','일부호','부산광역시 명지동 일부호',NULL,35.0879590,128.9026189,'맑음',-4.5,'2026-02-08 23:08:28.278198'),(145,45,105,'LINKED',NULL,NULL,NULL,'2026-02-08 23:08:28','일부호','부산광역시 명지동 일부호',NULL,35.0879590,128.9026189,'맑음',-4.5,'2026-02-08 23:08:28.315318'),(146,34,117,'LINKED',NULL,NULL,NULL,'2026-02-09 00:07:11','218-6','부산광역시 신호동 218-6',NULL,35.0854936,128.8791877,'맑음',-4.9,'2026-02-09 00:07:10.608288'),(147,42,105,'LINKED',NULL,NULL,NULL,'2026-02-09 00:07:11','218-6','부산광역시 신호동 218-6',NULL,35.0854936,128.8791877,'맑음',-4.9,'2026-02-09 00:07:10.614127'),(148,41,105,'LINKED',NULL,NULL,NULL,'2026-02-09 01:22:04','일부호','부산광역시 명지동 일부호',NULL,35.0879144,128.9026351,'맑음',-5.2,'2026-02-09 01:22:04.224029'),(149,34,131,'LINKED',NULL,NULL,NULL,'2026-02-09 01:22:05','일부호','부산광역시 명지동 일부호',NULL,35.0879144,128.9026351,'맑음',-5.2,'2026-02-09 01:22:04.801175');
/*!40000 ALTER TABLE `relations` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `security_alerts`
--

LOCK TABLES `security_alerts` WRITE;
/*!40000 ALTER TABLE `security_alerts` DISABLE KEYS */;
/*!40000 ALTER TABLE `security_alerts` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `security_team_members`
--

LOCK TABLES `security_team_members` WRITE;
/*!40000 ALTER TABLE `security_team_members` DISABLE KEYS */;
/*!40000 ALTER TABLE `security_team_members` ENABLE KEYS */;
UNLOCK TABLES;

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
  `profile_image_url` varchar(512) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `login_id` (`login_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phone_number` (`phone_number`)
) ENGINE=InnoDB AUTO_INCREMENT=47 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='사용자 관리 테이블';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (34,'userA','$2a$10$dGL4tg8S7Bqb93s63oXpxuOqWtbGSMXGCcgQm3MTIOzJQwpAvcr6O','User A','usera@test.com','01011112222','GENERAL','f8kmHgI_SXW-R1eBiij-rl:APA91bGRfqW8wuD8f1oXRn9GVanAIh6cj99ev5EG00iVekSq3ctVj_Zz76XJbwLnTk8u8Ecsvq_dKm7xKEqHgy8ZoBkUFoPINnMl8KlSDm_2EwashadEoME','dev-a',105,0,NULL,NULL,NULL),(41,'kakao:4699075504','$2a$10$02fxfVb7xds6VjWuWGQlYefCX8Ds2GCofF.vflZ3OEByRTaQXyRFi','김윤성',NULL,NULL,'KAKAO','diNQ5C2BTB2Y6qHVcbipm2:APA91bEINbUQh1P9p6qsiWI372bTNaoaBrAK0flkZ3Ua9qkawFNb3KsfmGUsj35gFJthdCJE6WVixgBHH1TTPZ8gIYB95-pNj8jipbsQkiO8WB8fz-rjKLw',NULL,131,0,NULL,NULL,NULL),(42,'test','$2a$10$zlswDrD6k8yF6c8AZhaFB.sxWPMKBn7oWKIKtP01YgcVG.8urgVzC','호날두','test@test.com','01012345678','GENERAL','f8kmHgI_SXW-R1eBiij-rl:APA91bGRfqW8wuD8f1oXRn9GVanAIh6cj99ev5EG00iVekSq3ctVj_Zz76XJbwLnTk8u8Ecsvq_dKm7xKEqHgy8ZoBkUFoPINnMl8KlSDm_2EwashadEoME','',117,0,NULL,NULL,NULL),(43,'test33','$2a$10$hbk/IYRBH6w3hY4Z705i.ugrSrIbFqK1BoOf7F/28EAQccyvDnBXC','asdfasdf','test33@test.com','01033333333','GENERAL',NULL,NULL,NULL,0,NULL,NULL,NULL),(44,'messi','$2a$10$f8AL0k4loVzYXarJ19W3YOjgbcEz2/PAm1Wp6c39oGxfHXWMYyRom','Messi','goat@gmail.com','01011111234','GENERAL',NULL,NULL,118,0,NULL,NULL,NULL),(45,'kakao:4699439736','$2a$10$yja67pYFx2SfZ4nSzJVkBej2dvrBwsC7G8xuMf43PqQ0M6Mvos.0a','최연웅',NULL,NULL,'KAKAO','cGnHKJIQTMeTioIm-Lwwbd:APA91bH1O0U1_eGYKfFzPiVaSQaCxfWYmkqk6vQm5okBZluRMpvnLxvmJmoLmlkVyAIHNFsMLty8Vkms13Npul6cGcKZpeCeOzyG86hWQY_hlkrjL2dWP0Q',NULL,121,0,NULL,NULL,NULL),(46,'user01','$2a$10$/s1j5vpNiUpL0qzBTw2eau1u/R5JgWTqCqgc/lkSmnlHCvr8hx3N.','김진수','user01@email.com','01014721472','GENERAL','cGnHKJIQTMeTioIm-Lwwbd:APA91bH1O0U1_eGYKfFzPiVaSQaCxfWYmkqk6vQm5okBZluRMpvnLxvmJmoLmlkVyAIHNFsMLty8Vkms13Npul6cGcKZpeCeOzyG86hWQY_hlkrjL2dWP0Q',NULL,NULL,0,NULL,NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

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

--
-- Dumping data for table `wallet_sync_state`
--

LOCK TABLES `wallet_sync_state` WRITE;
/*!40000 ALTER TABLE `wallet_sync_state` DISABLE KEYS */;
INSERT INTO `wallet_sync_state` VALUES (34,4,'[118, 121, 117, 131]','2026-02-09 01:22:05'),(41,1,'[105]','2026-02-09 01:22:04'),(42,5,'[118, 105]','2026-02-09 00:07:11'),(43,0,'[]','2026-02-08 17:01:45'),(44,5,'[117, 105]','2026-02-08 19:24:57'),(45,1,'[105]','2026-02-08 23:08:28'),(46,0,'[]','2026-02-09 00:01:18');
/*!40000 ALTER TABLE `wallet_sync_state` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-09  3:04:29
