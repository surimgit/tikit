package com.smartconnect.cardexchange;

import android.content.Context;
import android.content.SharedPreferences;
import android.nfc.cardemulation.HostApduService;
import android.os.Bundle;
import android.util.Log;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;



public class HceService extends HostApduService {
    @Override
    public void onCreate() {
        super.onCreate();
        Log.e(TAG, "onCreate");
    }

    private static final String TAG = "HceService";

    // ===== SharedPreferences keys (PASS/CARD 분리) =====
    private static final String PREFS_NAME = "hce_prefs";
    private static final String KEY_PASS_TEXT = "pass_text";
    private static final String KEY_CARD_TEXT = "card_text";
    private static final String KEY_LANG = "lang"; // optional

    // ===== AIDs (2개로 분리) =====
    private static final String AID_PASS = "F001020304050601";
    private static final String AID_CARD = "F001020304050602";

    // ===== SW =====
    private static final byte[] SW_OK = hex("9000");
    private static final byte[] SW_FILE_NOT_FOUND = hex("6A82");
    private static final byte[] SW_WRONG_LENGTH = hex("6700");
    private static final byte[] SW_UNKNOWN = hex("6F00");

    // ===== APDU patterns =====
    // SELECT by AID: 00 A4 04 00 Lc [AID] (Le optional)
    // GET DATA:      00 CA 00 00 Le(00)  or 00 CA 00 00
    private enum Mode { NONE, PASS, CARD }
    private static volatile Mode selectedMode = Mode.NONE;

    @Override
    public byte[] processCommandApdu(byte[] apdu, Bundle extras) {
        if (apdu == null || apdu.length < 4) return SW_UNKNOWN;

        Log.e(TAG, "APDU IN=" + toHex(apdu));

        // 1) SELECT AID
        if (isSelectAid(apdu)) {
            String aid = extractAid(apdu);
            Log.d(TAG, "SELECT AID=" + aid);

            if (AID_PASS.equalsIgnoreCase(aid)) {
                selectedMode = Mode.PASS;
                return SW_OK;
            }
            if (AID_CARD.equalsIgnoreCase(aid)) {
                selectedMode = Mode.CARD;
                return SW_OK;
            }

            selectedMode = Mode.NONE;
            return SW_FILE_NOT_FOUND;
        }

        // 2) GET DATA -> NDEF Text Record 반환
        if (isGetData(apdu)) {
            if (selectedMode == Mode.NONE) {
                Log.d(TAG, "GET DATA rejected: no app selected");
                return SW_UNKNOWN;
            }

            SharedPreferences prefs = getPrefs();
            String lang = prefs.getString(KEY_LANG, "ko");
            String text;
            if (selectedMode == Mode.PASS) {
                text = prefs.getString(KEY_PASS_TEXT, "");
            } else {
                text = prefs.getString(KEY_CARD_TEXT, "");
            }

            byte[] ndef = buildNdefTextRecord(text == null ? "" : text, lang);
            Log.d(TAG, "GET DATA mode=" + selectedMode + " ndefBytes=" + ndef.length);

            return concat(ndef, SW_OK);
        }

        return SW_UNKNOWN;
    }

    @Override
    public void onDeactivated(int reason) {
        Log.d(TAG, "Deactivated reason=" + reason);
        selectedMode = Mode.NONE;
    }

    // ====== SharedPrefs setters (HceModule에서 호출할 것) ======
    public static void setPassText(Context ctx, String text) {
        Log.e(TAG, "setPassText=" + text);
        
        ctx.getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
        .edit()
        .putString(KEY_PASS_TEXT, text == null ? "" : text)
        .apply();
    }
    
    public static void setCardText(Context ctx, String text) {
        Log.e(TAG, "setCardText=" + text);
        ctx.getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                .edit()
                .putString(KEY_CARD_TEXT, text == null ? "" : text)
                .apply();
    }

