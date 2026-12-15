import SwiftUI

/// Visual role for extruded (convex) Mason UI surfaces.
public enum MasonExtrudedRole: Hashable, Sendable {
  case secondary
  case primary
  case danger
  case activePill
}

/// Animatable 1.5pt chamfered stone bevel background that morphs smoothly between:
/// - `carve = 0.0`: Extruded convex button-style stone bevel (lit upper rim + grounded drop shadow)
/// - `carve = 1.0`: CNC-carved recessed concave well (dark upper overhang + deep inner shadow + grazed lower catch-light)
public struct MasonBevelBackground: View, Animatable {
  public nonisolated var carve: Double
  public nonisolated var lightTheta: Double
  public let role: MasonExtrudedRole
  public let cornerRadius: CGFloat
  public let isFocused: Bool
  public let isElevatedSheet: Bool
  public let palette: MasonPalette

  public nonisolated var animatableData: AnimatablePair<Double, Double> {
    get { AnimatablePair(carve, lightTheta) }
    set {
      carve = newValue.first
      lightTheta = newValue.second
    }
  }

  public init(
    carve: Double,
    light: MasonLightVector = .restTop,
    role: MasonExtrudedRole = .secondary,
    cornerRadius: CGFloat = MasonRadius.md,
    isFocused: Bool = false,
    isElevatedSheet: Bool = false,
    palette: MasonPalette
  ) {
    self.carve = min(max(carve, 0.0), 1.0)
    self.lightTheta = light.theta
    self.role = role
    self.cornerRadius = cornerRadius
    self.isFocused = isFocused
    self.isElevatedSheet = isElevatedSheet
    self.palette = palette
  }

  private var extrudedStops: MasonExtrudedStops {
    switch role {
    case .secondary: palette.extruded
    case .primary: palette.primary
    case .danger: palette.danger
    case .activePill: palette.activePill
    }
  }

  public var body: some View {
    GeometryReader { proxy in
      let size = proxy.size
      let ext = extrudedStops
      let cw = palette.carved
      let t = min(max(carve, 0.0), 1.0)
      let invT = 1.0 - t

      // Continuous directional light vector in local view coordinates
      let vec = MasonLightVector(theta: lightTheta)
      let endpoints = vec.gradientEndpoints(in: size)
      let lx = vec.lx
      let ly = vec.ly

      // Interpolate face gradient stops between convex extruded and concave carved
      let face0 = MasonRGBA.lerp(ext.faceTop, cw.faceDark, t: t).color
      let face1 = MasonRGBA.lerp(ext.faceMid, cw.faceMid, t: t).color
      let face2 = MasonRGBA.lerp(ext.faceBot, cw.faceLit, t: t).color

      // Interpolate 1.5pt chamfer lip stops (convex hi->lo vs concave lo->hi)
      let lip0 = MasonRGBA.lerp(ext.lipHi, cw.lipLo, t: t).color
      let lip1 = MasonRGBA.lerp(ext.lipMid1, cw.lipMid2, t: t).color
      let lip2 = MasonRGBA.lerp(ext.lipMid2, cw.lipMid1, t: t).color
      let lip3 = MasonRGBA.lerp(ext.lipLo, cw.lipHi, t: t).color

      let shape = RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
      let innerShape = RoundedRectangle(cornerRadius: max(0, cornerRadius - 1.5), style: .continuous)

      ZStack {
        // 1. 1.5pt Chamfered Border-Box Bevel Ring
        shape
          .fill(
            LinearGradient(
              stops: [
                .init(color: lip0, location: 0.0),
                .init(color: lip1, location: 0.25),
                .init(color: lip2, location: 0.72),
                .init(color: lip3, location: 1.0),
              ],
              startPoint: endpoints.start,
              endPoint: endpoints.end
            )
          )

        // 2. Inset Honed Stone Face + Directional Inner Shadows (Extruded & Carved seamlessly blended)
        innerShape
          .fill(
            LinearGradient(
              stops: [
                .init(color: face0, location: 0.0),
                .init(color: face1, location: 0.54),
                .init(color: face2, location: 1.0),
              ],
              startPoint: endpoints.start,
              endPoint: endpoints.end
            )
          )
          .overlay {
            // Convex inner top catch-light & bottom undercut
            if invT > 0.01 {
              innerShape
                .stroke(ext.innerHi.color.opacity(invT), lineWidth: 1.4)
                .blur(radius: 0.9)
                .offset(x: lx * -1.1, y: ly * -1.1)
                .mask(innerShape)
              innerShape
                .stroke(ext.innerLo.color.opacity(invT), lineWidth: 1.8)
                .blur(radius: 1.4)
                .offset(x: lx * 1.2, y: ly * 1.2)
                .mask(innerShape)
            }
          }
          .overlay {
            // Concave carved deep inner shadow & grazed opposite catch-light
            if t > 0.01 {
              innerShape
                .stroke(cw.innerDeep.color.opacity(t), lineWidth: 4.5)
                .blur(radius: 4.2)
                .offset(x: lx * -2.6, y: ly * -2.6)
                .mask(innerShape)
              innerShape
                .stroke(cw.innerCrease.color.opacity(t * 0.85), lineWidth: 1.8)
                .blur(radius: 1.2)
                .offset(x: lx * -1.0, y: ly * -1.0)
                .mask(innerShape)
              innerShape
                .stroke(cw.innerHi.color.opacity(t), lineWidth: 1.2)
                .blur(radius: 0.8)
                .offset(x: lx * 1.0, y: ly * 1.0)
                .mask(innerShape)
            }
          }
          .padding(1.5)

        // 3. Subtle focus halo when keyboard-focused
        if isFocused {
          shape
            .stroke(palette.focusRing.color, lineWidth: 1.6)
            .padding(-1.5)
        }
      }
      // 4. Grounded Outer Shadows (Extruded cast vs Carved outer catch-light)
      .shadow(
        color: ext.outerHi.color.opacity(invT),
        radius: 1.5,
        x: lx * 1.2 * invT,
        y: ly * 1.2 * invT
      )
      .shadow(
        color: ext.crease.color.opacity(invT),
        radius: isElevatedSheet ? 3.0 : 1.2,
        x: lx * -0.9 * invT,
        y: ly * -0.9 * invT
      )
      .shadow(
        color: ext.cast.color.opacity(invT * (isElevatedSheet ? 1.25 : 1.0)),
        radius: isElevatedSheet ? 18.0 : 3.2,
        x: lx * -(isElevatedSheet ? 2.0 : 2.2) * invT,
        y: isElevatedSheet ? 12.0 : (ly * -2.4 * invT)
      )
      .shadow(
        color: cw.outerHi.color.opacity(t),
        radius: 1.2,
        x: lx * -1.1 * t,
        y: ly * -1.1 * t
      )
    }
    .allowsHitTesting(false)
  }
}

