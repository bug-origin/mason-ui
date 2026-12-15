import SwiftUI

/// Unified architectural control height rhythm matching Mason UI's Web spec (32 / 38 / 44pt).
public enum MasonControlSize: String, CaseIterable, Hashable, Sendable {
  case sm
  case md
  case lg

  public var height: CGFloat {
    switch self {
    case .sm: 32
    case .md: 38
    case .lg: 44
    }
  }

  public var horizontalPadding: CGFloat {
    switch self {
    case .sm: 10
    case .md: 14
    case .lg: 18
    }
  }

  public var fontSize: CGFloat {
    switch self {
    case .sm: 12
    case .md: 13
    case .lg: 14
    }
  }

  public var cornerRadius: CGFloat {
    switch self {
    case .sm: MasonRadius.sm
    case .md: MasonRadius.md
    case .lg: 11
    }
  }
}

/// Concentric architectural corner radius scale.
public enum MasonRadius {
  public static let xs: CGFloat = 6
  public static let sm: CGFloat = 8
  public static let md: CGFloat = 10
  public static let lg: CGFloat = 14
  public static let panel: CGFloat = 18
}

/// 4pt/2pt architectural spacing scale.
public enum MasonSpacing: CGFloat, CaseIterable, Hashable, Sendable {
  case none = 0
  case xxs = 4
  case xs = 6
  case sm = 8
  case md = 14
  case lg = 20
  case xl = 28
}

/// Semantic accent tones across badges, alerts, progress bars, tags, and status beacons.
public enum MasonTone: String, CaseIterable, Hashable, Sendable {
  case neutral
  case stone
  case emerald
  case amber
  case lavender
  case rose
  case blue
}

/// Extruded 1.5pt chamfered bevel lighting stops (used for buttons, cards, sheets, popovers, active pills).
public struct MasonExtrudedStops: Hashable, Sendable {
  public let faceTop: MasonRGBA
  public let faceMid: MasonRGBA
  public let faceBot: MasonRGBA
  public let lipHi: MasonRGBA
  public let lipMid1: MasonRGBA
  public let lipMid2: MasonRGBA
  public let lipLo: MasonRGBA
  public let innerHi: MasonRGBA
  public let innerLo: MasonRGBA
  public let outerHi: MasonRGBA
  public let crease: MasonRGBA
  public let cast: MasonRGBA
  public let ink: MasonRGBA

  public init(
    faceTop: MasonRGBA,
    faceMid: MasonRGBA,
    faceBot: MasonRGBA,
    lipHi: MasonRGBA,
    lipMid1: MasonRGBA,
    lipMid2: MasonRGBA,
    lipLo: MasonRGBA,
    innerHi: MasonRGBA,
    innerLo: MasonRGBA,
    outerHi: MasonRGBA,
    crease: MasonRGBA,
    cast: MasonRGBA,
    ink: MasonRGBA
  ) {
    self.faceTop = faceTop
    self.faceMid = faceMid
    self.faceBot = faceBot
    self.lipHi = lipHi
    self.lipMid1 = lipMid1
    self.lipMid2 = lipMid2
    self.lipLo = lipLo
    self.innerHi = innerHi
    self.innerLo = innerLo
    self.outerHi = outerHi
    self.crease = crease
    self.cast = cast
    self.ink = ink
  }
}

/// CNC-carved recessed concave well lighting stops (exact inverted bevel of extruded controls).
public struct MasonCarvedStops: Hashable, Sendable {
  public let faceDark: MasonRGBA
  public let faceMid: MasonRGBA
  public let faceLit: MasonRGBA
  public let lipLo: MasonRGBA
  public let lipMid2: MasonRGBA
  public let lipMid1: MasonRGBA
  public let lipHi: MasonRGBA
  public let innerDeep: MasonRGBA
  public let innerCrease: MasonRGBA
  public let innerHi: MasonRGBA
  public let outerHi: MasonRGBA

  public init(
    faceDark: MasonRGBA,
    faceMid: MasonRGBA,
    faceLit: MasonRGBA,
    lipLo: MasonRGBA,
    lipMid2: MasonRGBA,
    lipMid1: MasonRGBA,
    lipHi: MasonRGBA,
    innerDeep: MasonRGBA,
    innerCrease: MasonRGBA,
    innerHi: MasonRGBA,
    outerHi: MasonRGBA
  ) {
    self.faceDark = faceDark
    self.faceMid = faceMid
    self.faceLit = faceLit
    self.lipLo = lipLo
    self.lipMid2 = lipMid2
    self.lipMid1 = lipMid1
    self.lipHi = lipHi
    self.innerDeep = innerDeep
    self.innerCrease = innerCrease
    self.innerHi = innerHi
    self.outerHi = outerHi
  }
}

