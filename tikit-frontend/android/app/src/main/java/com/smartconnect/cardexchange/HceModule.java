package com.smartconnect.cardexchange;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class HceModule extends ReactContextBaseJavaModule {
    
    HceModule(ReactApplicationContext context) {
        super(context);
    }
    
    @Override
    public String getName() {
        return "HceModule";
    }
    
    @ReactMethod
    public void setTokenData(String token) {
        HceService.setTokenData(token);
    }
}