public extension View {
  /// Applies Mason UI's signature 1.5pt extruded stone bevel material.
  func masonExtruded(
    role: MasonExtrudedRole = .secondary,
    cornerRadius: CGFloat = MasonRadius.md,
    light: MasonLightVector = .restTop,
    isFocused: Bool = false,
    isElevatedSheet: Bool = false
  ) -> some View {
    modifier(
      MasonBevelModifier(
        carve: 0.0,
        role: role,
        cornerRadius: cornerRadius,
        light: light,
        isFocused: isFocused,
        isElevatedSheet: isElevatedSheet
      )
    )
  }

  /// Applies Mason UI's CNC-carved recessed concave stone well material.
  func masonCarved(
    cornerRadius: CGFloat = MasonRadius.md,
    light: MasonLightVector = .restBottom,
    isFocused: Bool = false
  ) -> some View {
    modifier(
      MasonBevelModifier(
        carve: 1.0,
        role: .secondary,
        cornerRadius: cornerRadius,
        light: light,
        isFocused: isFocused,
        isElevatedSheet: false
      )
    )
  }

  /// Smoothly morphs a surface between extruded convex (`carve = 0`) and carved concave (`carve = 1`).
  func masonDepthMorph(
    carve: Double,
    role: MasonExtrudedRole = .secondary,
    cornerRadius: CGFloat = MasonRadius.md,
    light: MasonLightVector = .restTop,
    isFocused: Bool = false
  ) -> some View {
    modifier(
      MasonBevelModifier(
        carve: carve,
        role: role,
        cornerRadius: cornerRadius,
        light: light,
        isFocused: isFocused,
        isElevatedSheet: false
      )
    )
  }
}

private struct MasonBevelModifier: ViewModifier {
  @Environment(\.masonPalette) private var palette
  let carve: Double
  let role: MasonExtrudedRole
  let cornerRadius: CGFloat
  let light: MasonLightVector
  let isFocused: Bool
  let isElevatedSheet: Bool

  func body(content: Content) -> some View {
    content.background {
      MasonBevelBackground(
        carve: carve,
        light: light,
        role: role,
        cornerRadius: cornerRadius,
        isFocused: isFocused,
        isElevatedSheet: isElevatedSheet,
        palette: palette
      )
    }
  }
}
