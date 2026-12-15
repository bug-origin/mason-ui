import SwiftUI

/// Extruded architectural Alert slab with CNC-carved icon socket & localized dismiss action.
public struct MasonAlert: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages

  private let tone: MasonTone
  private let title: String
  private let description: String?
  private let onDismiss: (() -> Void)?
  @State private var light: MasonLightVector = .restTop

  public init(
    tone: MasonTone = .neutral,
    title: String,
    description: String? = nil,
    onDismiss: (() -> Void)? = nil
  ) {
    self.tone = tone
    self.title = title
    self.description = description
    self.onDismiss = onDismiss
  }

  private var iconName: String {
    switch tone {
    case .emerald: "checkmark.circle.fill"
    case .amber: "exclamationmark.triangle.fill"
    case .rose: "xmark.octagon.fill"
    case .lavender: "sparkles"
    case .blue, .neutral, .stone: "info.circle.fill"
    }
  }

  public var body: some View {
    let toneColor = palette.toneColors(for: tone)

    HStack(alignment: .top, spacing: 12) {
      ZStack {
        MasonBevelBackground(
          carve: 1.0,
          light: .restBottom,
          cornerRadius: 9,
          palette: palette
        )
        .frame(width: 30, height: 30)

        Image(systemName: iconName)
          .font(.system(size: 13.5, weight: .semibold))
          .foregroundStyle(toneColor.ink.color)
      }

      VStack(alignment: .leading, spacing: 3) {
        Text(title)
          .font(.system(size: 13, weight: .semibold))
          .foregroundStyle(palette.ink.color)
        if let description {
          Text(description)
            .font(.system(size: 12))
            .foregroundStyle(palette.muted.color)
            .fixedSize(horizontal: false, vertical: true)
        }
      }

      Spacer(minLength: 8)

      if let onDismiss {
        Button {
          MasonHaptics.trigger(.tap)
          onDismiss()
        } label: {
          Image(systemName: "xmark")
            .font(.system(size: 11, weight: .semibold))
            .foregroundStyle(palette.muted.color)
            .frame(width: 24, height: 24)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(messages.alertDismiss)
      }
    }
    .padding(13)
    .background {
      ZStack(alignment: .topLeading) {
        MasonBevelBackground(
          carve: 0,
          light: light,
          cornerRadius: MasonRadius.lg,
          palette: palette
        )
        RadialGradient(
          colors: [toneColor.ink.color.opacity(0.18), .clear],
          center: .topLeading,
          startRadius: 2,
          endRadius: 88
        )
        .clipShape(RoundedRectangle(cornerRadius: MasonRadius.lg, style: .continuous))
        .allowsHitTesting(false)
      }
    }
    .masonDirectionalLight($light, restEdge: .top)
  }
}

/// Compact semantic pill badge.
public struct MasonBadge: View {
  @Environment(\.masonPalette) private var palette
  private let text: String
  private let tone: MasonTone
  private let showDot: Bool

  public init(_ text: String, tone: MasonTone = .neutral, showDot: Bool = false) {
    self.text = text
    self.tone = tone
    self.showDot = showDot
  }

  public var body: some View {
    let colors = palette.toneColors(for: tone)
    HStack(spacing: 5) {
      if showDot {
        Circle()
          .fill(colors.ink.color)
          .frame(width: 6, height: 6)
      }
      Text(text)
        .font(.system(size: 11, weight: .semibold))
    }
    .foregroundStyle(colors.ink.color)
    .padding(.horizontal, 8)
    .padding(.vertical, 3.5)
    .background(
      Capsule()
        .fill(colors.background.color)
        .overlay(Capsule().strokeBorder(colors.border.color, lineWidth: 1))
    )
  }
}

/// Live presence beacon dot (online / working / thinking / error / offline).
public enum MasonBeaconStatus: String, CaseIterable, Hashable, Sendable {
  case online
  case working
  case thinking
  case error
  case offline
}

public struct MasonStatusBeacon: View {
  @Environment(\.masonPalette) private var palette
  private let status: MasonBeaconStatus
  private let label: String?

