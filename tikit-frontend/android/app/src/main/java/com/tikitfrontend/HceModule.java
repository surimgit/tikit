package com.smartconnect.cardexchange;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import android.util.Log;

/**
 * React Native bridge module for HCE Service
 * Allows JavaScript to set token data for HCE
 */
public class HceModule extends ReactContextBaseJavaModule {
    private static final String TAG = "HceModule";
    
    HceModule(ReactApplicationContext context) {
        super(context);
    }
    
    @Override
    public String getName() {
        return "HceModule";
    }
    
    @ReactMethod
    public void setTokenData(String token, Promise promise) {
        try {
            Log.d(TAG, "Setting token data: " + token);
            HceService.setTokenData(token);
            promise.resolve("Token set successfully");
        } catch (Exception e) {
            Log.e(TAG, "Error setting token: " + e.getMessage());
            promise.reject("ERROR", e.getMessage());
        }
    }
}
