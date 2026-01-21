import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import NfcManager, { Ndef, NfcTech } from 'react-native-nfc-manager';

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
						{status === 'waiting' && <Text style={styles.statusText}>대기 중...</Text>}
						{status === 'reading' && <Text style={styles.statusText}>상대방 토큰 읽는 중...</Text>}
						{status === 'done' && <Text style={styles.statusText}>토큰 교환 완료!</Text>}
						{status === 'error' && (
							<Text style={[styles.statusText, styles.errorText]}>{error}</Text>
						)}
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

const styles = StyleSheet.create({
	backdrop: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.7)',
		justifyContent: 'center',
		alignItems: 'center',
		padding: 24,
	},
	sheet: {
		width: '100%',
		maxWidth: 420,
		backgroundColor: '#111827',
		borderRadius: 20,
		padding: 24,
		gap: 16,
		borderWidth: 1,
		borderColor: 'rgba(255,255,255,0.08)',
	},
	header: { gap: 8 },
	title: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
	subtitle: { color: '#9CA3AF', fontSize: 14 },
	statusBox: {
		backgroundColor: '#1F2937',
		borderRadius: 12,
		padding: 16,
		gap: 8,
	},
	statusText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
	errorText: { color: '#F87171' },
	hint: { color: '#6B7280', fontSize: 12, lineHeight: 16 },
	cancelButton: {
		alignSelf: 'center',
		paddingHorizontal: 20,
		paddingVertical: 12,
	},
	cancelText: { color: '#9CA3AF', fontSize: 16 },
});
