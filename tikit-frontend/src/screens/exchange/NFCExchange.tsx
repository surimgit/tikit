import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import NfcManager, { Ndef, NfcTech } from 'react-native-nfc-manager';
import { nfcExchangeStyles as styles } from '@/styles/screens/nfcExchange.styles';

interface NFCExchangeProps {
	visible: boolean;
	myToken: string;
	onPeerToken: (token: string) => Promise<void> | void;
	onCancel: () => void;
}

export function NFCExchange({ visible, myToken, onPeerToken, onCancel }: NFCExchangeProps) {
	const [status, setStatus] = useState<'idle' | 'waiting' | 'reading' | 'done' | 'error'>('idle');
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		NfcManager.start().catch(() => {});
	}, []);

	useEffect(() => {
		if (visible) {
			beginSession();
		} else {
			cancelSession();
		}

		return () => {
			cancelSession();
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

	// UI 테스트용: 더미 교환 (실제 NFC 없이 바로 다음 단계로)
	const handleTestExchange = async () => {
		setStatus('waiting');
		// 0.5초 후 자동으로 다음 단계로 진행
		setTimeout(async () => {
			await onPeerToken('test-peer-token-12345');
		}, 500);
	};

	const beginSession = async () => {
		setError(null);
		setStatus('waiting');

		try {
			await NfcManager.start();
			await NfcManager.requestTechnology(NfcTech.Ndef, {
				alertMessage: '휴대폰을 맞대거나 NFC 태그에 가까이 대세요',
			});

			setStatus('reading');
			const tag = await NfcManager.getTag();

			// Write my token for the peer to read
			const message = Ndef.encodeMessage([Ndef.textRecord(myToken)]);
			if (message) {
				await NfcManager.ndefHandler.writeNdefMessage(message);
			}

			const peerToken = extractTokenFromTag(tag);
			if (!peerToken) {
				throw new Error('상대방 토큰을 읽지 못했습니다. 다시 시도하세요.');
			}

			await onPeerToken(peerToken);
			setStatus('done');
		} catch (e: any) {
			if (e?.message?.includes('cancel')) return;
			setError(e?.message || 'NFC 교환 중 오류가 발생했습니다');
			setStatus('error');
		} finally {
			cancelSession();
		}
	};

	return (
		<Modal visible={visible} transparent animationType="fade">
			<View style={styles.backdrop}>
				<View style={styles.sheet}>
					{/* 헤더 */}
					<Text style={styles.title}>교환 대기 중</Text>
					<Text style={styles.subtitle}>상대방과 휴대폰을 가깝게 부딪혀주세요</Text>

					{/* 휴대폰 아이콘 */}
					<View style={styles.iconContainer}>
						<View style={styles.phoneIcon}>
							<Feather name="smartphone" size={80} color="#8B5CF6" />
						</View>
					</View>

					{/* 교환하기 버튼 */}
					<TouchableOpacity style={styles.exchangeButton} onPress={handleTestExchange}>
						<LinearGradient
							colors={['#8B5CF6', '#A855F7']}
							start={{ x: 0, y: 0 }}
							end={{ x: 1, y: 0 }}
							style={styles.gradientButton}
						>
							<Text style={styles.exchangeButtonText}>교환하기</Text>
						</LinearGradient>
					</TouchableOpacity>

					{/* 안내 문구 */}
					<Text style={styles.hint}>상대방과 가까이 있으면 자동으로 교환됩니다</Text>

					{/* 취소 버튼 */}
					<TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
						<Feather name="x" size={18} color="#9CA3AF" />
						<Text style={styles.cancelText}>취소</Text>
					</TouchableOpacity>
				</View>
			</View>
		</Modal>
	);
}


