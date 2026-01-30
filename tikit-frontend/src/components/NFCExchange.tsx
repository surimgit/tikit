import React, { useEffect, useState, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, Platform, Alert, Linking, NativeModules } from 'react-native';
import NfcManager, { Ndef, NfcTech } from 'react-native-nfc-manager';
type IsoDep = any;
import { nfcExchangeStyles as styles } from '@/styles/nfcExchange.styles';

interface NFCExchangeProps {
	visible: boolean;
	myToken: string;
	onPeerToken: (token: string) => Promise<void> | void;
	onCancel: () => void;
}

// HCE-based Time-sliced Role Switching configuration
const SLOT_MS = 400; // Time slot duration in milliseconds

export function NFCExchange({ 
	visible, 
	myToken, 
	onPeerToken, 
	onCancel,
}: NFCExchangeProps) {
	const [status, setStatus] = useState<'idle' | 'waiting' | 'reader' | 'hce' | 'done' | 'error'>('idle');
	const [error, setError] = useState<string | null>(null);
	const [currentRole, setCurrentRole] = useState<'reader' | 'hce'>('reader');
	const [nfcEnabled, setNfcEnabled] = useState<boolean | null>(null);
	const switchIntervalRef = useRef<NodeJS.Timeout | null>(null);
	const phaseOffsetRef = useRef<number>(0);
	const prevRoleRef = useRef<'reader' | 'hce'>('reader');
	const isActiveRef = useRef<boolean>(false);
	const isSwitchingRef = useRef<boolean>(false);  // Prevent overlapping switches

	useEffect(() => {
		NfcManager.start().then(() => {
			console.log('[NFC] ✅ NFC Manager started successfully');
			checkNFCStatus();
		}).catch((err) => {
			console.error('[NFC] ❌ NFC Manager start failed:', err);
			setError('NFC 초기화 실패: ' + (err?.message || '알 수 없는 오류'));
		});
	}, []);

	/**
	 * NFC 활성화 상태 확인
	 */
	const checkNFCStatus = async () => {
		try {
			const isSupported = await NfcManager.isSupported();
			console.log('[NFC] 지원 여부:', isSupported);
			
			const isEnabled = await NfcManager.isEnabled();
			console.log('[NFC] 활성화 상태:', isEnabled);
			setNfcEnabled(isEnabled);
			
			if (!isEnabled) {
				setError('NFC가 비활성화되어 있습니다');
				Alert.alert(
					'NFC 활성화 필요',
					'명함 교환 기능을 사용하려면 NFC를 활성화해야 합니다.',
					[
						{
							text: '설정 열기',
							onPress: () => {
								if (Platform.OS === 'android') {
									NfcManager.goToNfcSetting?.().catch(() => {
										// Fallback: open general settings
										Linking.openSettings();
									});
								}
							},
						},
						{
							text: '취소',
							onPress: onCancel,
						},
					]
				);
			}
		} catch (err) {
			console.warn('[NFC] 상태 확인 실패:', err);
		}
	};

	useEffect(() => {
		if (visible) {
			beginRoleSwitching();
		} else {
			stopRoleSwitching();
		}

		return () => {
			stopRoleSwitching();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [visible, myToken]);

	const cancelSession = async () => {
		try {
			await NfcManager.cancelTechnologyRequest();
		} catch {
			// ignore
		}
	};

	/**
	 * Calculate phase offset based on userId to ensure different switching timing
	 * between devices
	 */
	const calculatePhaseOffset = (): number => {
		if (!myToken) {
			// Fallback to timestamp-based offset
			return Date.now() % SLOT_MS;
		}
		// Use myToken hash as phase offset
		const hash = myToken.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
		return hash % SLOT_MS;
	};

	/**
	 * Determine current role based on time-sliced switching
	 */
	const determineRole = (): 'reader' | 'hce' => {
		const now = Date.now();
		const slot = Math.floor((now + phaseOffsetRef.current) / SLOT_MS);
		return slot % 2 === 0 ? 'reader' : 'hce';
	};

	/**
	 * Begin time-sliced role switching between Reader and HCE modes
	 */
	const beginRoleSwitching = async () => {
		setError(null);
		
		// NFC 활성화 상태 재확인
		if (!nfcEnabled) {
			try {
				const isEnabled = await NfcManager.isEnabled();
				setNfcEnabled(isEnabled);
				if (!isEnabled) {
					setError('NFC가 비활성화되어 있습니다');
					Alert.alert(
						'NFC 활성화 필요',
						'명함 교환 기능을 사용하려면 NFC를 활성화해야 합니다.',
						[
							{
								text: '설정 열기',
								onPress: () => {
									if (Platform.OS === 'android') {
										NfcManager.goToNfcSetting?.().catch(() => {
											Linking.openSettings();
										});
									}
								},
							},
							{
								text: '취소',
								onPress: onCancel,
							},
						]
					);
					return;
				}
			} catch (err) {
				console.warn('[NFC] 상태 확인 중 오류:', err);
			}
		}
		
		setStatus('waiting');
		isActiveRef.current = true;

		// Calculate phase offset once at start
		phaseOffsetRef.current = calculatePhaseOffset();
		console.log('[NFC] 🚀 NFC 교환 시작 - Phase offset:', phaseOffsetRef.current);

		// Initial role determination
		const initialRole = determineRole();
		prevRoleRef.current = initialRole;
		setCurrentRole(initialRole);
		console.log('[NFC] 📡 초기 역할 설정:', initialRole);
		await switchToRole(initialRole);

		// Start periodic role switching
		switchIntervalRef.current = setInterval(async () => {
			if (!isActiveRef.current || isSwitchingRef.current) return;

			const newRole = determineRole();
			if (newRole !== prevRoleRef.current) {
				console.log('[NFC] 🔄 역할 전환:', prevRoleRef.current, '→', newRole);
				
				// Prevent overlapping switches
				isSwitchingRef.current = true;
				
				try {
					await cancelSession(); // Cancel current session before switching
					prevRoleRef.current = newRole;
					setCurrentRole(newRole);
					await switchToRole(newRole);
				} finally {
					isSwitchingRef.current = false;
				}
			}
		}, 200); // Check frequently for role changes
	};

	/**
	 * Stop role switching and cleanup
	 */
	const stopRoleSwitching = async () => {
		isActiveRef.current = false;
		if (switchIntervalRef.current) {
			clearInterval(switchIntervalRef.current);
			switchIntervalRef.current = null;
		}
		await cancelSession();
		setStatus('idle');
	};

	const extractTokenFromTag = (tag: any): string | null => {
		const records = tag?.ndefMessage as any[] | undefined;
		
		// Alert으로 태그 정보 표시
		let tagDebugInfo = `🏷️ 태그 정보

ndefMessage: ${records ? '있음' : 'NULL ❌'}
레코드 개수: ${records?.length || 0}`;

		if (records && records.length > 0) {
			tagDebugInfo += `\n\n📋 레코드 목록:`;
			records.forEach((r, i) => {
				tagDebugInfo += `\n[${i}] tnf=${r.tnf}, type=${r.type}`;
			});
		}

		Alert.alert('🔎 NFC 태그 분석', tagDebugInfo, [{ text: 'OK' }]);

		if (!records || records.length === 0) {
			return null;
		}

		try {
			const textRecord = records.find((r) => r.tnf === Ndef.TNF_WELL_KNOWN);
			if (!textRecord) {
				Alert.alert('❌ 레코드 해석 실패', 'TNF_WELL_KNOWN 레코드를 찾을 수 없습니다', [{ text: 'OK' }]);
				return null;
			}
			
			const decoded = Ndef.text.decodePayload(textRecord.payload);
			Alert.alert('✅ peerToken 추출 성공', `디코딩된 값: ${decoded}`, [{ text: 'OK' }]);
			return decoded;
		} catch (e: any) {
			Alert.alert('❌ 디코딩 실패', `에러: ${e?.message}`, [{ text: 'OK' }]);
			return null;
		}
	};

	/**
	 * Switch to specified role (reader or HCE)
	 */
	const switchToRole = async (role: 'reader' | 'hce') => {
		if (!isActiveRef.current) return;

		try {
			if (role === 'reader') {
				setStatus('reader');
				console.log('[NFC] 👁️ Reader 모드 활성화 시도');
				await activateReaderMode();
			} else {
				setStatus('hce');
				console.log('[NFC] 📤 HCE 모드 활성화 시도');
				await activateHCEMode();
			}
		} catch (e: any) {
			if (!e?.message?.includes('cancel') && isActiveRef.current) {
				console.error('[NFC] ❌ 역할 전환 오류:', e);
				setError('NFC 오류: ' + (e?.message || '알 수 없는 오류'));
			}
		}
	};

	/**
	 * Activate Reader Mode - Attempt to read peer's NFC data using IsoDep
	 */
	const activateReaderMode = async () => {
		try {
			console.log('[NFC] 👁️ Reader 모드 활성화 중 (IsoDep)...');
			
			// Request IsoDep technology (Android P2P standard)
			try {
				console.log('[NFC] 📡 IsoDep 기술 요청 중...');
				await Promise.race([
					NfcManager.requestTechnology(NfcTech.IsoDep, {
						alertMessage: '휴대폰을 맞대세요 (Reader)',
					}),
					new Promise((_, reject) => 
						setTimeout(() => reject(new Error('Reader mode timeout')), 1000)
					),
				]);
				console.log('[NFC] ✅ IsoDep 기술 활성화 성공');
			} catch (timeoutErr: any) {
				if (timeoutErr.message === 'Reader mode timeout') {
					console.log('[NFC] ⏱️ Reader 모드 타임아웃 - 다음 역할로 전환');
					return; // Exit gracefully without throwing
				}
				throw timeoutErr;
			}

			// Read data using IsoDep APDU commands
			const tag = await NfcManager.getTag();
			console.log('[NFC] 🏷️ IsoDep 태그 감지:', tag);
			
			// Alert으로 태그가 지원하는 NFC 기술 표시
			const techList = tag?.techTypes || [];
			const techInfo = `🔧 Reader가 요청한 기술: IsoDep

📱 감지된 태그가 지원하는 기술:
${techList.length > 0 ? techList.map((t: string, i: number) => `[${i}] ${t}`).join('\n') : '❌ 없음'}

총 ${techList.length}개 기술 지원`;
			
			Alert.alert('🔍 NFC 기술 분석', techInfo, [{ text: 'OK' }]);
			
			// Send APDU SELECT command to HCE service
			const AID = 'F0010203040506'; // Custom AID for our app
			const selectCommand = [0x00, 0xA4, 0x04, 0x00, 0x07, ...AID.match(/.{2}/g)!.map(h => parseInt(h, 16)), 0x00];
			
			console.log('[NFC] 📤 APDU SELECT 명령 전송:', selectCommand);
			Alert.alert('📤 APDU 전송', `SELECT 명령 전송 중...\nAID: ${AID}`, [{ text: 'OK' }]);
			
			const selectResponse = await NfcManager.isoDepHandler.transceive(selectCommand);
			console.log('[NFC] 📥 SELECT 응답:', selectResponse);
			
			// Send GET DATA command
			const getDataCommand = [0x00, 0xCA, 0x00, 0x00, 0x00];
			console.log('[NFC] 📤 APDU GET DATA 명령 전송');
			
			const dataResponse = await NfcManager.isoDepHandler.transceive(getDataCommand);
			console.log('[NFC] 📥 GET DATA 응답:', dataResponse);
			
			// Debug: Show raw APDU response
			Alert.alert('🔍 Raw APDU Response', 
				`Length: ${dataResponse.length}\n` +
				`Bytes: [${dataResponse.join(', ')}]\n` +
				`Hex: ${dataResponse.map(b => b.toString(16).padStart(2, '0')).join(' ')}`,
				[{ text: 'OK' }]
			);
			
			// Parse response (remove status bytes 90 00)
			if (dataResponse.length < 2) {
				Alert.alert('❌ 응답 없음', 'HCE에서 데이터를 받지 못했습니다', [{ text: 'OK' }]);
				return;
			}
			
			const statusBytes = dataResponse.slice(-2);
			const isSuccess = statusBytes[0] === 0x90 && statusBytes[1] === 0x00;
			
			if (!isSuccess) {
				Alert.alert('❌ APDU 실패', `상태: ${statusBytes[0].toString(16)} ${statusBytes[1].toString(16)}`, [{ text: 'OK' }]);
				return;
			}
			
			const payload = dataResponse.slice(0, -2);
			const peerToken = String.fromCharCode(...payload);
			
			console.log('[NFC] ✅ APDU로 peerToken 수신:', peerToken);
			Alert.alert('✅ peerToken 수신', `APDU 응답: ${peerToken}`, [{ text: 'OK' }]);
			console.log('[NFC] 📦 추출된 peerToken:', peerToken);

			// Alert으로 peerToken 추출 결과 표시
			Alert.alert('📦 NFC 태그 읽음', `peerToken: ${peerToken || 'NULL - 추출 실패'}`, [{ text: 'OK' }]);

			if (peerToken && isActiveRef.current) {
				// Successfully read peer data - stop switching
				isActiveRef.current = false;
				if (switchIntervalRef.current) {
					clearInterval(switchIntervalRef.current);
					switchIntervalRef.current = null;
				}

				console.log('[NFC] ✅ Reader 성공! Peer token:', peerToken);
				await onPeerToken(peerToken);
				setStatus('done');
			}
		} catch (e: any) {
			// Normal - timeout or no tag present, will switch to HCE
			if (!e?.message?.includes('cancel')) {
				// Silent fail - this is expected when no tag is present
			}
		}
	};

	/**
	 * Activate HCE Mode - Emulate card for peer to read
	 * Note: React Native NFC Manager doesn't have direct HCE support
	 * Using NDEF write as fallback for demonstration
	 */
	const activateHCEMode = async () => {
		try {
			if (Platform.OS === 'android' && NativeModules.HceModule) {
				await NativeModules.HceModule.setTokenData(myToken);
				console.log('[NFC] Token set in HCE service:', myToken);
			}
			await new Promise(resolve => setTimeout(resolve, 1000));
		} catch (e: any) {
			console.log('[NFC] HCE error:', e?.message);
		}
	};
	// const activateHCEMode = async () => {
	// 	try {
	// 		console.log('[NFC] 📤 HCE 모드 활성화 중 - myToken:', myToken);
			
	// 		// In production, this would activate Android HCE service
	// 		// For now, use NDEF write mode as a placeholder
	// 		// Create a race between NFC write and timeout (3 seconds)
	// 		try {
	// 			console.log('[NFC] � NFC 기술 요청 중 (HCE)...');
	// 			await Promise.race([
	// 				NfcManager.requestTechnology(NfcTech.Ndef, {
	// 					alertMessage: '휴대폰을 맞대세요 (HCE)',
	// 				}),
	// 				new Promise((_, reject) => 
	// 					setTimeout(() => reject(new Error('HCE mode timeout')), 1000)
	// 				),
	// 			]);
	// 			console.log('[NFC] ✅ NFC 기술 활성화 성공 (HCE)');
	// 		}
			
	// 		// Wait for Reader to connect (HCE service handles APDU automatically)
	// 		// Just keep HCE mode active for 1 second
	// 		await new Promise(resolve => setTimeout(resolve, 1000));
	// 	} catch (e: any) {
	// 		// Normal - timeout or operation cancelled, will switch to Reader
	// 		console.log('[NFC] HCE Mode error (expected during switching):', e?.message);
	// 	}
	// };

	return (
		<Modal visible={visible} transparent animationType="fade">
			<View style={styles.backdrop}>
				<View style={styles.sheet}>
					<View style={styles.header}>
						<Text style={styles.title}>NFC 교환 준비</Text>
						<Text style={styles.subtitle}>
							휴대폰 상단을 서로 가까이 대서 토큰을 교환하세요
						</Text>
						<Text style={styles.subtitle}>
							내 토큰: {myToken}
						</Text>
					</View>

				<View style={styles.statusBox}>
					{status === 'waiting' && (
						<>
							<Text style={styles.statusText}>NFC 교환 준비 중...</Text>
							<Text style={styles.hint}>휴대폰을 맞대세요</Text>
						</>
					)}
					{status === 'reader' && (
						<>
							<Text style={styles.statusText}>📖 Reader Mode</Text>
							<Text style={styles.hint}>상대방 데이터 읽는 중...</Text>
						</>
					)}
					{status === 'hce' && (
						<>
							<Text style={styles.statusText}>📱 HCE Mode</Text>
							<Text style={styles.hint}>내 데이터 전송 대기 중...</Text>
						</>
					)}
					{status === 'done' && (
						<>
							<Text style={styles.statusText}>✅ 교환 완료!</Text>
							<Text style={styles.hint}>명함이 추가되었습니다</Text>
						</>
					)}
					
					{/* 에러 메시지 */}
					{error && (
						<View style={styles.errorBox}>
							<Text style={styles.errorTitle}>⚠️ 문제 발생</Text>
							<Text style={styles.errorMessage}>{error}</Text>
							<Text style={styles.errorHint}>
								• NFC가 활성화되어 있는지 확인하세요
								{'\n'}• 기기를 1-2cm 이내로 가까이 대세요
							</Text>
						</View>
					)}
					
					{/* 현재 상태 표시 */}
					{status !== 'error' && (
						<View style={styles.debugInfo}>
							<Text style={styles.debugText}>
								현재 역할: {currentRole === 'reader' ? '👁️ Reader' : '📤 HCE'}
							</Text>
							<Text style={styles.debugText}>
								{nfcEnabled === true ? '✅ NFC: 활성화' : nfcEnabled === false ? '❌ NFC: 비활성화' : '⏳ NFC: 확인 중'}
							</Text>
							<Text style={styles.debugText}>
								내 토큰: {myToken ? '준비됨' : '없음'}
							</Text>
						</View>
					)}
					
					<Text style={styles.hint}>
						{Platform.OS === 'android' ? '설정 > 연결 > NFC에서 활성화할 수 있습니다' : 'iPhone NFC 설정 확인'}
					</Text>
				</View>

				<TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
					<Text style={styles.cancelText}>취소</Text>
				</TouchableOpacity>
			</View>
		</View>
	</Modal>
	);
}

