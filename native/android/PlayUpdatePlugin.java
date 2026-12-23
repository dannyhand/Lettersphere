package us.dannyhand.lettersphere;

// Lettersphere - "Check for updates" in the Google Play build.
//
// The Android half of js/updates.js for an app installed from Google Play:
// it asks Play itself whether a newer version is there for this device, so
// the game only says so once Play really has it (a new release on GitHub can
// be days ahead of Play while it's reviewed), and Play's own update screen
// installs it without leaving the game.
//
//   check() -> { available, canInstall }
//   start() -> { started }     opens Play's update screen ("immediate" update)
//
// The release workflow copies this file into the app, next to MainActivity
// (which registers it), and adds Play's in-app updates library. The game
// only calls it in the Play build (CONFIG.PLAY_STORE_BUILD): an app that
// wasn't installed by Play gets an error from check(), and nothing else.

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

@CapacitorPlugin(name = "PlayUpdate")
public class PlayUpdatePlugin extends Plugin {

    // (only tells this request apart from the activity's others)
    private static final int REQUEST = 4711;

    /** Is there something to install: a new version, or one that was started and not finished? */
    private static boolean waiting(AppUpdateInfo info) {
        int a = info.updateAvailability();
        return a == UpdateAvailability.UPDATE_AVAILABLE || a == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS;
    }

    /**
     * Ask Google Play whether a newer version is there for this device: {
     * available }, and { canInstall } when Play can install it over the game
     * with its own update screen. Rejects, with Play's message, when Play
     * can't be asked (an app that Play didn't install, or no connection).
     */
    @PluginMethod
    public void check(PluginCall call) {
        try {
            AppUpdateManager manager = AppUpdateManagerFactory.create(getContext());
            manager
                .getAppUpdateInfo()
                .addOnSuccessListener(info -> {
                    JSObject out = new JSObject();
                    out.put("available", waiting(info));
                    out.put("canInstall", waiting(info) && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE));
                    call.resolve(out);
                })
                .addOnFailureListener(e -> call.reject(e.getMessage() == null ? "Google Play didn't answer" : e.getMessage()));
        } catch (Exception e) {
            call.reject(e.getMessage() == null ? "Google Play didn't answer" : e.getMessage());
        }
    }

    /**
     * Open Play's own full-screen update (it downloads, installs and restarts
     * the game). Resolves { started: true } if that screen opened; { started:
     * false } in every other case (nothing to install, not allowed, any
     * error), and then the game opens the store page instead. Never rejects.
     */
    @PluginMethod
    public void start(PluginCall call) {
        JSObject out = new JSObject();
        out.put("started", false);
        if (getActivity() == null) {
            call.resolve(out);
            return;
        }
        try {
            AppUpdateManager manager = AppUpdateManagerFactory.create(getContext());
            manager
                .getAppUpdateInfo()
                .addOnSuccessListener(info -> {
                    try {
                        if (waiting(info) && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                            out.put(
                                "started",
                                manager.startUpdateFlowForResult(
                                    info,
                                    getActivity(),
                                    AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build(),
                                    REQUEST
                                )
                            );
                        }
                    } catch (Exception e) {
                        // (the game opens the store page instead)
                    }
                    call.resolve(out);
                })
                .addOnFailureListener(e -> call.resolve(out));
        } catch (Exception e) {
            call.resolve(out);
        }
    }
}
