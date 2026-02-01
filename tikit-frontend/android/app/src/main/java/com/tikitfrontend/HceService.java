package com.smartconnect.cardexchange;

import android.nfc.cardemulation.HostApduService;
import android.os.Bundle;
import android.util.Log;

/**
 * Android Host Card Emulation (HCE) Service
 * This service emulates an NFC card and responds to APDU commands from Reader devices
 */
public class HceService extends HostApduService {
    private static final String TAG = "HceService";
    
    // Custom AID (Application ID) - must match Reader's SELECT command
    private static final String AID = "F0010203040506";
    
    // Status bytes
    private static final byte[] SELECT_OK_SW = new byte[] {(byte) 0x90, 0x00};
    private static final byte[] UNKNOWN_CMD_SW = new byte[] {(byte) 0x6F, 0x00};
    private static final byte[] SELECT_APDU_HEADER = new byte[] {(byte) 0x00, (byte) 0xA4, 0x04, 0x00};
    private static final byte[] GET_DATA_APDU_HEADER = new byte[] {(byte) 0x00, (byte) 0xCA, 0x00, 0x00};
    
    // Token data to send to Reader (set by React Native)
    private static String tokenData = "";
    
    public static void setTokenData(String token) {
        tokenData = token;
        Log.d(TAG, "Token data set: " + token);
    }
    
    @Override
    public byte[] processCommandApdu(byte[] commandApdu, Bundle extras) {
        Log.d(TAG, "Received APDU: " + bytesToHex(commandApdu));
        
        if (isSelectCommand(commandApdu)) {
            Log.d(TAG, "SELECT command received");
            return SELECT_OK_SW;
        }
        
        if (isGetDataCommand(commandApdu)) {
            Log.d(TAG, "GET DATA command received");
            
            // Return tokenData as response
            byte[] tokenBytes = tokenData.getBytes();
            byte[] response = new byte[tokenBytes.length + 2];
            System.arraycopy(tokenBytes, 0, response, 0, tokenBytes.length);
            response[tokenBytes.length] = (byte) 0x90;
            response[tokenBytes.length + 1] = 0x00;
            
            Log.d(TAG, "Sending token: " + tokenData);
            return response;
        }
        
        Log.d(TAG, "Unknown command");
        return UNKNOWN_CMD_SW;
    }
    
    @Override
    public void onDeactivated(int reason) {
        Log.d(TAG, "Deactivated: " + reason);
    }
    
    private boolean isSelectCommand(byte[] apdu) {
        return apdu.length >= 4 && 
               apdu[0] == SELECT_APDU_HEADER[0] &&
               apdu[1] == SELECT_APDU_HEADER[1] &&
               apdu[2] == SELECT_APDU_HEADER[2] &&
               apdu[3] == SELECT_APDU_HEADER[3];
    }
    
    private boolean isGetDataCommand(byte[] apdu) {
        return apdu.length >= 4 && 
               apdu[0] == GET_DATA_APDU_HEADER[0] &&
               apdu[1] == GET_DATA_APDU_HEADER[1] &&
               apdu[2] == GET_DATA_APDU_HEADER[2] &&
               apdu[3] == GET_DATA_APDU_HEADER[3];
    }
    
    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02X ", b));
        }
        return sb.toString();
    }
}