  public init(status: MasonBeaconStatus, label: String? = nil) {
    self.status = status
    self.label = label
  }

  private var dotColor: Color {
    switch status {
    case .online: palette.emeraldBeacon.color
    case .working: palette.amber.ink.color
    case .thinking: palette.blue.ink.color
    case .error: palette.rose.ink.color
    case .offline: palette.muted.color
    }
  }

  public var body: some View {
    HStack(spacing: 6) {
      Circle()
        .fill(dotColor)
        .frame(width: 7.5, height: 7.5)
        .shadow(color: status == .offline ? .clear : dotColor.opacity(0.6), radius: 4)
      if let label {
        Text(label)
          .font(.system(size: 12, weight: .medium))
          .foregroundStyle(palette.body.color)
      }
    }
  }
}

/// Member descriptor for `MasonAvatar` & `MasonAvatarGroup`.
public struct MasonAvatarMember: Identifiable, Hashable, Sendable {
  public let id: String
  public let name: String
  public let status: MasonBeaconStatus?

  public init(id: String, name: String, status: MasonBeaconStatus? = nil) {
    self.id = id
    self.name = name
    self.status = status
  }

  public var monogram: String {
    let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !trimmed.isEmpty else { return "?" }
    if trimmed.unicodeScalars.contains(where: { $0.value >= 0x4E00 && $0.value <= 0x9FFF }) {
      return String(trimmed.prefix(2))
    }
    let parts = trimmed.split(separator: " ")
    if parts.count >= 2, let first = parts.first?.first, let last = parts.last?.first {
      return "\(first)\(last)".uppercased()
    }
    return String(trimmed.prefix(2)).uppercased()
  }
}

/// Architectural 1.5pt beveled stone avatar tile with inlaid mineral accent spline & 360° light.
public struct MasonAvatar: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages

  public enum Size: CGFloat, Sendable {
    case sm = 28
    case md = 36
    case lg = 44

    var radius: CGFloat {
      switch self {
      case .sm: 8
      case .md: 10
      case .lg: 12
      }
    }

    var fontSize: CGFloat {
      switch self {
      case .sm: 10.5
      case .md: 12
      case .lg: 14
      }
    }
  }

  private let name: String
  private let size: Size
  private let status: MasonBeaconStatus?
  @State private var light: MasonLightVector = .restTop

  public init(name: String, size: Size = .md, status: MasonBeaconStatus? = nil) {
    self.name = name
    self.size = size
    self.status = status
  }

  public var body: some View {
    let member = MasonAvatarMember(id: name, name: name, status: status)
    let accent = palette.avatarAccent(for: name).color

    ZStack(alignment: .bottom) {
      Text(member.monogram)
        .font(.system(size: size.fontSize, weight: .semibold))
        .foregroundStyle(palette.ink.color)
        .frame(width: size.rawValue, height: size.rawValue)
        .masonExtruded(cornerRadius: size.radius, light: light)

      // Inlaid mineral accent spline along bottom chamfer
      Capsule()
        .fill(accent.opacity(light.isActive ? 1.0 : 0.78))
        .frame(width: light.isActive ? size.rawValue * 0.42 : size.rawValue * 0.28, height: 2)
        .shadow(color: light.isActive ? accent.opacity(0.55) : .clear, radius: 4)
        .padding(.bottom, 3.5)
        .animation(MasonMotion.ceramic, value: light.isActive)
    }
    .overlay(alignment: .bottomTrailing) {
      if let status {
        Circle()
          .fill(
            status == .online
              ? palette.emeraldBeacon.color
              : (status == .working ? palette.amber.ink.color : palette.muted.color)
          )
          .frame(width: 8, height: 8)
          .overlay(Circle().stroke(palette.canvas.color, lineWidth: 1.6))
          .offset(x: 2, y: 2)
      }
    }
    .masonDirectionalLight($light, restEdge: .top)
    .accessibilityLabel(name.isEmpty ? messages.avatarDefaultLabel : name)
  }
}

