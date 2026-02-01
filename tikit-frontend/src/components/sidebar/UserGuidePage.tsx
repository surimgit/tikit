import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  SafeAreaView,
  Platform,
  StatusBar,
} from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// 타입 정의
interface GuideItem {
  id: string;
  iconName: any;
  iconLib: 'Feather' | 'Ionicons' | 'MaterialCommunityIcons';
  title: string;
  subtitle: string;
  steps: string[];
  tips?: string[];
}

interface UserGuidePageProps {
  onBack: () => void;
}

// 데이터 정의 (아이콘 라이브러리 매핑 포함)
const guideItems: GuideItem[] = [
  {
    id: '1',
    iconName: 'flash',
    iconLib: 'Ionicons',
    title: '명함 교환하기 (범프)',
    subtitle: '스와이프 제스처로 빠르게 명함 교환',
    steps: [
      '1. 명함 모드에서 화면을 위로 스와이프하세요',
      '2. "교환 준비 완료" 화면이 나타나면 상대방과 폰을 부딪히세요 (범프)',
      '3. 진동과 함께 매칭이 완료됩니다',
      '4. 상대방의 명함을 확인하고 [저장] 버튼을 누르세요',
      '5. 보관함에서 교환한 명함을 확인할 수 있습니다',
    ],
    tips: [
      '💡 범프는 살짝만 터치해도 인식됩니다',
      '💡 범프가 안 될 경우, 폰을 더 가까이 대보세요',
    ],
  },
  {
    id: '2',
    iconName: 'smartphone',
    iconLib: 'Feather',
    title: 'NFC 태깅하기',
    subtitle: '출입증 모드로 간편하게 인증',
    steps: [
      '1. 상단 토글에서 [출입증] 모드로 전환하세요',
      '2. 화면을 위로 스와이프하세요',
      '3. "NFC 태깅 대기중" 화면이 나타납니다',
      '4. 폰을 NFC 리더기에 가까이 대세요',
      '5. "출입 승인" 화면이 나타나면 완료!',
    ],
    tips: [
      '💡 NFC는 폰 뒷면 상단에 위치합니다',
      '💡 폰 케이스가 두꺼우면 인식이 어려울 수 있습니다',
    ],
  },
  {
    id: '3',
    iconName: 'scan-helper',
    iconLib: 'MaterialCommunityIcons',
    title: '명함 스캔하기 (OCR)',
    subtitle: 'AI로 종이 명함을 디지털로 변환',
    steps: [
      '1. 왼쪽 상단 햄버거 메뉴(☰)를 여세요',
      '2. 파란색 [명함 스캔] 버튼을 누르세요',
      '3. 카메라가 켜지면 명함을 화면 안에 맞추세요',
      '4. [스캔] 버튼을 눌러 촬영하세요',
      '5. AI가 자동으로 정보를 인식합니다',
      '6. 정보를 확인하고 [저장]을 누르세요',
    ],
    tips: [
      '💡 밝은 곳에서 촬영하면 인식률이 높아집니다',
      '💡 명함이 화면을 가득 채우도록 촬영하세요',
    ],
  },
  {
    id: '4',
    iconName: 'users',
    iconLib: 'Feather',
    title: '멀티 페르소나 명함 만들기',
    subtitle: '학교/직장/동아리별 다른 명함 관리',
    steps: [
      '1. 하단 [내 명함] 탭을 누르세요',
      '2. 우측 상단 [+] 버튼을 누르세요',
      '3. [직접 입력] 또는 [스캔하기] 중 선택하세요',
      '4. 카테고리를 선택하세요 (직장/학교/동아리/게임)',
      '5. 정보를 입력하고 [저장]을 누르세요',
      '6. 교환 화면에서 스와이프로 명함을 전환할 수 있습니다',
    ],
    tips: [
      '💡 각 카테고리마다 고유한 색상이 적용됩니다',
      '💡 최대 10개의 명함을 만들 수 있습니다',
    ],
  },
  {
    id: '5',
    iconName: 'bell',
    iconLib: 'Feather',
    title: '명함 업데이트 알림',
    subtitle: '상대방의 정보 변경 실시간 알림',
    steps: [
      '1. 교환한 명함의 정보가 변경되면 자동으로 알림이 옵니다',
      '2. 우측 상단 종 아이콘을 눌러 알림 센터를 확인하세요',
      '3. 알림을 누르면 해당 명함의 상세 정보를 볼 수 있습니다',
      '4. 변경된 내용은 빨간색으로 표시됩니다',
      '5. 타임라인에서 모든 변경 이력을 확인할 수 있습니다',
    ],
    tips: [
      '💡 알림은 푸시 알림으로도 받을 수 있습니다',
      '💡 환경설정에서 알림을 끌 수 있습니다',
    ],
  },
  {
    id: '6',
    iconName: 'trash-2', // help-circle 대신 삭제 관련 아이콘으로 변경하거나 help-circle 유지 가능
    iconLib: 'Feather',
    title: '명함 삭제 및 복구',
    subtitle: '실수로 삭제한 명함 복구하기',
    steps: [
      '1. 보관함에서 삭제하고 싶은 명함을 왼쪽으로 스와이프하세요',
      '2. [삭제] 버튼을 누르면 휴지통으로 이동합니다',
      '3. 휴지통 탭에서 삭제된 명함을 확인할 수 있습니다',
      '4. 30일 이내에 [복구] 버튼을 눌러 복구할 수 있습니다',
      '5. 30일이 지나면 자동으로 영구 삭제됩니다',
    ],
    tips: ['💡 [영구 삭제]를 누르면 즉시 삭제되며 복구할 수 없습니다'],
  },
];

