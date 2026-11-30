import UIKit

// SwiftUI owns the window. Don't implement scene(_:openURLContexts:) here: it would take URL
// delivery away from App.swift's .onOpenURL. With scenes, UIKit sends lifecycle events here
// instead of to the AppDelegate's applicationDid* methods.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    func sceneDidBecomeActive(_ scene: UIScene) {
        AbsLogger.info(message: "Audiobookself is now active")
    }

    func sceneWillEnterForeground(_ scene: UIScene) {
        AbsLogger.info(message: "Audiobookself is now in the foreground")
    }

    func sceneDidEnterBackground(_ scene: UIScene) {
        AbsLogger.info(message: "Audiobookself is now in the background")
    }
}