/// CNC-carved mineral dock seating beveled stone avatar tiles + extruded `+N` overflow keycap popover.
public struct MasonAvatarGroup: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages

  private let members: [MasonAvatarMember]
  private let maxVisible: Int
  private let size: MasonAvatar.Size
  @State private var showOverflow = false
  @State private var dockLight: MasonLightVector = .restBottom
  @State private var overflowLight: MasonLightVector = .restTop

  public init(
    members: [MasonAvatarMember],
    maxVisible: Int = 3,
    size: MasonAvatar.Size = .md
  ) {
    self.members = members
    self.maxVisible = max(0, maxVisible)
    self.size = size
  }

  public var body: some View {
    let visible = Array(members.prefix(maxVisible))
    let hidden = Array(members.dropFirst(maxVisible))

    HStack(spacing: 5) {
      ForEach(visible) { member in
        MasonAvatar(name: member.name, size: size, status: member.status)
      }

      if !hidden.isEmpty {
        Button {
          MasonHaptics.trigger(.tap)
          showOverflow.toggle()
        } label: {
          Text("+\(hidden.count)")
            .font(.system(size: size.fontSize, weight: .semibold, design: .monospaced))
            .monospacedDigit()
            .foregroundStyle(showOverflow ? palette.emerald.ink.color : palette.ink.color)
            .padding(.horizontal, 7)
            .frame(minWidth: size.rawValue)
            .frame(height: size.rawValue)
            .masonDepthMorph(
              carve: showOverflow ? 1.0 : 0.0,
              cornerRadius: size.radius,
              light: overflowLight
            )
        }
        .buttonStyle(.plain)
        .masonDirectionalLight($overflowLight, restEdge: .top)
        .accessibilityLabel(messages.avatarOverflowLabel(count: hidden.count))
        .popover(isPresented: $showOverflow, arrowEdge: .bottom) {
          VStack(alignment: .leading, spacing: 6) {
            Text(messages.avatarOverflowLabel(count: hidden.count))
              .font(.system(size: 11.5, weight: .semibold))
              .foregroundStyle(palette.muted.color)
              .padding(.horizontal, 6)
            ForEach(hidden) { member in
              HStack(spacing: 9) {
                MasonAvatar(name: member.name, size: .sm, status: member.status)
                Text(member.name)
                  .font(.system(size: 12.5, weight: .medium))
                  .foregroundStyle(palette.ink.color)
                Spacer(minLength: 10)
              }
              .padding(.horizontal, 6)
              .padding(.vertical, 3)
            }
          }
          .padding(10)
          .frame(minWidth: 168)
          .masonExtruded(cornerRadius: MasonRadius.lg, isElevatedSheet: true)
          .padding(4)
          .presentationCompactAdaptation(.popover)
        }
      }
    }
    .padding(4)
    .masonCarved(cornerRadius: size.radius + 4, light: dockLight)
    .masonDirectionalLight($dockLight, restEdge: .bottom)
  }
}

/// Carved recessed linear progress bar with finite/bounds clamping and spring fill.
public struct MasonProgressBar: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages

  private let label: String?
  private let value: Double
  private let range: ClosedRange<Double>
  private let tone: MasonTone

  public init(
    label: String? = nil,
    value: Double,
    in range: ClosedRange<Double> = 0...100,
    tone: MasonTone = .emerald
  ) {
    self.label = label
    self.value = value
    self.range = range
    self.tone = tone
  }

  public nonisolated static func normalizedRatio(value: Double, in range: ClosedRange<Double>) -> Double {
    let span = range.upperBound - range.lowerBound
    guard span > 0, value.isFinite else { return 0 }
    return min(max((value - range.lowerBound) / span, 0), 1)
  }

  public var body: some View {
    let ratio = Self.normalizedRatio(value: value, in: range)
    let percent = Int((ratio * 100).rounded())
    let fillColor = palette.toneColors(for: tone).ink.color

    VStack(alignment: .leading, spacing: 6) {
      if let label {
        HStack {
          Text(label)
            .font(.system(size: 12, weight: .semibold))
            .foregroundStyle(palette.body.color)
          Spacer()
          Text("\(percent)%")
            .font(.system(size: 11.5, weight: .semibold, design: .monospaced))
            .monospacedDigit()
            .foregroundStyle(palette.muted.color)
        }
      }

      GeometryReader { proxy in
        ZStack(alignment: .leading) {
          Capsule()
            .fill(
              LinearGradient(
                colors: [palette.carved.faceDark.color, palette.carved.faceLit.color],
                startPoint: .top,
                endPoint: .bottom
              )
            )
            .overlay(Capsule().strokeBorder(palette.carved.lipLo.color, lineWidth: 1))

          Capsule()
            .fill(fillColor)
            .frame(width: max(0, proxy.size.width * CGFloat(ratio)))
            .animation(MasonMotion.stone, value: ratio)
        }
      }
      .frame(height: 8)
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label ?? messages.progressDefaultLabel)
    .accessibilityValue("\(percent)%")
  }
}