    public static void setLang(Context ctx, String lang) {
        String safe = (lang == null || lang.trim().isEmpty()) ? "ko" : lang.trim();
        ctx.getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                .edit()
                .putString(KEY_LANG, safe)
                .apply();
    }

    public static void clearAll(Context ctx) {
        ctx.getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                .edit()
                .clear()
                .apply();
    }

    private SharedPreferences getPrefs() {
        return getApplicationContext().getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
    }

    // ===== APDU parsing =====
    private boolean isSelectAid(byte[] apdu) {
        return apdu.length >= 6
                && (apdu[0] & 0xFF) == 0x00
                && (apdu[1] & 0xFF) == 0xA4
                && (apdu[2] & 0xFF) == 0x04
                && (apdu[3] & 0xFF) == 0x00;
    }

    private String extractAid(byte[] apdu) {
        int lc = apdu[4] & 0xFF;
        if (apdu.length < 5 + lc) return "";
        byte[] aidBytes = Arrays.copyOfRange(apdu, 5, 5 + lc);
        return toHexNoSpace(aidBytes);
    }

    private boolean isGetData(byte[] apdu) {
        // 00 CA 00 00 (Le optional)
        return (apdu[0] & 0xFF) == 0x00
                && (apdu[1] & 0xFF) == 0xCA
                && (apdu[2] & 0xFF) == 0x00
                && (apdu[3] & 0xFF) == 0x00;
    }

    // ===== NDEF Text Record builder (ESP32 parseNdefText와 호환) =====
    private static byte[] buildNdefTextRecord(String text, String languageCode) {
        byte[] langBytes = (languageCode == null ? "ko" : languageCode).getBytes(StandardCharsets.US_ASCII);
        byte[] textBytes = (text == null ? "" : text).getBytes(StandardCharsets.UTF_8);

        int payloadLen = 1 + langBytes.length + textBytes.length;
        if (payloadLen > 0xFF) {
            // short record 유지 위해 text를 잘라서 255 이내로
            int maxText = 0xFF - 1 - langBytes.length;
            if (maxText < 0) maxText = 0;
            if (textBytes.length > maxText) {
                textBytes = Arrays.copyOf(textBytes, maxText);
                payloadLen = 1 + langBytes.length + textBytes.length;
            }
        }

        byte[] record = new byte[4 + payloadLen]; // D1 01 PL 54 + payload
        int i = 0;
        record[i++] = (byte) 0xD1; // MB=1 ME=1 SR=1 TNF=0x01
        record[i++] = 0x01;        // type length
        record[i++] = (byte) (payloadLen & 0xFF);
        record[i++] = 0x54;        // 'T'

        byte status = (byte) (langBytes.length & 0x3F); // UTF-8 + lang len
        record[i++] = status;

        System.arraycopy(langBytes, 0, record, i, langBytes.length);
        i += langBytes.length;
        System.arraycopy(textBytes, 0, record, i, textBytes.length);

        return record;
    }

    // ===== utils =====
    private static byte[] concat(byte[] a, byte[] b) {
        byte[] out = new byte[a.length + b.length];
        System.arraycopy(a, 0, out, 0, a.length);
        System.arraycopy(b, 0, out, a.length, b.length);
        return out;
    }

    private static byte[] hex(String s) {
        int len = s.length();
        byte[] out = new byte[len / 2];
        for (int i = 0; i < out.length; i++) {
            int idx = i * 2;
            out[i] = (byte) Integer.parseInt(s.substring(idx, idx + 2), 16);
        }
        return out;
    }

    private static String toHex(byte[] b) {
        StringBuilder sb = new StringBuilder();
        for (byte v : b) sb.append(String.format("%02X ", v));
        return sb.toString().trim();
    }

    private static String toHexNoSpace(byte[] b) {
        StringBuilder sb = new StringBuilder();
        for (byte v : b) sb.append(String.format("%02X", v));
        return sb.toString();
    }
}