// 아이콘 렌더링 헬퍼 컴포넌트
const IconRenderer = ({
  lib,
  name,
  size,
  color,
}: {
  lib: string;
  name: any;
  size: number;
  color: string;
}) => {
  if (lib === 'Ionicons') return <Ionicons name={name} size={size} color={color} />;
  if (lib === 'MaterialCommunityIcons')
    return <MaterialCommunityIcons name={name} size={size} color={color} />;
  return <Feather name={name} size={size} color={color} />;
};

export function UserGuidePage({ onBack }: UserGuidePageProps) {
  const [selectedGuide, setSelectedGuide] = useState<GuideItem | null>(null);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#111827" />

      {/* 헤더 */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Feather name="chevron-left" size={24} color="#9CA3AF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>이용 가이드</Text>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* 상단 소개 섹션 */}
        <View style={styles.introSection}>
          <LinearGradient
            colors={['#7C3AED', '#8B5CF6']} // Violet-600 to Purple-500
            style={styles.introIconContainer}
          >
            <Feather name="help-circle" size={32} color="white" />
          </LinearGradient>
          <Text style={styles.introTitle}>TIKIT 사용법</Text>
          <Text style={styles.introSubtitle}>자주 묻는 질문과 튜토리얼</Text>
        </View>

        {/* 가이드 리스트 */}
        <View style={styles.listContainer}>
          {guideItems.map((guide) => (
            <TouchableOpacity
              key={guide.id}
              onPress={() => setSelectedGuide(guide)}
              style={styles.card}
              activeOpacity={0.7}
            >
              <View style={styles.cardInner}>
                {/* 아이콘 */}
                <LinearGradient
                  colors={['#7C3AED', '#8B5CF6']}
                  style={styles.cardIconBox}
                >
                  <IconRenderer
                    lib={guide.iconLib}
                    name={guide.iconName}
                    size={24}
                    color="white"
                  />
                </LinearGradient>

                {/* 텍스트 */}
                <View style={styles.cardTextContainer}>
                  <Text style={styles.cardTitle}>{guide.title}</Text>
                  <Text style={styles.cardSubtitle} numberOfLines={1}>
                    {guide.subtitle}
                  </Text>
                </View>

                {/* 화살표 */}
                <Feather name="chevron-right" size={20} color="#6B7280" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* 상세 가이드 모달 */}
      <Modal
        visible={!!selectedGuide}
        animationType="slide"
        presentationStyle="pageSheet" // iOS에서 카드 스타일
        onRequestClose={() => setSelectedGuide(null)}
      >
        <SafeAreaView style={styles.modalContainer}>
          {selectedGuide && (
            <View style={{ flex: 1 }}>
              {/* 모달 헤더 */}
              <View style={styles.modalHeader}>
                <TouchableOpacity
                  onPress={() => setSelectedGuide(null)}
                  style={styles.backButton}
                >
                  <Feather name="chevron-down" size={24} color="#9CA3AF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>상세 가이드</Text>
                <View style={{ width: 40 }} /> 
              </View>

              <ScrollView style={styles.modalContent} contentContainerStyle={{ paddingBottom: 60 }}>
                {/* 아이콘 */}
                <LinearGradient
                  colors={['#7C3AED', '#8B5CF6']}
                  style={styles.modalIconBox}
                >
                  <IconRenderer
                    lib={selectedGuide.iconLib}
                    name={selectedGuide.iconName}
                    size={32}
                    color="white"
                  />
                </LinearGradient>

                {/* 제목 */}
                <Text style={styles.modalTitle}>{selectedGuide.title}</Text>
                <Text style={styles.modalSubtitle}>{selectedGuide.subtitle}</Text>

                {/* 단계별 설명 */}
                <View style={styles.stepsContainer}>
                  <Text style={styles.sectionLabel}>사용 방법</Text>
                  {selectedGuide.steps.map((step, index) => (
                    <View key={index} style={styles.stepItem}>
                      <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>{index + 1}</Text>
                      </View>
                      <Text style={styles.stepText}>{step}</Text>
                    </View>
                  ))}
                </View>

                {/* 꿀팁 */}
                {selectedGuide.tips && selectedGuide.tips.length > 0 && (
                  <View style={styles.tipBox}>
                    <Text style={styles.tipLabel}>도움말</Text>
                    {selectedGuide.tips.map((tip, index) => (
                      <Text key={index} style={styles.tipText}>
                        {tip}
                      </Text>
                    ))}
                  </View>
                )}
              </ScrollView>
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // Gray-900
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937', // Gray-800
    backgroundColor: '#111827',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    padding: 8,
    borderRadius: 999,
    // hover 효과는 RN에서 TouchableOpacity opacity로 대체됨
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
  },
  introSection: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
    marginBottom: 8,
  },
  introIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    // 그림자 (iOS/Android)
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  introTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  introSubtitle: {
    fontSize: 16,
    color: '#9CA3AF', // Gray-400
  },
  listContainer: {
    padding: 16,
    gap: 12,
  },
  card: {
    width: '100%',
    backgroundColor: '#1F2937', // Gray-800
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#374151', // Gray-700
    marginBottom: 12,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
  },
  cardIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  
  // 모달 스타일
  modalContainer: {
    flex: 1,
    backgroundColor: '#111827',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  modalContent: {
    flex: 1,
    padding: 24,
  },
  modalIconBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#9CA3AF',
    marginBottom: 32,
    lineHeight: 24,
  },
  stepsContainer: {
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  stepItem: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(124, 58, 237, 0.2)', // Violet-600/20
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumberText: {
    color: '#A78BFA', // Violet-400
    fontWeight: 'bold',
    fontSize: 14,
  },
  stepText: {
    flex: 1,
    color: '#D1D5DB', // Gray-300
    fontSize: 16,
    lineHeight: 24,
  },
  tipBox: {
    backgroundColor: 'rgba(124, 58, 237, 0.1)', // Violet-600/10
    borderColor: 'rgba(124, 58, 237, 0.3)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  tipLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#A78BFA',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#D1D5DB',
    marginBottom: 8,
    lineHeight: 20,
  },
});