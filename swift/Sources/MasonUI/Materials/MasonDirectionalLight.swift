import SwiftUI

/// Resting catch-light edge for a Mason UI surface.
public enum MasonLightRestEdge: Hashable, Sendable {
  /// Overhead studio light on the upper extruded bevel (`lx = 0, ly = -1`).
  case top
  /// Overhead light grazed along the lower carved inner lip (`lx = 0, ly = +1`).
  case bottom

  public var restTheta: Double {
    switch self {
    case .top: -.pi / 2.0
    case .bottom: .pi / 2.0
    }
  }
}

/// Unit-magnitude 3D studio light vector & normalized pointer coordinates.
public struct MasonLightVector: Hashable, Sendable {
  public var theta: Double
  public var lightUV: CGPoint
  public var isActive: Bool

  public init(theta: Double, lightUV: CGPoint = CGPoint(x: 0.5, y: 0.16), isActive: Bool = false) {
    self.theta = Self.wrapAngle(theta)
    self.lightUV = lightUV
    self.isActive = isActive
  }

  public var lx: Double { cos(theta) }
  public var ly: Double { sin(theta) }

  /// Resting overhead light for convex/extruded surfaces.
  public static let restTop = MasonLightVector(
    theta: MasonLightRestEdge.top.restTheta,
    lightUV: CGPoint(x: 0.5, y: 0.14),
    isActive: false
  )

  /// Resting overhead light for concave/carved wells.
  public static let restBottom = MasonLightVector(
    theta: MasonLightRestEdge.bottom.restTheta,
    lightUV: CGPoint(x: 0.5, y: 0.86),
    isActive: false
  )

  public static func rest(for edge: MasonLightRestEdge) -> MasonLightVector {
    edge == .bottom ? .restBottom : .restTop
  }

  /// Wraps an angle in radians into `[-pi, pi]`.
  public static func wrapAngle(_ rad: Double) -> Double {
    var a = (rad + .pi).truncatingRemainder(dividingBy: .pi * 2.0)
    if a < 0 { a += .pi * 2.0 }
    return a - .pi
  }

  /// Computes the signed shortest angular delta from `from` to `to` in `[-pi, pi]`.
  public static func shortestAngleDelta(from: Double, to: Double) -> Double {
    var delta = (to - from).truncatingRemainder(dividingBy: .pi * 2.0)
    if delta > .pi { delta -= .pi * 2.0 }
    if delta < -.pi { delta += .pi * 2.0 }
    return delta
  }

  /// Computes the target directional light angle for a pointer location inside `size`,
  /// including wide-bar midline stabilization matching Mason UI's Web physics.
  public static func targetAngle(
    point: CGPoint,
    size: CGSize,
    restEdge: MasonLightRestEdge
  ) -> Double? {
    let w = max(Double(size.width), 1.0)
    let h = max(Double(size.height), 1.0)
    let cx = w * 0.5
    let cy = h * 0.5
    let rx = (Double(point.x) - cx) / max(16.0, cx)
    let ry = (Double(point.y) - cy) / max(12.0, cy)

    let aspect = w / h
    let restSign = restEdge == .bottom ? 1.0 : -1.0
    let wideBase = aspect > 2.6 ? min(max((aspect - 2.6) * 0.08, 0.0), 0.24) : 0.0
    let wideBias = wideBase * max(0.0, 1.0 - abs(ry) * 1.4)
    let biasedRy = ry + restSign * wideBias

    guard hypot(rx, biasedRy) > 0.08 else { return nil }
    return atan2(biasedRy, rx)
  }

  /// Advances `current` toward `target` with zero-overshoot viscous angular saturation.
  public static func step(
    current: Double,
    target: Double,
    dt: Double,
    tracking: Bool
  ) -> Double {
    let dTheta = shortestAngleDelta(from: current, to: target)
    let absD = abs(dTheta)
    guard absD >= 0.003 else { return wrapAngle(target) }
    let k = tracking ? 2.4 : 1.65
    let maxSpeed = tracking ? 1.8 : 1.3
    let speed = maxSpeed * tanh((k * absD) / maxSpeed)
    let stepMag = min(absD, speed * max(0.001, min(dt, 0.05)))
    return wrapAngle(current + (dTheta >= 0 ? stepMag : -stepMag))
  }

  /// Aspect-corrected SwiftUI `LinearGradient` start/end unit points so wide controls
  /// sweep highlights smoothly along their long top/bottom bevels instead of collapsing to end-caps.
  public func gradientEndpoints(in size: CGSize) -> (start: UnitPoint, end: UnitPoint) {
    let w = max(Double(size.width), 1.0)
    let h = max(Double(size.height), 1.0)
    let dirX = lx * (h / max(w, h))
    let dirY = ly * (w / max(w, h))
    let len = max(hypot(dirX, dirY), 0.0001)
    let nx = (dirX / len) * 0.5
    let ny = (dirY / len) * 0.5
    return (
      start: UnitPoint(x: 0.5 + nx, y: 0.5 + ny),
      end: UnitPoint(x: 0.5 - nx, y: 0.5 - ny)
    )
  }
}

/// View modifier that tracks pointer hover continuously and glides a `MasonLightVector`
/// smoothly along the shortest 360° arc, respecting `accessibilityReduceMotion`.
public struct MasonDirectionalLightModifier: ViewModifier {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Binding private var light: MasonLightVector
  private let restEdge: MasonLightRestEdge
  private let isEnabled: Bool
  @State private var viewSize: CGSize = .zero

  public init(
    light: Binding<MasonLightVector>,
    restEdge: MasonLightRestEdge = .top,
    isEnabled: Bool = true
  ) {
    self._light = light
    self.restEdge = restEdge
    self.isEnabled = isEnabled
  }

  public func body(content: Content) -> some View {
    content
      .onGeometryChange(for: CGSize.self) { proxy in
        proxy.size
      } action: { newSize in
        viewSize = newSize
      }
      .onContinuousHover(coordinateSpace: .local) { phase in
        guard isEnabled, !reduceMotion else {
          if light.isActive {
            light = .rest(for: restEdge)
          }
          return
        }
        switch phase {
        case .active(let location):
          let safeW = max(viewSize.width, 1)
          let safeH = max(viewSize.height, 1)
          let uv = CGPoint(
            x: min(max(location.x / safeW, 0), 1),
            y: min(max(location.y / safeH, 0), 1)
          )
          let target = MasonLightVector.targetAngle(
            point: location,
            size: viewSize,
            restEdge: restEdge
          ) ?? light.theta
          let nextTheta = MasonLightVector.step(
            current: light.theta,
            target: target,
            dt: 1.0 / 24.0,
            tracking: true
          )
          withAnimation(.easeOut(duration: 0.16)) {
            light = MasonLightVector(theta: nextTheta, lightUV: uv, isActive: true)
          }
        case .ended:
          withAnimation(.easeOut(duration: 0.42)) {
            light = .rest(for: restEdge)
          }
        }
      }
  }
}

public extension View {
  /// Attaches 360° directional studio bevel lighting to a Mason UI view.
  func masonDirectionalLight(
    _ light: Binding<MasonLightVector>,
    restEdge: MasonLightRestEdge = .top,
    isEnabled: Bool = true
  ) -> some View {
    modifier(MasonDirectionalLightModifier(light: light, restEdge: restEdge, isEnabled: isEnabled))
  }
}