/// Circular machined mineral progress dial.
public struct MasonProgressCircle: View {
  @Environment(\.masonPalette) private var palette
  private let value: Double
  private let range: ClosedRange<Double>
  private let diameter: CGFloat
  private let tone: MasonTone

  public init(
    value: Double,
    in range: ClosedRange<Double> = 0...100,
    diameter: CGFloat = 52,
    tone: MasonTone = .emerald
  ) {
    self.value = value
    self.range = range
    self.diameter = diameter
    self.tone = tone
  }

  public var body: some View {
    let ratio = MasonProgressBar.normalizedRatio(value: value, in: range)
    let percent = Int((ratio * 100).rounded())
    let accent = palette.toneColors(for: tone).ink.color

    ZStack {
      Circle()
        .stroke(palette.carved.faceDark.color, lineWidth: 5)
      Circle()
        .trim(from: 0, to: CGFloat(ratio))
        .stroke(accent, style: StrokeStyle(lineWidth: 5, lineCap: .round))
        .rotationEffect(.degrees(-90))
        .animation(MasonMotion.stone, value: ratio)
      Text("\(percent)%")
        .font(.system(size: max(10, diameter * 0.22), weight: .semibold, design: .monospaced))
        .monospacedDigit()
        .foregroundStyle(palette.ink.color)
    }
    .frame(width: diameter, height: diameter)
  }
}

/// Minimal compositor-friendly rotating spinner.
public struct MasonSpinner: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  public enum Tone: Sendable {
    case emerald
    case current
  }

  private let size: CGFloat
  private let tone: Tone
  @State private var spinning = false

  public init(size: CGFloat = 18, tone: Tone = .emerald) {
    self.size = size
    self.tone = tone
  }

  public var body: some View {
    ZStack {
      Circle()
        .stroke(
          (tone == .emerald ? palette.emeraldBeacon.color : Color.primary).opacity(0.22),
          lineWidth: 2.2
        )
      Circle()
        .trim(from: 0, to: 0.28)
        .stroke(
          tone == .emerald ? palette.emeraldBeacon.color : Color.primary,
          style: StrokeStyle(lineWidth: 2.2, lineCap: .round)
        )
        .rotationEffect(.degrees(spinning ? 360 : 0))
        .animation(
          reduceMotion ? nil : .linear(duration: 0.85).repeatForever(autoreverses: false),
          value: spinning
        )
    }
    .frame(width: size, height: size)
    .onAppear { spinning = true }
    .accessibilityLabel(messages.spinnerDefaultLabel)
  }
}

/// Subtle shimmer skeleton placeholder respecting `accessibilityReduceMotion`.
public struct MasonSkeleton: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  private let height: CGFloat
  private let cornerRadius: CGFloat
  @State private var pulsing = false

  public init(height: CGFloat = 14, cornerRadius: CGFloat = 6) {
    self.height = height
    self.cornerRadius = cornerRadius
  }

  public var body: some View {
    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
      .fill(palette.carved.faceMid.color)
      .opacity(pulsing ? 0.52 : 0.92)
      .frame(height: height)
      .onAppear {
        guard !reduceMotion else { return }
        withAnimation(.easeInOut(duration: 1.05).repeatForever(autoreverses: true)) {
          pulsing = true
        }
      }
      .accessibilityHidden(true)
  }
}

