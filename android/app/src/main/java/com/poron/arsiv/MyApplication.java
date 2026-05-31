package com.poron.arsiv;

import android.app.Application;
import com.onesignal.OneSignal;
import com.onesignal.debug.LogLevel;

public class MyApplication extends Application {

    private static final String ONESIGNAL_APP_ID = "33c99e11-8fa1-49bb-8f5d-18623274498b";

    @Override
    public void onCreate() {
        super.onCreate();

        // Log seviyesini ayarla
        OneSignal.getDebug().setLogLevel(LogLevel.VERBOSE);

        // OneSignal Başlatma
        OneSignal.initWithContext(this, ONESIGNAL_APP_ID);
    }
}