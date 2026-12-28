package us.dannyhand.lettersphere;

// Lettersphere - saves through Google Play Games (Saved Games).
//
// The Android half of js/game-saves.js: the same methods as the iOS plugin
// (native/ios/GameSavesPlugin.swift), described in docs/game-saves.md.
//
//   status()  -> { available, signedIn, service: "play-games" }
//   signIn()  -> { signedIn, error } shows Play Games' own sign-in, if needed
//   diagnose() -> { package, signedWith: [SHA-1...], error }   for finding out
//                 why sign-in fails (shown in the game's debug mode)
//   read({ name })  -> { saves: [{ data, modified }] }   (none yet: [])
//   write({ name, data, description, progressValue }) -> {}
//
// The release workflow copies this file into the app, next to MainActivity
// (which registers it), and adds the Play Games library and the project ID
// (CONFIG.PLAY_GAMES_PROJECT_ID in js/config.js). Without a project ID the
// plugin is there but says "not available", and the game leaves it alone.
//
// Two copies of the save can clash (two phones saved while apart). Play Games
// reports that when the save is opened; the copy with more progress is kept
// (the progressValue written with each save), which is the rule the game uses.

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.SnapshotsClient;
import com.google.android.gms.games.snapshot.Snapshot;
import com.google.android.gms.games.snapshot.SnapshotMetadataChange;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.tasks.Task;
import com.google.android.gms.tasks.Tasks;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@CapacitorPlugin(name = "GameSaves")
public class GameSavesPlugin extends Plugin {

    private static final int MAX_BYTES = 1024 * 1024; // the game's saves are about 20 KB
    private static final int MAX_CONFLICT_ROUNDS = 5;

    /** Was the app built with a Play Games project ID? (LettersphereApp starts the SDK only then.) */
    private boolean configured() {
        return LettersphereApp.playGamesOn(getContext());
    }

    /**
     * Can saves through Play Games be used in this app ({ available }: it was
     * built with a project ID), and is the player signed in to Play Games
     * right now ({ signedIn })? Always resolves, never rejects.
     */
    @PluginMethod
    public void status(PluginCall call) {
        JSObject out = new JSObject();
        out.put("service", "play-games");
        if (!configured() || getActivity() == null) {
            out.put("available", false);
            out.put("signedIn", false);
            call.resolve(out);
            return;
        }
        out.put("available", true);
        PlayGames.getGamesSignInClient(getActivity())
            .isAuthenticated()
            .addOnCompleteListener(task -> {
                out.put("signedIn", task.isSuccessful() && task.getResult() != null && task.getResult().isAuthenticated());
                call.resolve(out);
            });
    }

    /**
     * Show Play Games' own sign-in. (It signs players in by itself when the app starts; this is for
     * someone who said no then.) Resolves { signedIn }, and when that's false, { error } with Play
     * Games' reason. Never rejects.
     */
    @PluginMethod
    public void signIn(PluginCall call) {
        JSObject out = new JSObject();
        if (!configured() || getActivity() == null) {
            out.put("signedIn", false);
            call.resolve(out);
            return;
        }
        PlayGames.getGamesSignInClient(getActivity())
            .signIn()
            .addOnCompleteListener(task -> {
                boolean ok = task.isSuccessful() && task.getResult() != null && task.getResult().isAuthenticated();
                out.put("signedIn", ok);
                if (ok) {
                    call.resolve(out);
                    return;
                }
                // Sign-in only says yes or no. Asking for the player then
                // fails with Play Games' reason, which is worth passing on.
                whyNot(task.getException(), why -> {
                    out.put("error", why);
                    call.resolve(out);
                });
            });
    }

    /** For finding out why sign-in fails: the app's package, the keys it's signed with, and Play Games' error. */
    @PluginMethod
    public void diagnose(PluginCall call) {
        JSObject out = new JSObject();
        out.put("package", getContext().getPackageName());
        out.put("signedWith", signedWith());
        if (!configured() || getActivity() == null) {
            out.put("error", "no Play Games project ID in this build");
            call.resolve(out);
            return;
        }
        whyNot(null, why -> {
            out.put("error", why);
            call.resolve(out);
        });
    }

