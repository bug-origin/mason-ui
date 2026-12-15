import Observation
import SwiftUI
import Synchronization

/// Light/dark surface polarity used to derive contrast tokens and system colorScheme.
public enum MasonPolarity: String, Hashable, Sendable {
  case dark
  case light

  public var colorScheme: ColorScheme {
    switch self {
    case .dark: .dark
    case .light: .light
    }
  }
}

/// Extensible architectural stone finish identifier (`.basalt`, `.limestone`, or custom IDs).
public struct MasonStone: RawRepresentable, Hashable, Sendable, Identifiable, CustomStringConvertible {
  public let rawValue: String

  public var id: String { rawValue }
  public var description: String { rawValue }

  public init(rawValue: String) {
    self.rawValue = rawValue
  }

  public init(_ id: String) {
    self.rawValue = id
  }

  /// 精磨黑石 — Honed Volcanic Basalt.
  public static let basalt = MasonStone(rawValue: "basalt")
  /// 精磨白石 — Honed Gallery Limestone.
  public static let limestone = MasonStone(rawValue: "limestone")
}

/// Physically-based procedural stone uniform profile for the Metal stone shader.
public struct MasonShaderProfile: Hashable, Sendable {
  public var isLight: Float
  public var topColor: MasonRGBA
  public var midColor: MasonRGBA
  public var baseColor: MasonRGBA
  public var specColor: MasonRGBA
  public var roughness: Float
  public var toothStrength: Float
  public var patinaStrength: Float
  public var micaStrength: Float
  public var seedOffset: SIMD2<Float>

  public init(
    isLight: Float,
    topColor: MasonRGBA,
    midColor: MasonRGBA,
    baseColor: MasonRGBA,
    specColor: MasonRGBA,
    roughness: Float,
    toothStrength: Float,
    patinaStrength: Float,
    micaStrength: Float,
    seedOffset: SIMD2<Float>
  ) {
    self.isLight = isLight
    self.topColor = topColor
    self.midColor = midColor
    self.baseColor = baseColor
    self.specColor = specColor
    self.roughness = roughness
    self.toothStrength = toothStrength
    self.patinaStrength = patinaStrength
    self.micaStrength = micaStrength
    self.seedOffset = seedOffset
  }

  public static let basalt = MasonShaderProfile(
    isLight: 0.0,
    topColor: MasonRGBA(red: 0.184, green: 0.192, blue: 0.212),
    midColor: MasonRGBA(red: 0.145, green: 0.152, blue: 0.168),
    baseColor: MasonRGBA(red: 0.104, green: 0.109, blue: 0.122),
    specColor: MasonRGBA(red: 0.84, green: 0.87, blue: 0.92),
    roughness: 0.62,
    toothStrength: 0.56,
    patinaStrength: 0.42,
    micaStrength: 0.18,
    seedOffset: SIMD2<Float>(14.6, 37.2)
  )

  public static let limestone = MasonShaderProfile(
    isLight: 1.0,
    topColor: MasonRGBA(red: 0.978, green: 0.974, blue: 0.962),
    midColor: MasonRGBA(red: 0.946, green: 0.940, blue: 0.924),
    baseColor: MasonRGBA(red: 0.902, green: 0.894, blue: 0.874),
    specColor: MasonRGBA(red: 1.0, green: 0.996, blue: 0.988),
    roughness: 0.74,
    toothStrength: 0.38,
    patinaStrength: 0.28,
    micaStrength: 0.08,
    seedOffset: SIMD2<Float>(82.4, 219.1)
  )
}

/// Complete specification of a built-in or custom architectural stone finish.
public struct MasonStoneDefinition: Hashable, Sendable, Identifiable {
  public let stone: MasonStone
  public let polarity: MasonPolarity
  public let label: String
  public let hint: String
  public let palette: MasonPalette
  public let shaderProfile: MasonShaderProfile

  public var id: String { stone.rawValue }

  public init(
    stone: MasonStone,
    polarity: MasonPolarity,
    label: String,
    hint: String = "",
    palette: MasonPalette? = nil,
    shaderProfile: MasonShaderProfile? = nil
  ) {
    self.stone = stone
    self.polarity = polarity
    self.label = label
    self.hint = hint
    self.palette = palette ?? (polarity == .light ? .limestone : .basalt)
    self.shaderProfile = shaderProfile ?? (polarity == .light ? .limestone : .basalt)
  }