/// Selectable & removable tag chip group with carved <-> extruded morph.
public struct MasonTagItem: Identifiable, Hashable, Sendable {
  public let id: String
  public let label: String

  public init(id: String, label: String) {
    self.id = id
    self.label = label
  }
}

public struct MasonTagGroup: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  private let items: [MasonTagItem]
  @Binding private var selectedIDs: Set<String>
  private let onRemove: ((String) -> Void)?

  public init(
    items: [MasonTagItem],
    selectedIDs: Binding<Set<String>>,
    onRemove: ((String) -> Void)? = nil
  ) {
    self.items = items
    self._selectedIDs = selectedIDs
    self.onRemove = onRemove
  }

  public var body: some View {
    MasonCluster(spacing: 7, lineSpacing: 7) {
      ForEach(items) { item in
        let isSelected = selectedIDs.contains(item.id)
        HStack(spacing: 4) {
          Button {
            MasonHaptics.trigger(.detent)
            withAnimation(MasonMotion.resolved(MasonMotion.depthMorph, reducedMotion: reduceMotion)) {
              if isSelected {
                selectedIDs.remove(item.id)
              } else {
                selectedIDs.insert(item.id)
              }
            }
          } label: {
            Text(item.label)
              .font(.system(size: 12, weight: isSelected ? .semibold : .medium))
              .foregroundStyle(isSelected ? palette.activePill.ink.color : palette.body.color)
              .padding(.leading, 10)
              .padding(.trailing, onRemove == nil ? 10 : 4)
              .frame(height: 28)
          }
          .buttonStyle(.plain)

          if let onRemove {
            Button {
              onRemove(item.id)
            } label: {
              Image(systemName: "xmark")
                .font(.system(size: 9.5, weight: .bold))
                .foregroundStyle((isSelected ? palette.activePill.ink.color : palette.muted.color).opacity(0.75))
                .frame(width: 22, height: 22)
            }
            .buttonStyle(.plain)
            .padding(.trailing, 3)
            .accessibilityLabel(messages.tagRemoveLabel(item.label))
          }
        }
        .masonDepthMorph(
          carve: isSelected ? 0.0 : 1.0,
          role: isSelected ? .activePill : .secondary,
          cornerRadius: MasonRadius.sm
        )
      }
    }
  }
}

/// Tactile miniature keyboard keycap badge (`⌘`, `K`, `ESC`).
public struct MasonKbd: View {
  @Environment(\.masonPalette) private var palette
  private let key: String

  public init(_ key: String) {
    self.key = key
  }

  public var body: some View {
    Text(key)
      .font(.system(size: 11, weight: .semibold, design: .monospaced))
      .foregroundStyle(palette.ink.color)
      .padding(.horizontal, 6.5)
      .frame(minWidth: 22, minHeight: 22)
      .masonExtruded(cornerRadius: 6)
  }
}

/// Architectural empty state with carved stone emblem socket & optional CTA.
public struct MasonEmptyState<Action: View>: View {
  @Environment(\.masonPalette) private var palette
  private let systemImage: String
  private let title: String
  private let description: String?
  private let action: Action

  public init(
    systemImage: String = "cube.transparent",
    title: String,
    description: String? = nil,
    @ViewBuilder action: () -> Action = { EmptyView() }
  ) {
    self.systemImage = systemImage
    self.title = title
    self.description = description
    self.action = action()
  }

  public var body: some View {
    VStack(spacing: 10) {
      ZStack {
        MasonBevelBackground(carve: 1.0, light: .restBottom, cornerRadius: 12, palette: palette)
          .frame(width: 44, height: 44)
        Image(systemName: systemImage)
          .font(.system(size: 18, weight: .medium))
          .foregroundStyle(palette.muted.color)
      }
      Text(title)
        .font(.system(size: 14, weight: .semibold))
        .foregroundStyle(palette.ink.color)
      if let description {
        Text(description)
          .font(.system(size: 12))
          .foregroundStyle(palette.muted.color)
          .multilineTextAlignment(.center)
          .frame(maxWidth: 320)
      }
      action
        .padding(.top, 4)
    }
    .padding(24)
    .frame(maxWidth: .infinity)
  }
}