    /**
     * Something to call with the reason once it's known (whyNot asks Play
     * Games, which answers later).
     */
    private interface Why {
        void say(String why);
    }

    /** Play Games' reason for not being signed in ("" if it is), as "code 10: DEVELOPER_ERROR ...". */
    private void whyNot(Exception first, Why done) {
        String before = first == null ? "" : describe(first);
        try {
            PlayGames.getPlayersClient(getActivity())
                .getCurrentPlayerId()
                .addOnCompleteListener(task -> {
                    if (task.isSuccessful()) done.say(before);
                    else done.say((before.isEmpty() ? "" : before + "; ") + describe(task.getException()));
                });
        } catch (Exception e) {
            done.say((before.isEmpty() ? "" : before + "; ") + describe(e));
        }
    }

    /**
     * An error in words, for the game's debug line: Play Games' own status
     * code and its name ("code 10: DEVELOPER_ERROR ..."), or any other error's
     * kind and message.
     */
    private static String describe(Exception e) {
        if (e == null) return "unknown";
        if (e instanceof ApiException) {
            int code = ((ApiException) e).getStatusCode();
            String message = e.getMessage() == null ? "" : " " + e.getMessage();
            return "code " + code + ": " + CommonStatusCodes.getStatusCodeString(code) + message;
        }
        return e.getClass().getSimpleName() + (e.getMessage() == null ? "" : ": " + e.getMessage());
    }

