// The app's main screen: Capacitor's own view controller, plus Lettersphere's
// plugins that live in the app itself (not installed from npm).
//
// In Xcode, Main.storyboard's Bridge View Controller uses this class (Identity
// inspector: Class LettersphereViewController, Module App). See
// docs/game-saves.md.

import Capacitor
import UIKit

class LettersphereViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(GameSavesPlugin()) // js/game-saves.js
    }
}
