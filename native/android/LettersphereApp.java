package us.dannyhand.lettersphere;

// Lettersphere - the app's Application class. Its one job: start the Google
// Play Games SDK when the app starts (Google asks for it here, before any
// screen), which also signs the player in. Only when the app was built with a
// Play Games project ID (CONFIG.PLAY_GAMES_PROJECT_ID): the release workflow
// writes it to the string resource game_services_project_id, empty if none.

import android.app.Application;
import android.content.Context;
import com.google.android.gms.games.PlayGamesSdk;

public class LettersphereApp extends Application {

    /** Was the app built with a Play Games project ID? */
    public static boolean playGamesOn(Context context) {
        try {
            String id = context.getString(R.string.game_services_project_id);
            return id != null && !id.trim().isEmpty();
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Android calls this once, when the app's process starts and before any
     * screen exists: the Play Games SDK is started here, but only in an app
     * built with a project ID.
     */
    @Override
    public void onCreate() {
        super.onCreate();
        if (playGamesOn(this)) PlayGamesSdk.initialize(this);
    }
}
