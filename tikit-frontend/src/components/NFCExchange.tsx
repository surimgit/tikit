import React, { useEffect, useState, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, Platform } from 'react-native';
import NfcManager, { Ndef, NfcTech } from 'react-native-nfc-manager';
import { nfcExchangeStyles as styles } from '@/styles/nfcExchange.styles';
import { createExchangeSession } from '@/api/exchange';

interface NFCExchangeProps {
	visible: boolean;
	myToken: string;
	onPeerToken: (token: string) => Promise<void> | void;
	onCancel: () => void;
	myUserId?: number;
	myCardId?: number;
	accessToken?: string;
}

// HCE-based Time-sliced Role Switching configuration
const SLOT_MS = 400; // Time slot duration in milliseconds

export function NFCExchange({ 
	visible, 
	myToken, 
	onPeerToken, 
	onCancel,
	myUserId,
	myCardId,
	accessToken,
}: NFCExchangeProps) {
	const [status, setStatus] = useState<'idle' | 'waiting' | 'reader' | 'hce' | 'done' | 'error'>('idle');
	const [error, setError] = useState<string | null>(null);
	const [currentRole, setCurrentRole] = useState<'reader' | 'hce'>('reader');
	const switchIntervalRef = useRef<NodeJS.Timeout | null>(null);
	const phaseOffsetRef = useRef<number>(0);
	const prevRoleRef = useRef<'reader' | 'hce'>('reader');
	const isActiveRef = useRef<boolean>(false);
	const isSwitchingRef = useRef<boolean>(false);  // Prevent overlapping switches

	useEffect(() => {
		NfcManager.start().catch(() => {});
	}, []);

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
		if (!myUserId) {
			// Fallback to timestamp-based offset
			return Date.now() % SLOT_MS;
		}
		// Use userId hash as phase offset
		const hash = myUserId.toString().split('').reduce((acc, char) => {
			return acc + char.charCodeAt(0);
		}, 0);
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
		setStatus('waiting');
		isActiveRef.current = true;

		// Calculate phase offset once at start
		phaseOffsetRef.current = calculatePhaseOffset();
		console.log('[NFC] Phase offset:', phaseOffsetRef.current, 'userId:', myUserId);

		// Initial role determination
		const initialRole = determineRole();
		prevRoleRef.current = initialRole;
		setCurrentRole(initialRole);
		await switchToRole(initialRole);

		// Start periodic role switching
		switchIntervalRef.current = setInterval(async () => {
			if (!isActiveRef.current || isSwitchingRef.current) return;

			const newRole = determineRole();
			if (newRole !== prevRoleRef.current) {
				console.log('[NFC] Switching role:', prevRoleRef.current, '→', newRole);
				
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
		if (!records || records.length === 0) return null;

		try {
			const textRecord = records.find((r) => r.tnf === Ndef.TNF_WELL_KNOWN);
			if (!textRecord) return null;
			return Ndef.text.decodePayload(textRecord.payload);
		} catch (e) {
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
				await activateReaderMode();
			} else {
				setStatus('hce');
				await activateHCEMode();
			}
		} catch (e: any) {
			if (!e?.message?.includes('cancel') && isActiveRef.current) {
				console.error('[NFC] Role switch error:', e);
			}
		}
	};

	/**
	 * Activate Reader Mode - Attempt to read peer's NFC data
	 */
	const activateReaderMode = async () => {
		try {
			console.log('[NFC] Reader Mode activated');
			
			// Create a race between NFC read and timeout (1 seconds)
			// 시간 조정을 하려면 setTimeout의 값을 변경하세요
			try {
				await Promise.race([
					NfcManager.requestTechnology(NfcTech.Ndef, {
						alertMessage: '휴대폰을 맞대세요 (Reader)',
					}),
					new Promise((_, reject) => 
						setTimeout(() => reject(new Error('Reader mode timeout')), 1000)
					),
				]);
			} catch (timeoutErr: any) {
				if (timeoutErr.message === 'Reader mode timeout') {
					console.log('[NFC] Reader mode timeout - switching to next role');
					return; // Exit gracefully without throwing
				}
				throw timeoutErr;
			}

			// Try to read immediately
			const tag = await NfcManager.getTag();
			
			const peerToken = extractTokenFromTag(tag);
			console.log('[NFC] Extracted peerToken:', peerToken);

			if (peerToken && isActiveRef.current) {
				// Successfully read peer data - stop switching
				isActiveRef.current = false;
				if (switchIntervalRef.current) {
					clearInterval(switchIntervalRef.current);
					switchIntervalRef.current = null;
				}

				console.log('[NFC] ✅ Reader SUCCESS! Peer token:', peerToken);

				// Parse peer token: "userId:cardId"
				const parts = peerToken.split(':');
				const partnerUserId = parts.length >= 1 ? parseInt(parts[0], 10) : NaN;
				const partnerCardId = parts.length >= 2 ? parseInt(parts[1], 10) : NaN;

				console.log('[NFC] Parsed - partnerUserId:', partnerUserId, 'partnerCardId:', partnerCardId);

				// Send exchange request to server
				if (myUserId && myCardId && accessToken && !isNaN(partnerUserId) && !isNaN(partnerCardId)) {
					try {
						console.log('[NFC] Sending API request:', { partnerUserId, myCardId, partnerCardId });
						const response = await createExchangeSession(
							{
								partnerUserId,
								myCardId,
								partnerCardId,
							},
							accessToken
						);
						console.log('[NFC] ✅ Exchange confirmed:', response);
					} catch (apiError: any) {
						console.error('[NFC] ❌ API error:', apiError?.message || apiError);
					}
				} else {
					console.warn('[NFC] ⚠️ Missing required fields - myUserId:', myUserId, 'myCardId:', myCardId, 'accessToken:', !!accessToken, 'partnerId valid:', !isNaN(partnerUserId), 'partnerCardId valid:', !isNaN(partnerCardId));
				}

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
			console.log('[NFC] HCE Mode activated - myToken:', myToken);
			
			// In production, this would activate Android HCE service
			// For now, use NDEF write mode as a placeholder
			// Create a race between NFC write and timeout (3 seconds)
			try {
				await Promise.race([
					NfcManager.requestTechnology(NfcTech.Ndef, {
						alertMessage: '휴대폰을 맞대세요 (HCE)',
					}),
					new Promise((_, reject) => 
						setTimeout(() => reject(new Error('HCE mode timeout')), 1000)
					),
				]);
			} catch (timeoutErr: any) {
				if (timeoutErr.message === 'HCE mode timeout') {
					console.log('[NFC] HCE mode timeout - switching to next role');
					return; // Exit gracefully without throwing
				}
				throw timeoutErr;
			}

			// Write own data to be read by peer
			const tokenToWrite = myToken || '';
			console.log('[NFC] Writing to NFC - tokenToWrite:', tokenToWrite);
			
			const message = Ndef.encodeMessage([Ndef.textRecord(tokenToWrite)]);
			if (message) {
				await NfcManager.ndefHandler.writeNdefMessage(message);
				console.log('[NFC] ✅ HCE Data written successfully:', tokenToWrite);
			} else {
				console.log('[NFC] Ndef.encodeMessage returned null (may continue switching)');
			}
		} catch (e: any) {
			// Normal - timeout or operation cancelled, will switch to Reader
			console.log('[NFC] HCE Mode error (expected during switching):', e?.message);
		}
	};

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
					{status === 'error' && (
						<Text style={[styles.statusText, styles.errorText]}>{error}</Text>
					)}
					<Text style={[styles.hint, { marginTop: 8 }]}>
						역할 자동 전환: {currentRole === 'reader' ? 'Reader' : 'HCE'} (Phase: {phaseOffsetRef.current}ms)
					</Text>
					<Text style={styles.hint}>
						NFC가 켜져 있는지 확인해주세요{Platform.OS === 'android' ? ' (설정 > 연결 > NFC)' : ''}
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

