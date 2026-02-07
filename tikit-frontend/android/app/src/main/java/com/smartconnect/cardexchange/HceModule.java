package com.smartconnect.cardexchange;

import android.content.Context;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class HceModule extends ReactContextBaseJavaModule {
    public HceModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @NonNull
    @Override
    public String getName() {
        return "HceModule";
    }

    private Context ctx() {
        return getReactApplicationContext();
    }

    @ReactMethod
    public void setPassToken(String token) {
        HceService.setPassText(ctx(), token);
    }

    @ReactMethod
    public void setCardToken(String token) {
        HceService.setCardText(ctx(), token);
    }

    @ReactMethod
    public void setLang(String lang) {
        HceService.setLang(ctx(), lang);
    }
    
    @ReactMethod
    public void setTokenData(String token) {
        HceService.setTokenData(token);
    }

    @ReactMethod
    public void clearAll() {
        HceService.clearAll(ctx());
    }
}