  public static let basalt = MasonStoneDefinition(
    stone: .basalt,
    polarity: .dark,
    label: "精磨黑石",
    hint: "哑光火山玄武岩 · 釉白按键",
    palette: .basalt,
    shaderProfile: .basalt
  )

  public static let limestone = MasonStoneDefinition(
    stone: .limestone,
    polarity: .light,
    label: "精磨白石",
    hint: "温润白瓷石灰岩 · 黑曜主键",
    palette: .limestone,
    shaderProfile: .limestone
  )
}

/// Thread-safe, extensible architectural stone registry backed by Swift `Synchronization.Mutex`.
public final class MasonStoneRegistry: Sendable {
  public static let shared = MasonStoneRegistry()

  private struct Storage {
    var order: [MasonStone] = [.basalt, .limestone]
    var definitions: [MasonStone: MasonStoneDefinition] = [
      .basalt: .basalt,
      .limestone: .limestone,
    ]
    var revision: UInt64 = 0
  }

  private let storage = Mutex(Storage())

  public init() {}

  @discardableResult
  public func register(_ definition: MasonStoneDefinition) -> MasonStoneDefinition {
    let sanitized = Self.sanitize(definition.stone.rawValue)
    precondition(!sanitized.isEmpty, "MasonStoneRegistry: stone id must contain alphanumeric, '-' or '_' characters.")
    let normalized = MasonStoneDefinition(
      stone: MasonStone(rawValue: sanitized),
      polarity: definition.polarity,
      label: definition.label,
      hint: definition.hint,
      palette: definition.palette,
      shaderProfile: definition.shaderProfile
    )
    let updated = storage.withLock { state -> [MasonStoneDefinition] in
      if state.definitions[normalized.stone] == nil {
        state.order.append(normalized.stone)
      }
      state.definitions[normalized.stone] = normalized
      state.revision &+= 1
      return state.order.compactMap { state.definitions[$0] }
    }
    if self === MasonStoneRegistry.shared {
      Task { @MainActor in
        MasonStoneCatalog.shared.sync(updated)
      }
    }
    return normalized
  }

  @discardableResult
  public func unregister(_ stone: MasonStone) -> Bool {
    guard stone != .basalt && stone != .limestone else { return false }
    let (removed, updated) = storage.withLock { state -> (Bool, [MasonStoneDefinition]) in
      guard state.definitions.removeValue(forKey: stone) != nil else {
        return (false, [])
      }
      state.order.removeAll { $0 == stone }
      state.revision &+= 1
      return (true, state.order.compactMap { state.definitions[$0] })
    }
    if removed && self === MasonStoneRegistry.shared {
      Task { @MainActor in
        MasonStoneCatalog.shared.sync(updated)
      }
    }
    return removed
  }

  public func definition(for stone: MasonStone) -> MasonStoneDefinition? {
    storage.withLock { $0.definitions[stone] }
  }

  public func allStones() -> [MasonStoneDefinition] {
    storage.withLock { state in
      state.order.compactMap { state.definitions[$0] }
    }
  }

  public func isLight(_ stone: MasonStone) -> Bool {
    if let def = definition(for: stone) {
      return def.polarity == .light
    }
    return stone == .limestone
  }

  public func palette(for stone: MasonStone) -> MasonPalette {
    if let def = definition(for: stone) {
      return def.palette
    }
    return stone == .limestone ? .limestone : .basalt
  }

  public func shaderProfile(for stone: MasonStone) -> MasonShaderProfile {
    if let def = definition(for: stone) {
      return def.shaderProfile
    }
    return stone == .limestone ? .limestone : .basalt
  }

  private static func sanitize(_ raw: String) -> String {
    String(raw.unicodeScalars.filter { scalar in
      CharacterSet.alphanumerics.contains(scalar) || scalar == "-" || scalar == "_"
    })
  }
}

/// Main-actor observable mirror of `MasonStoneRegistry.shared` for reactive SwiftUI selectors.
@Observable
@MainActor
public final class MasonStoneCatalog {
  public static let shared = MasonStoneCatalog()

  public private(set) var stones: [MasonStoneDefinition]

  private init() {
    self.stones = MasonStoneRegistry.shared.allStones()
  }

  func sync(_ next: [MasonStoneDefinition]) {
    stones = next
  }
}
