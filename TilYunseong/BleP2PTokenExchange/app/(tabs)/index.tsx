import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Pressable,
  FlatList,
  Platform,
} from 'react-native';
import { useBleHandshake } from '@/src/hooks/useBleHandshake';
import { useShakeToTrigger } from '@/src/sensors/useShakeToTrigger';

export default function Index() {
  const handshake = useBleHandshake();

  // 흔들기로 교환 모드 시작 (선택적 기능)
  useShakeToTrigger(() => {
    if (!handshake.isHandshakeActive && handshake.permissionState === 'granted') {
      handshake.startHandshake(15_000);
    }
  });

  // Peer 배열을 FlatList용으로 변환
  const peerRows = Array.from(handshake.peers.values()).map((p) => ({
    deviceId: p.deviceId,
    peerTokenHex: p.peerTokenHex,
    seenPeerToken: p.seenPeerToken,
    seenAckForMyToken: p.seenAckForMyToken,
    confirmed: p.confirmed,
    lastSeenAt: p.lastSeenAt,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />

      <View style={styles.header}>
        <Text style={styles.title}>🔐 BLE P2P Token Exchange</Text>
        <Text style={styles.subtitle}>
          일회성 토큰을 P2P 방식으로 안전하게 교환하는 테스트 앱
        </Text>
        <View style={styles.testGuide}>
          <Text style={styles.guideTitle}>📱 테스트 방법:</Text>
          <Text style={styles.guideText}>1. 두 개의 폰에 앱 설치</Text>
          <Text style={styles.guideText}>2. 양쪽에서 "교환 시작" 버튼 클릭</Text>
          <Text style={styles.guideText}>3. 15초 이내에 토큰 교환 완료</Text>
          <Text style={styles.guideText}>4. CONFIRMED 상태 확인</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>🔑 내 일회성 토큰 (16 bytes)</Text>
        <Text style={styles.mono} selectable>{handshake.myTokenHex}</Text>
        <Text style={styles.hint}>앱 시작 시 랜덤 생성됨</Text>

        <View style={styles.row}>
          <Text style={styles.label}>📡 교환 상태</Text>
          <View style={[
            styles.statusBadge,
            handshake.isHandshakeActive ? styles.statusActive : styles.statusIdle
          ]}>
            <Text style={styles.statusText}>
              {handshake.isHandshakeActive ? '🟢 ACTIVE' : '⚪ IDLE'}
            </Text>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>📤 광고</Text>
            <Text style={[styles.detailValue, handshake.isAdvertising && styles.activeText]}>
              {handshake.isAdvertising ? 'ON' : 'OFF'}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>📥 스캔</Text>
            <Text style={[styles.detailValue, handshake.isScanning && styles.activeText]}>
              {handshake.isScanning ? 'ON' : 'OFF'}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>🔐 권한</Text>
            <Text style={[
              styles.detailValue,
              handshake.permissionState === 'granted' && styles.activeText
            ]}>
              {handshake.permissionState === 'granted' ? 'OK' : 'NO'}
            </Text>
          </View>
        </View>

        {handshake.permissionState !== 'granted' && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>⚠️ BLE 권한이 필요합니다</Text>
          </View>
        )}

        <View style={styles.btnRow}>
          {!handshake.isHandshakeActive ? (
            <Pressable
              style={[
                styles.btn,
                styles.btnPrimary,
                handshake.permissionState !== 'granted' && styles.btnDisabled
              ]}
              onPress={() => handshake.startHandshake(15_000)}
              disabled={handshake.permissionState !== 'granted'}
            >
              <Text style={styles.btnText}>🚀 교환 시작 (15초)</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[styles.btn, styles.btnDanger]}
              onPress={() => handshake.stopHandshake()}
            >
              <Text style={styles.btnText}>⏹ 교환 중지</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>💡 작동 원리</Text>
          <Text style={styles.infoText}>
            • TOKEN 프레임: 내 토큰을 BLE로 광고{'\n'}
            • ACK 프레임: 상대 토큰을 받았음을 알림{'\n'}
            • CONFIRMED: 양쪽 모두 토큰 교환 완료
          </Text>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>👥 발견된 피어 (주변 기기)</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBadge}>
            <Text style={styles.statNumber}>{peerRows.length}</Text>
            <Text style={styles.statLabel}>총 기기</Text>
          </View>
          <View style={[styles.statBadge, styles.statBadgeSuccess]}>
            <Text style={styles.statNumber}>
              {peerRows.filter((p) => p.confirmed).length}
            </Text>
            <Text style={styles.statLabel}>완료</Text>
          </View>
          <View style={[styles.statBadge, styles.statBadgePending]}>
            <Text style={styles.statNumber}>
              {peerRows.filter((p) => !p.confirmed).length}
            </Text>
            <Text style={styles.statLabel}>대기</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={peerRows}
        keyExtractor={(item) => item.deviceId}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📡</Text>
            <Text style={styles.emptyText}>
              {handshake.isHandshakeActive
                ? '주변 기기를 찾는 중...'
                : '"교환 시작" 버튼을 눌러 주변 기기를 검색하세요'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.peerCard}>
            <View style={styles.peerTop}>
              <View style={styles.peerLeft}>
                <Text style={styles.peerIcon}>
                  {item.confirmed ? '✅' : '⏳'}
                </Text>
                <Text style={styles.peerId} numberOfLines={1}>
                  {item.deviceId.substring(0, 8)}...
                </Text>
              </View>
              <View style={[
                styles.badge,
                item.confirmed ? styles.badgeOk : styles.badgePending,
              ]}>
                <Text style={styles.badgeText}>
                  {item.confirmed ? 'CONFIRMED' : 'PENDING'}
                </Text>
              </View>
            </View>

            <View style={styles.tokenSection}>
              <Text style={styles.peerTokenLabel}>🔑 상대방 토큰</Text>
              <Text style={styles.monoSmall} selectable>
                {item.peerTokenHex ?? '(아직 수신하지 못함)'}
              </Text>
            </View>

            <View style={styles.statusGrid}>
              <View style={styles.statusItem}>
                <Text style={styles.statusIcon}>
                  {item.seenPeerToken ? '✅' : '⭕'}
                </Text>
                <Text style={styles.statusLabel}>토큰 수신</Text>
              </View>
              <View style={styles.statusItem}>
                <Text style={styles.statusIcon}>
                  {item.seenAckForMyToken ? '✅' : '⭕'}
                </Text>
                <Text style={styles.statusLabel}>ACK 수신</Text>
              </View>
            </View>

            <Text style={styles.metaMuted}>
              ⏰ {new Date(item.lastSeenAt).toLocaleTimeString()}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 16 },
  
  header: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    margin: 16,
    marginBottom: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#666', lineHeight: 20 },
  
  testGuide: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  guideTitle: { fontSize: 16, fontWeight: 'bold', color: '#1976d2', marginBottom: 8 },
  guideText: { fontSize: 13, color: '#1565c0', marginBottom: 4 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  
  label: { fontSize: 16, fontWeight: '600', color: '#555', marginBottom: 6 },
  mono: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
    color: '#1a73e8',
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
  hint: { fontSize: 12, color: '#999', marginTop: 4 },

  row: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    marginTop: 12,
  },
  
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#e0e0e0',
  },
  statusActive: { backgroundColor: '#4caf50' },
  statusIdle: { backgroundColor: '#9e9e9e' },
  statusText: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#fff',
  },

  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  detailItem: { alignItems: 'center' },
  detailLabel: { fontSize: 12, color: '#999', marginBottom: 4 },
  detailValue: { fontSize: 16, fontWeight: 'bold', color: '#999' },
  activeText: { color: '#4caf50' },

  warningBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  warningText: { fontSize: 14, color: '#856404', fontWeight: '600' },

  btnRow: { marginTop: 16 },
  btn: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  btnPrimary: { backgroundColor: '#1a73e8' },
  btnDanger: { backgroundColor: '#d32f2f' },
  btnDisabled: { backgroundColor: '#ccc', opacity: 0.6 },
  btnText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },

  infoBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f1f8e9',
    borderRadius: 8,
  },
  infoTitle: { fontSize: 14, fontWeight: 'bold', color: '#558b2f', marginBottom: 6 },
  infoText: { fontSize: 13, color: '#33691e', lineHeight: 20 },

  listHeader: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  
  statsRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-around',
  },
  statBadge: {
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    minWidth: 70,
  },
  statBadgeSuccess: { backgroundColor: '#e8f5e9' },
  statBadgePending: { backgroundColor: '#fff3e0' },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 11, color: '#999', marginTop: 4 },

  list: { paddingBottom: 80, paddingHorizontal: 16 },
  
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 8,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 14, color: '#999', textAlign: 'center', lineHeight: 20 },

  peerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  peerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  peerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  peerIcon: { fontSize: 24, marginRight: 8 },
  peerId: { 
    fontSize: 14, 
    color: '#666',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    flex: 1,
  },
  
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeOk: { backgroundColor: '#4caf50' },
  badgePending: { backgroundColor: '#ff9800' },
  badgeText: { fontSize: 11, fontWeight: 'bold', color: '#fff' },

  tokenSection: { 
    marginBottom: 12,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
  },
  peerTokenLabel: { fontSize: 13, fontWeight: '600', color: '#666', marginBottom: 6 },
  monoSmall: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 11,
    color: '#1a73e8',
  },

  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
    marginBottom: 8,
  },
  statusItem: { alignItems: 'center' },
  statusIcon: { fontSize: 20, marginBottom: 4 },
  statusLabel: { fontSize: 11, color: '#999' },

  metaMuted: { fontSize: 11, color: '#bbb', textAlign: 'right' },
});