/// Semantic accent token bundle.
public struct MasonToneColors: Hashable, Sendable {
  public let ink: MasonRGBA
  public let background: MasonRGBA
  public let border: MasonRGBA

  public init(ink: MasonRGBA, background: MasonRGBA, border: MasonRGBA) {
    self.ink = ink
    self.background = background
    self.border = border
  }
}

/// Complete calibrated color & surface token palette for an architectural stone finish.
public struct MasonPalette: Hashable, Sendable {
  public let polarity: MasonPolarity
  public let canvas: MasonRGBA
  public let sheet: MasonRGBA
  public let well: MasonRGBA
  public let ink: MasonRGBA
  public let body: MasonRGBA
  public let muted: MasonRGBA
  public let placeholder: MasonRGBA
  public let divider: MasonRGBA
  public let dividerEtch: MasonRGBA
  public let border: MasonRGBA
  public let borderStrong: MasonRGBA
  public let focusRing: MasonRGBA
  public let hoverWash: MasonRGBA
  public let backdropScrim: MasonRGBA

  /// Default extruded button / card / sheet / popover material.
  public let extruded: MasonExtrudedStops
  /// Primary CTA material (Glazed Ceramic white on Basalt; Honed Obsidian black on Limestone).
  public let primary: MasonExtrudedStops
  /// Soft danger button material.
  public let danger: MasonExtrudedStops
  /// Active segmented thumb / pill / tag keycap material.
  public let activePill: MasonExtrudedStops
  /// CNC-carved concave well material (Inputs, Search, Select trigger, Slider trough, AvatarGroup dock).
  public let carved: MasonCarvedStops

  /// Always-dark obsidian code slab ink & background tokens.
  public let emeraldBeacon: MasonRGBA
  public let emerald: MasonToneColors
  public let amber: MasonToneColors
  public let lavender: MasonToneColors
  public let rose: MasonToneColors
  public let blue: MasonToneColors
  public let avatarMineralAccents: [MasonRGBA]

  public func toneColors(for tone: MasonTone) -> MasonToneColors {
    switch tone {
    case .neutral, .stone:
      MasonToneColors(ink: ink, background: well, border: borderStrong)
    case .emerald:
      emerald
    case .amber:
      amber
    case .lavender:
      lavender
    case .rose:
      rose
    case .blue:
      blue
    }
  }

  public func avatarAccent(for name: String) -> MasonRGBA {
    guard !name.isEmpty, !avatarMineralAccents.isEmpty else { return emeraldBeacon }
    var hash: UInt64 = 5381
    for scalar in name.unicodeScalars {
      hash = ((hash << 5) &+ hash) &+ UInt64(scalar.value)
    }
    return avatarMineralAccents[Int(hash % UInt64(avatarMineralAccents.count))]
  }

