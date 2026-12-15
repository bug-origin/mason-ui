import SwiftUI

/// Linear sRGB color quadruple used for deterministic convex-to-concave color interpolation
/// and zero-allocation Metal shader uniform uploads.
public struct MasonRGBA: Hashable, Sendable {
  public let red: Double
  public let green: Double
  public let blue: Double
  public let alpha: Double

  public init(red: Double, green: Double, blue: Double, alpha: Double = 1.0) {
    self.red = red
    self.green = green
    self.blue = blue
    self.alpha = alpha
  }

  public init(hex: UInt32, alpha: Double = 1.0) {
    self.red = Double((hex >> 16) & 0xFF) / 255.0
    self.green = Double((hex >> 8) & 0xFF) / 255.0
    self.blue = Double(hex & 0xFF) / 255.0
    self.alpha = alpha
  }

  public var color: Color {
    Color(.sRGB, red: red, green: green, blue: blue, opacity: alpha)
  }

  public var simd3: SIMD3<Float> {
    SIMD3<Float>(Float(red), Float(green), Float(blue))
  }

  public static func lerp(_ a: MasonRGBA, _ b: MasonRGBA, t: Double) -> MasonRGBA {
    let clamped = min(max(t, 0.0), 1.0)
    return MasonRGBA(
      red: a.red + (b.red - a.red) * clamped,
      green: a.green + (b.green - a.green) * clamped,
      blue: a.blue + (b.blue - a.blue) * clamped,
      alpha: a.alpha + (b.alpha - a.alpha) * clamped
    )
  }
}

public extension Color {
  /// Creates an sRGB color from a 24-bit hex literal (e.g. `0x131418`).
  init(masonHex hex: UInt32, opacity: Double = 1.0) {
    self.init(
      .sRGB,
      red: Double((hex >> 16) & 0xFF) / 255.0,
      green: Double((hex >> 8) & 0xFF) / 255.0,
      blue: Double(hex & 0xFF) / 255.0,
      opacity: opacity
    )
  }
}
