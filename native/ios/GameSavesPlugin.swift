// Lettersphere's GameSaves plugin for iOS: saves through Game Center, which
// keeps them in the player's iCloud (iCloud Drive). It has three of the Android
// plugin's methods (GameSavesPlugin.java), called by js/game-saves.js. (Not
// signIn() and diagnose(): Game Center signs players in by itself.)
//
//   status()  -> { available, signedIn, service: "game-center" }
//   read({ name })  -> { saves: [{ data, modified }] }  (2+ copies = a conflict)
//   write({ name, data, description, progressValue })  -> {}
//
// GameKit has nowhere to put description and progressValue, so they're not
// used here; the game picks between conflicting copies itself, by the
// progress written inside each save.
//
// Where this file goes and what to set up in Xcode: docs/game-saves.md.
// Registered by LettersphereViewController.swift.

import Capacitor
import Foundation
import GameKit
import UIKit

@objc(GameSavesPlugin)
public class GameSavesPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GameSavesPlugin"
    public let jsName = "GameSaves" // the name js/game-saves.js asks for
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise),
    ]

    /// How long status() waits for Game Center's sign-in before saying "not signed in".
    private let signInWait: TimeInterval = 10

    // Game Center's sign-in, which starts when the app does. status() calls
    // that come before it has finished wait in `waiting` (main thread only).
    private var signInDone = false
    private var waiting: [() -> Void] = []

    /// Capacitor calls this once, when the plugin is made: Game Center's
    /// sign-in is started here (see below).
    override public func load() {
        DispatchQueue.main.async {
            // Game Center signs the player in by itself. If it needs them (not
            // signed in on this device yet), it hands over its own screen to
            // show, and calls this again once they're done or have cancelled.
            GKLocalPlayer.local.authenticateHandler = { [weak self] viewController, _ in
                guard let self = self else { return }
                if let viewController = viewController {
                    self.bridge?.viewController?.present(viewController, animated: true)
                    return
                }
                self.signInDone = true
                let calls = self.waiting
                self.waiting = []
                calls.forEach { $0() }
            }
        }
    }

    /// Run `work` on the main thread once Game Center's sign-in has finished.
    private func afterSignIn(_ work: @escaping () -> Void) {
        DispatchQueue.main.async {
            if self.signInDone { work() } else { self.waiting.append(work) }
        }
    }

    /// Can saved games be used on this device ({ available }: an iCloud account
    /// with iCloud Drive on), and is the player signed in to Game Center ({
    /// signedIn })? Waits for the sign-in that began at start to finish, but no
    /// longer than signInWait. Always resolves.
    @objc func status(_ call: CAPPluginCall) {
        // Answered once: when sign-in finishes, or after signInWait if it hasn't.
        var answered = false
        let answer = {
            if answered { return }
            answered = true
            // Saved games live in iCloud Drive: no iCloud account (or iCloud
            // Drive turned off) means there's nowhere to keep them.
            let iCloud = FileManager.default.ubiquityIdentityToken != nil
            call.resolve([
                "available": iCloud,
                "signedIn": iCloud && GKLocalPlayer.local.isAuthenticated,
                "service": "game-center",
            ])
        }
        afterSignIn(answer)
        DispatchQueue.main.asyncAfter(deadline: .now() + signInWait, execute: answer)
    }

    /// Every copy of the save called `name`, as { saves: [{ data, modified }]
    /// }: none yet is an empty list, and two or more is a clash, which the game
    /// settles itself. Rejects when not signed in, or when Game Center can't
    /// list the saves.
    @objc func read(_ call: CAPPluginCall) {
        guard let name = call.getString("name") else {
            call.reject("No save name")
            return
        }
        guard GKLocalPlayer.local.isAuthenticated else {
            call.reject("Not signed in to Game Center")
            return
        }
        savedGames(named: name) { games, error in
            if let error = error {
                call.reject(error.localizedDescription)
                return
            }
            // Load every copy. Usually there's one; two or more means two
            // devices saved while apart, and the game picks between them.
            let group = DispatchGroup()
            let lock = NSLock()
            var saves: [[String: Any]] = []
            for game in games {
                group.enter()
                game.loadData { data, _ in
                    if let data = data, let text = String(data: data, encoding: .utf8) {
                        var save: [String: Any] = ["data": text]
                        if let date = game.modificationDate {
                            save["modified"] = date.timeIntervalSince1970 * 1000 // ms, like JS dates
                        }
                        lock.lock()
                        saves.append(save)
                        lock.unlock()
                    }
                    group.leave()
                }
            }
            group.notify(queue: .main) {
                call.resolve(["saves": saves])
            }
        }
    }

    /// Save `data` (text) under `name`. If there were several copies (a clash),
    /// this one replaces them all: it's the one the game chose. Rejects when
    /// not signed in, or when Game Center can't save.
    @objc func write(_ call: CAPPluginCall) {
        guard let name = call.getString("name"),
              let text = call.getString("data"),
              let data = text.data(using: .utf8)
        else {
            call.reject("Nothing to save")
            return
        }
        guard GKLocalPlayer.local.isAuthenticated else {
            call.reject("Not signed in to Game Center")
            return
        }
        savedGames(named: name) { games, error in
            if let error = error {
                call.reject(error.localizedDescription)
                return
            }
            let finished: (Error?) -> Void = { error in
                if let error = error {
                    call.reject(error.localizedDescription)
                } else {
                    call.resolve()
                }
            }
            if games.count > 1 {
                // A conflict: this save (the one the game chose) replaces every copy.
                GKLocalPlayer.local.resolveConflictingSavedGames(games, with: data) { _, error in
                    finished(error)
                }
            } else {
                GKLocalPlayer.local.saveGameData(data, withName: name) { _, error in
                    finished(error)
                }
            }
        }
    }

    /// This player's saved games called `name`. fetchSavedGames can come back
    /// empty the first time after a fresh install, even when there are saves,
    /// so an empty answer is checked once more after a short wait.
    private func savedGames(
        named name: String,
        retry: Bool = true,
        done: @escaping ([GKSavedGame], Error?) -> Void
    ) {
        GKLocalPlayer.local.fetchSavedGames { games, error in
            let mine = (games ?? []).filter { $0.name == name }
            if mine.isEmpty && error == nil && retry {
                DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
                    self.savedGames(named: name, retry: false, done: done)
                }
                return
            }
            done(mine, error)
        }
    }
}
