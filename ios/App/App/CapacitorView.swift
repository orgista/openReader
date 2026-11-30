import SwiftUI
import Capacitor

// Hosts the Capacitor bridge. MyViewController registers the app's own native plugins.
public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        MyViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
