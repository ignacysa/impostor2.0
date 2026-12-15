package io.github.ignacysa.impostor;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // The WebView draws under the system bars (the web side pads with
        // env(safe-area-inset-*)). The app is always dark, so force light bar icons on
        // transparent bars regardless of the system light/dark setting.
        EdgeToEdge.enable(
            this,
            SystemBarStyle.dark(Color.TRANSPARENT),
            SystemBarStyle.dark(Color.TRANSPARENT)
        );
        hideFromRecentsThumbnail();
    }

    /**
     * Card privacy: Android snapshots the activity for the recent-apps thumbnail when it
     * pauses, usually before the WebView has redrawn a just-covered card, so an open card
     * could stay visible there for the next player.
     * <p>
     * API 33+: disable only the recents snapshot; screenshots keep working.
     * API &lt; 33: there is no such switch, so FLAG_SECURE is the only way to blank the
     * thumbnail. It also blocks screenshots and screen recording on those old phones,
     * which is an acceptable trade-off for a pass-the-phone game with secret cards.
     */
    private void hideFromRecentsThumbnail() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            setRecentsScreenshotEnabled(false);
        } else {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        }
    }
}
