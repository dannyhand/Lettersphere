package us.dannyhand.lettersphere;

// Lettersphere - saves through Google Play Games (Saved Games).
//
// The Android half of js/game-saves.js: the same methods as the iOS plugin
// (native/ios/GameSavesPlugin.swift), described in docs/game-saves.md.
//
//   status()  -> { available, signedIn, service: "play-games" }
//   signIn()  -> { signedIn }        shows Play Games' own sign-in, if needed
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
import com.google.android.gms.tasks.Task;
import com.google.android.gms.tasks.Tasks;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "GameSaves")
public class GameSavesPlugin extends Plugin {

    private static final int MAX_BYTES = 1024 * 1024; // the game's saves are about 20 KB
    private static final int MAX_CONFLICT_ROUNDS = 5;

    /** Was the app built with a Play Games project ID? (LettersphereApp starts the SDK only then.) */
    private boolean configured() {
        return LettersphereApp.playGamesOn(getContext());
    }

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

    /** Play Games signs players in by itself when the app starts; this is for someone who said no then. */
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
                out.put("signedIn", task.isSuccessful() && task.getResult() != null && task.getResult().isAuthenticated());
                call.resolve(out);
            });
    }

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
