package com.pointsorperish.game;

import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

public class MainActivity extends BridgeActivity {
    /** 1.39: lets the title screen's Quit button close the app (index.html calls Capacitor.Plugins.PopQuit.quit()). */
    @CapacitorPlugin(name = "PopQuit")
    public static class QuitPlugin extends Plugin {
        @PluginMethod
        public void quit(PluginCall call) {
            call.resolve();
            getActivity().runOnUiThread(() -> getActivity().finishAndRemoveTask());
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(QuitPlugin.class); // has to come before super.onCreate, which builds the bridge
        super.onCreate(savedInstanceState);
        hideBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    private void hideBars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.hide(WindowInsetsCompat.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }
}