  /// 精磨黑石 (Honed Volcanic Basalt — Matte-Satin Dark Architectural Stone).
  public static let basalt = MasonPalette(
    polarity: .dark,
    canvas: MasonRGBA(hex: 0x131418),
    sheet: MasonRGBA(hex: 0x23252A),
    well: MasonRGBA(hex: 0x15161A),
    ink: MasonRGBA(hex: 0xF3F4F6),
    body: MasonRGBA(hex: 0xD3D6DE),
    muted: MasonRGBA(hex: 0x9397A2),
    placeholder: MasonRGBA(hex: 0x7C808B),
    divider: MasonRGBA(hex: 0x000000, alpha: 0.46),
    dividerEtch: MasonRGBA(hex: 0xFFFFFF, alpha: 0.055),
    border: MasonRGBA(hex: 0xFFFFFF, alpha: 0.09),
    borderStrong: MasonRGBA(hex: 0xFFFFFF, alpha: 0.16),
    focusRing: MasonRGBA(hex: 0xF3F4F6, alpha: 0.72),
    hoverWash: MasonRGBA(hex: 0xFFFFFF, alpha: 0.068),
    backdropScrim: MasonRGBA(hex: 0x050609, alpha: 0.64),
    extruded: MasonExtrudedStops(
      faceTop: MasonRGBA(hex: 0x2F3138),
      faceMid: MasonRGBA(hex: 0x27292F),
      faceBot: MasonRGBA(hex: 0x212329),
      lipHi: MasonRGBA(hex: 0x4B4F59),
      lipMid1: MasonRGBA(hex: 0x343740),
      lipMid2: MasonRGBA(hex: 0x202228),
      lipLo: MasonRGBA(hex: 0x101115),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.12),
      innerLo: MasonRGBA(hex: 0x000000, alpha: 0.36),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.055),
      crease: MasonRGBA(hex: 0x000000, alpha: 0.52),
      cast: MasonRGBA(hex: 0x000000, alpha: 0.42),
      ink: MasonRGBA(hex: 0xF3F4F6)
    ),
    primary: MasonExtrudedStops(
      faceTop: MasonRGBA(hex: 0xF4F5F7),
      faceMid: MasonRGBA(hex: 0xE9EBEF),
      faceBot: MasonRGBA(hex: 0xDCE0E6),
      lipHi: MasonRGBA(hex: 0xFFFFFF),
      lipMid1: MasonRGBA(hex: 0xEAEDF2),
      lipMid2: MasonRGBA(hex: 0xCFD3DC),
      lipLo: MasonRGBA(hex: 0xADB2BC),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.95),
      innerLo: MasonRGBA(hex: 0x000000, alpha: 0.12),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.055),
      crease: MasonRGBA(hex: 0x000000, alpha: 0.48),
      cast: MasonRGBA(hex: 0x000000, alpha: 0.36),
      ink: MasonRGBA(hex: 0x141518)
    ),
    danger: MasonExtrudedStops(
      faceTop: MasonRGBA(hex: 0x3B2529),
      faceMid: MasonRGBA(hex: 0x311F23),
      faceBot: MasonRGBA(hex: 0x27191C),
      lipHi: MasonRGBA(hex: 0x684148),
      lipMid1: MasonRGBA(hex: 0x452A2F),
      lipMid2: MasonRGBA(hex: 0x28191C),
      lipLo: MasonRGBA(hex: 0x160D10),
      innerHi: MasonRGBA(hex: 0xFECACA, alpha: 0.13),
      innerLo: MasonRGBA(hex: 0x000000, alpha: 0.40),
      outerHi: MasonRGBA(hex: 0xF87171, alpha: 0.065),
      crease: MasonRGBA(hex: 0x000000, alpha: 0.52),
      cast: MasonRGBA(hex: 0x000000, alpha: 0.42),
      ink: MasonRGBA(hex: 0xFCA5A5)
    ),
    activePill: MasonExtrudedStops(
      faceTop: MasonRGBA(hex: 0x363941),
      faceMid: MasonRGBA(hex: 0x2B2E35),
      faceBot: MasonRGBA(hex: 0x22242B),
      lipHi: MasonRGBA(hex: 0x565A66),
      lipMid1: MasonRGBA(hex: 0x3A3D47),
      lipMid2: MasonRGBA(hex: 0x22242B),
      lipLo: MasonRGBA(hex: 0x101115),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.15),
      innerLo: MasonRGBA(hex: 0x000000, alpha: 0.38),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.06),
      crease: MasonRGBA(hex: 0x000000, alpha: 0.52),
      cast: MasonRGBA(hex: 0x000000, alpha: 0.42),
      ink: MasonRGBA(hex: 0xFFFFFF)
    ),
    carved: MasonCarvedStops(
      faceDark: MasonRGBA(hex: 0x121317),
      faceMid: MasonRGBA(hex: 0x17191E),
      faceLit: MasonRGBA(hex: 0x1E2026),
      lipLo: MasonRGBA(hex: 0x090A0C),
      lipMid2: MasonRGBA(hex: 0x131418),
      lipMid1: MasonRGBA(hex: 0x212329),
      lipHi: MasonRGBA(hex: 0x3D4049),
      innerDeep: MasonRGBA(hex: 0x000000, alpha: 0.74),
      innerCrease: MasonRGBA(hex: 0x000000, alpha: 0.88),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.06),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.04)
    ),
    emeraldBeacon: MasonRGBA(hex: 0x10B981),
    emerald: MasonToneColors(
      ink: MasonRGBA(hex: 0x2FD099),
      background: MasonRGBA(hex: 0x10B981, alpha: 0.14),
      border: MasonRGBA(hex: 0x10B981, alpha: 0.34)
    ),
    amber: MasonToneColors(
      ink: MasonRGBA(hex: 0xFBBF24),
      background: MasonRGBA(hex: 0xF59E0B, alpha: 0.13),
      border: MasonRGBA(hex: 0xF59E0B, alpha: 0.32)
    ),
    lavender: MasonToneColors(
      ink: MasonRGBA(hex: 0xC4B5FD),
      background: MasonRGBA(hex: 0x8B5CF6, alpha: 0.15),
      border: MasonRGBA(hex: 0x8B5CF6, alpha: 0.34)
    ),
    rose: MasonToneColors(
      ink: MasonRGBA(hex: 0xFCA5A5),
      background: MasonRGBA(hex: 0xEF4444, alpha: 0.13),
      border: MasonRGBA(hex: 0xEF4444, alpha: 0.32)
    ),
    blue: MasonToneColors(
      ink: MasonRGBA(hex: 0x93C5FD),
      background: MasonRGBA(hex: 0x3B82F6, alpha: 0.16),
      border: MasonRGBA(hex: 0x60A5FA, alpha: 0.34)
    ),
    avatarMineralAccents: [
      MasonRGBA(hex: 0x93C5FD),
      MasonRGBA(hex: 0xC4B5FD),
      MasonRGBA(hex: 0x6EE7B7),
      MasonRGBA(hex: 0xFDE68A),
      MasonRGBA(hex: 0xFECDD3),
    ]
  )

  /// 精磨白石 (Honed Gallery Limestone — Warm Ceramic Light Architectural Stone).
  public static let limestone = MasonPalette(
    polarity: .light,
    canvas: MasonRGBA(hex: 0xF3F3F1),
    sheet: MasonRGBA(hex: 0xFFFFFF),
    well: MasonRGBA(hex: 0xEAEAE7),
    ink: MasonRGBA(hex: 0x141518),
    body: MasonRGBA(hex: 0x363940),
    muted: MasonRGBA(hex: 0x666A73),
    placeholder: MasonRGBA(hex: 0x7A7E88),
    divider: MasonRGBA(hex: 0x181816, alpha: 0.08),
    dividerEtch: MasonRGBA(hex: 0xFFFFFF, alpha: 0.86),
    border: MasonRGBA(hex: 0x181816, alpha: 0.09),
    borderStrong: MasonRGBA(hex: 0x181816, alpha: 0.16),
    focusRing: MasonRGBA(hex: 0x181A1E, alpha: 0.72),
    hoverWash: MasonRGBA(hex: 0x0F1014, alpha: 0.052),
    backdropScrim: MasonRGBA(hex: 0x161614, alpha: 0.30),
    extruded: MasonExtrudedStops(
      faceTop: MasonRGBA(hex: 0xFAF9F6),
      faceMid: MasonRGBA(hex: 0xF2F1EC),
      faceBot: MasonRGBA(hex: 0xEAE8E2),
      lipHi: MasonRGBA(hex: 0xFFFFFF),
      lipMid1: MasonRGBA(hex: 0xF2F1EC),
      lipMid2: MasonRGBA(hex: 0xDDDBD4),
      lipLo: MasonRGBA(hex: 0xC7C4BC),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.96),
      innerLo: MasonRGBA(hex: 0x1E1C16, alpha: 0.068),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.88),
      crease: MasonRGBA(hex: 0x181714, alpha: 0.11),
      cast: MasonRGBA(hex: 0x181714, alpha: 0.11),
      ink: MasonRGBA(hex: 0x141518)
    ),
    primary: MasonExtrudedStops(
      faceTop: MasonRGBA(hex: 0x32343B),
      faceMid: MasonRGBA(hex: 0x25272D),
      faceBot: MasonRGBA(hex: 0x1A1C21),
      lipHi: MasonRGBA(hex: 0x545863),
      lipMid1: MasonRGBA(hex: 0x343740),
      lipMid2: MasonRGBA(hex: 0x1C1E23),
      lipLo: MasonRGBA(hex: 0x0D0E11),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.16),
      innerLo: MasonRGBA(hex: 0x000000, alpha: 0.44),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.82),
      crease: MasonRGBA(hex: 0x0F1014, alpha: 0.25),
      cast: MasonRGBA(hex: 0x0F1014, alpha: 0.23),
      ink: MasonRGBA(hex: 0xF5F6F8)
    ),
    danger: MasonExtrudedStops(
      faceTop: MasonRGBA(hex: 0xFCF5F5),
      faceMid: MasonRGBA(hex: 0xF7EBEB),
      faceBot: MasonRGBA(hex: 0xEFE0E0),
      lipHi: MasonRGBA(hex: 0xFFFFFF),
      lipMid1: MasonRGBA(hex: 0xF5E5E5),
      lipMid2: MasonRGBA(hex: 0xE2C8C8),
      lipLo: MasonRGBA(hex: 0xCCA9A9),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.94),
      innerLo: MasonRGBA(hex: 0x991B1B, alpha: 0.08),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.86),
      crease: MasonRGBA(hex: 0x7F1D1D, alpha: 0.14),
      cast: MasonRGBA(hex: 0x7F1D1D, alpha: 0.12),
      ink: MasonRGBA(hex: 0xB91C1C)
    ),
    activePill: MasonExtrudedStops(
      faceTop: MasonRGBA(hex: 0x32343B),
      faceMid: MasonRGBA(hex: 0x25272D),
      faceBot: MasonRGBA(hex: 0x1A1C21),
      lipHi: MasonRGBA(hex: 0x545863),
      lipMid1: MasonRGBA(hex: 0x343740),
      lipMid2: MasonRGBA(hex: 0x1C1E23),
      lipLo: MasonRGBA(hex: 0x0D0E11),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.16),
      innerLo: MasonRGBA(hex: 0x000000, alpha: 0.44),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.52),
      crease: MasonRGBA(hex: 0x0F1014, alpha: 0.25),
      cast: MasonRGBA(hex: 0x0F1014, alpha: 0.22),
      ink: MasonRGBA(hex: 0xFFFFFF)
    ),
    carved: MasonCarvedStops(
      faceDark: MasonRGBA(hex: 0xE2E2E0),
      faceMid: MasonRGBA(hex: 0xEAEAE8),
      faceLit: MasonRGBA(hex: 0xF1F1EF),
      lipLo: MasonRGBA(hex: 0xC2C2BF),
      lipMid2: MasonRGBA(hex: 0xD6D6D3),
      lipMid1: MasonRGBA(hex: 0xE8E7E4),
      lipHi: MasonRGBA(hex: 0xFAF9F6),
      innerDeep: MasonRGBA(hex: 0x000000, alpha: 0.11),
      innerCrease: MasonRGBA(hex: 0x000000, alpha: 0.14),
      innerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.68),
      outerHi: MasonRGBA(hex: 0xFFFFFF, alpha: 0.72)
    ),
    emeraldBeacon: MasonRGBA(hex: 0x10B981),
    emerald: MasonToneColors(
      ink: MasonRGBA(hex: 0x0A8560),
      background: MasonRGBA(hex: 0xE7F9F2),
      border: MasonRGBA(hex: 0x9BE8CD)
    ),
    amber: MasonToneColors(
      ink: MasonRGBA(hex: 0xA85D0A),
      background: MasonRGBA(hex: 0xFEF9EB),
      border: MasonRGBA(hex: 0xF3D27D)
    ),
    lavender: MasonToneColors(
      ink: MasonRGBA(hex: 0x6429C9),
      background: MasonRGBA(hex: 0xF3EFFE),
      border: MasonRGBA(hex: 0xD5C6FC)
    ),
    rose: MasonToneColors(
      ink: MasonRGBA(hex: 0xB91C1C),
      background: MasonRGBA(hex: 0xFEF2F2),
      border: MasonRGBA(hex: 0xFECACA)
    ),
    blue: MasonToneColors(
      ink: MasonRGBA(hex: 0x1D4ED8),
      background: MasonRGBA(hex: 0xEFF6FF),
      border: MasonRGBA(hex: 0xBFDBFE)
    ),
    avatarMineralAccents: [
      MasonRGBA(hex: 0x3B82F6),
      MasonRGBA(hex: 0x8B5CF6),
      MasonRGBA(hex: 0x10B981),
      MasonRGBA(hex: 0xD97706),
      MasonRGBA(hex: 0xE11D48),
    ]
  )
}
