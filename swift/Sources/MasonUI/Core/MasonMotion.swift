import SwiftUI
#if os(macOS)
import AppKit
#elseif os(iOS)
import UIKit
#endif

/// Calibrated Mason UI spring physics & motion curves matching the Web specification.
public enum MasonMotion {
  /// Heavy volcanic basalt detent spring (stiffness ~420, damping ~34).
  public static let stone = Animation.spring(response: 0.30, dampingFraction: 0.84)
  /// Crisp ceramic keycap press/release detent.
  public static let ceramic = Animation.spring(response: 0.24, dampingFraction: 0.82)
  /// Fast mechanical switch / segmented pill glide.
  public static let pill = Animation.spring(response: 0.28, dampingFraction: 0.84)
  /// Tactile extruded <-> carved depth morph animation.
  public static let depthMorph = Animation.timingCurve(0.22, 1.0, 0.36, 1.0, duration: 0.24)
  /// Press-in instant depression curve.
  public static let pressIn = Animation.timingCurve(0.22, 1.0, 0.36, 1.0, duration: 0.09)
  /// Modal / sheet / popover smooth arrival.
  public static let sheet = Animation.spring(response: 0.34, dampingFraction: 0.86)
  /// Reduced-motion pure opacity fade.
  public static let reducedFade = Animation.easeOut(duration: 0.14)

  public static func resolved(_ animation: Animation, reducedMotion: Bool) -> Animation {
    reducedMotion ? reducedFade : animation
  }
}

/// Cross-platform subtle tactile feedback for physical stone commits (macOS Trackpad / iOS Taptic Engine).
@MainActor
public enum MasonHaptics {
  public enum Style: Sendable {
    case tap
    case commit
    case detent
  }

  public static func trigger(_ style: Style) {
    #if os(iOS)
    let impactStyle: UIImpactFeedbackGenerator.FeedbackStyle = switch style {
    case .tap: .light
    case .commit: .medium
    case .detent: .rigid
    }
    let generator = UIImpactFeedbackGenerator(style: impactStyle)
    generator.impactOccurred()
    #elseif os(macOS)
    let pattern: NSHapticFeedbackManager.FeedbackPattern = switch style {
    case .tap: .generic
    case .commit: .levelChange
    case .detent: .alignment
    }
    NSHapticFeedbackManager.defaultPerformer.perform(pattern, performanceTime: .now)
    #endif
  }
}