    /** The SHA-1 of each certificate the installed app is signed with (what the Play Games credential must match). */
    @SuppressWarnings("deprecation")
    private JSArray signedWith() {
        JSArray out = new JSArray();
        try {
            PackageManager pm = getContext().getPackageManager();
            String name = getContext().getPackageName();
            Signature[] signatures;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                PackageInfo info = pm.getPackageInfo(name, PackageManager.GET_SIGNING_CERTIFICATES);
                signatures = info.signingInfo == null
                    ? new Signature[0]
                    : info.signingInfo.hasMultipleSigners()
                        ? info.signingInfo.getApkContentsSigners()
                        : info.signingInfo.getSigningCertificateHistory();
            } else {
                signatures = pm.getPackageInfo(name, PackageManager.GET_SIGNATURES).signatures;
            }
            if (signatures == null) return out;
            MessageDigest sha1 = MessageDigest.getInstance("SHA-1");
            for (Signature signature : signatures) {
                StringBuilder hex = new StringBuilder();
                for (byte b : sha1.digest(signature.toByteArray())) {
                    if (hex.length() > 0) hex.append(':');
                    hex.append(String.format("%02X", b));
                }
                out.put(hex.toString());
            }
        } catch (Exception e) {
            out.put("couldn't read: " + e.getMessage());
        }
        return out;
    }

    /**
     * Open the save called `name` and give back what it holds: { saves: [{
     * data, modified }] }, or an empty list when nothing has been saved yet.
     * The save is closed again unchanged. Rejects if it can't be opened or
     * read.
     */
    @PluginMethod
    public void read(PluginCall call) {
        String name = call.getString("name");
        if (name == null || name.isEmpty() || !configured() || getActivity() == null) {
            call.reject("Saved games aren't available");
            return;
        }
        SnapshotsClient client = PlayGames.getSnapshotsClient(getActivity());
        open(client, name)
            .addOnSuccessListener(snapshot -> {
                JSArray saves = new JSArray();
                try {
                    byte[] bytes = snapshot.getSnapshotContents().readFully();
                    // (a save that was only just made by opening it is empty: no save yet)
                    if (bytes != null && bytes.length > 0) {
                        JSObject save = new JSObject();
                        save.put("data", new String(bytes, StandardCharsets.UTF_8));
                        save.put("modified", snapshot.getMetadata().getLastModifiedTimestamp());
                        saves.put(save);
                    }
                } catch (Exception e) {
                    client.discardAndClose(snapshot);
                    call.reject("Couldn't read the save", e);
                    return;
                }
                client.discardAndClose(snapshot);
                JSObject out = new JSObject();
                out.put("saves", saves);
                call.resolve(out);
            })
            .addOnFailureListener(e -> call.reject("Couldn't open the save", e));
    }

    /**
     * Write `data` (text) to the save called `name`, with a line of
     * `description` and a `progressValue`: how far this copy of the game has
     * got, which is what settles a clash between two copies (see settle).
     * Rejects anything over MAX_BYTES, and when the save can't be opened or
     * written.
     */
    @PluginMethod
    public void write(PluginCall call) {
        String name = call.getString("name");
        String data = call.getString("data");
        if (name == null || name.isEmpty() || data == null || !configured() || getActivity() == null) {
            call.reject("Saved games aren't available");
            return;
        }
        byte[] bytes = data.getBytes(StandardCharsets.UTF_8);
        if (bytes.length > MAX_BYTES) {
            call.reject("The save is too big");
            return;
        }
        String description = call.getString("description", "");
        Double progress = call.getDouble("progressValue", 0.0);
        long progressValue = progress == null ? 0 : Math.max(0, Math.round(progress));
        SnapshotsClient client = PlayGames.getSnapshotsClient(getActivity());
        open(client, name)
            .onSuccessTask(snapshot -> {
                snapshot.getSnapshotContents().writeBytes(bytes);
                SnapshotMetadataChange change = new SnapshotMetadataChange.Builder()
                    .setDescription(description == null ? "" : description)
                    .setProgressValue(progressValue)
                    .build();
                return client.commitAndClose(snapshot, change);
            })
            .addOnSuccessListener(meta -> call.resolve(new JSObject()))
            .addOnFailureListener(e -> call.reject("Couldn't save", e));
    }

    /** Open the save (made if there isn't one), settling any clash on the way: the copy with more progress stays. */
    private Task<Snapshot> open(SnapshotsClient client, String name) {
        return client
            .open(name, true, SnapshotsClient.RESOLUTION_POLICY_MANUAL)
            .continueWithTask(task -> settle(client, task, 0));
    }

    /**
     * What open() does with Play Games' answer. No clash: that's the save. A
     * clash (two copies): the one with the higher progress value is kept (the
     * server's, if they're level), Play Games is told, and its next answer is
     * looked at the same way, since there can be more than one clash. After
     * MAX_CONFLICT_ROUNDS it gives up with an error.
     */
    private Task<Snapshot> settle(SnapshotsClient client, Task<SnapshotsClient.DataOrConflict<Snapshot>> task, int round) {
        if (!task.isSuccessful()) {
            Exception e = task.getException();
            return Tasks.forException(e != null ? e : new Exception("Couldn't open the save"));
        }
        SnapshotsClient.DataOrConflict<Snapshot> result = task.getResult();
        if (result == null) return Tasks.forException(new Exception("Couldn't open the save"));
        if (!result.isConflict()) {
            Snapshot snapshot = result.getData();
            return snapshot != null ? Tasks.forResult(snapshot) : Tasks.forException(new Exception("Couldn't open the save"));
        }
        SnapshotsClient.SnapshotConflict conflict = result.getConflict();
        if (conflict == null || round >= MAX_CONFLICT_ROUNDS) {
            return Tasks.forException(new Exception("The saves couldn't be put together"));
        }
        Snapshot server = conflict.getSnapshot();
        Snapshot local = conflict.getConflictingSnapshot();
        Snapshot keep = local.getMetadata().getProgressValue() > server.getMetadata().getProgressValue() ? local : server;
        return client
            .resolveConflict(conflict.getConflictId(), keep)
            .continueWithTask(next -> settle(client, next, round + 1));
    }
}
