import SwiftUI

/// Visual variant for `MasonButton` & `MasonIconButton`.
public enum MasonButtonVariant: String, CaseIterable, Hashable, Sendable {
  case primary
  case secondary
  case stone
  case outline
  case ghost
  case danger
  case dangerSoft
}

/// Architectural tactile button with 1.5pt extruded bevel, 360° directional studio light,
/// and smooth extruded -> carved press depression morph.
public struct MasonButton<Label: View>: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonControlSize) private var envSize
  @Environment(\.isEnabled) private var isEnabled

  private let variant: MasonButtonVariant
  private let size: MasonControlSize?
  private let isPending: Bool
  private let isFullWidth: Bool
  private let action: () -> Void
  private let label: Label

  @State private var light: MasonLightVector = .restTop

  public init(
    variant: MasonButtonVariant = .secondary,
    size: MasonControlSize? = nil,
    isPending: Bool = false,
    isFullWidth: Bool = false,
    action: @escaping () -> Void,
    @ViewBuilder label: () -> Label
  ) {
    self.variant = variant
    self.size = size
    self.isPending = isPending
    self.isFullWidth = isFullWidth
    self.action = action
    self.label = label()
  }

  public var body: some View {
    let resolvedSize = size ?? envSize
    let effectiveEnabled = isEnabled && !isPending

    Button {
      MasonHaptics.trigger(variant == .primary ? .commit : .tap)
      action()
    } label: {
      HStack(spacing: 7) {
        if isPending {
          MasonSpinner(size: resolvedSize == .sm ? 13 : 15, tone: .current)
        }
        label
      }
      .font(.system(size: resolvedSize.fontSize, weight: .semibold))
      .lineLimit(1)
      .padding(.horizontal, resolvedSize.horizontalPadding)
      .frame(minHeight: resolvedSize.height)
      .frame(maxWidth: isFullWidth ? .infinity : nil)
    }
    .buttonStyle(
      MasonButtonStyle(
        variant: variant,
        cornerRadius: resolvedSize.cornerRadius,
        light: light,
        palette: palette,
        isEnabled: effectiveEnabled
      )
    )
    .disabled(!effectiveEnabled)
    .masonDirectionalLight($light, restEdge: .top, isEnabled: effectiveEnabled)
  }
}

public extension MasonButton where Label == Text {
  init(
    _ title: String,
    variant: MasonButtonVariant = .secondary,
    size: MasonControlSize? = nil,
    isPending: Bool = false,
    isFullWidth: Bool = false,
    action: @escaping () -> Void
  ) {
    self.init(
      variant: variant,
      size: size,
      isPending: isPending,
      isFullWidth: isFullWidth,
      action: action,
      label: { Text(title) }
    )
  }
}

/// Square icon-only tactile stone keycap button with mandatory accessibility label.
public struct MasonIconButton: View {
  @Environment(\.masonControlSize) private var envSize
  private let systemImage: String
  private let label: String
  private let variant: MasonButtonVariant
  private let size: MasonControlSize?
  private let isPending: Bool
  private let action: () -> Void

  public init(
    systemImage: String,
    label: String,
    variant: MasonButtonVariant = .secondary,
    size: MasonControlSize? = nil,
    isPending: Bool = false,
    action: @escaping () -> Void
  ) {
    self.systemImage = systemImage
    self.label = label
    self.variant = variant
    self.size = size
    self.isPending = isPending
    self.action = action
  }

  public var body: some View {
    let resolvedSize = size ?? envSize
    MasonButton(variant: variant, size: resolvedSize, isPending: isPending, action: action) {
      Image(systemName: systemImage)
        .font(.system(size: resolvedSize == .sm ? 13 : 15, weight: .medium))
        .frame(width: resolvedSize.height - resolvedSize.horizontalPadding * 2 + 12)
    }
    .frame(width: resolvedSize.height, height: resolvedSize.height)
    .accessibilityLabel(label)
  }
}

private struct MasonButtonStyle: ButtonStyle {
  let variant: MasonButtonVariant
  let cornerRadius: CGFloat
  let light: MasonLightVector
  let palette: MasonPalette
  let isEnabled: Bool

  func makeBody(configuration: Configuration) -> some View {
    let pressed = configuration.isPressed && isEnabled
    let inkColor = resolvedInkColor

    configuration.label
      .foregroundStyle(inkColor)
      .background {
        backgroundSurface(pressed: pressed)
      }
      .scaleEffect(pressed ? 0.974 : 1.0)
      .opacity(isEnabled ? 1.0 : 0.48)
      .animation(pressed ? MasonMotion.pressIn : MasonMotion.depthMorph, value: pressed)
  }

  private var resolvedInkColor: Color {
    switch variant {
    case .primary: palette.primary.ink.color
    case .secondary, .stone: palette.extruded.ink.color
    case .outline, .ghost: palette.ink.color
    case .danger, .dangerSoft: palette.danger.ink.color
    }
  }

  @ViewBuilder
  private func backgroundSurface(pressed: Bool) -> some View {
    let shape = RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
    switch variant {
    case .primary:
      MasonBevelBackground(
        carve: pressed ? 0.42 : 0.0,
        light: light,
        role: .primary,
        cornerRadius: cornerRadius,
        palette: palette
      )
    case .secondary, .stone:
      MasonBevelBackground(
        carve: pressed ? 1.0 : 0.0,
        light: light,
        role: .secondary,
        cornerRadius: cornerRadius,
        palette: palette
      )
    case .danger, .dangerSoft:
      MasonBevelBackground(
        carve: pressed ? 0.85 : 0.0,
        light: light,
        role: .danger,
        cornerRadius: cornerRadius,
        palette: palette
      )
    case .outline:
      ZStack {
        if pressed {
          MasonBevelBackground(
            carve: 1.0,
            light: light,
            role: .secondary,
            cornerRadius: cornerRadius,
            palette: palette
          )
        } else {
          shape
            .fill(light.isActive ? palette.hoverWash.color : Color.clear)
            .overlay(shape.strokeBorder(palette.borderStrong.color, lineWidth: 1.2))
        }
      }
    case .ghost:
      shape
        .fill(
          pressed
            ? palette.hoverWash.color.opacity(1.6)
            : (light.isActive ? palette.hoverWash.color : Color.clear)
        )
    }
  }
}

/// Tactile press-and-hold destructive/commit confirmation button with continuous emerald progress sweep.
public struct MasonHoldButton: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.masonControlSize) private var envSize
  @Environment(\.isEnabled) private var isEnabled

  private let title: String
  private let systemImage: String?
  private let duration: TimeInterval
  private let tone: MasonTone
  private let size: MasonControlSize?
  private let onCommit: () -> Void

  @State private var light: MasonLightVector = .restTop
  @State private var isHolding = false
  @State private var progress: CGFloat = 0
  @State private var committed = false
  @State private var holdTask: Task<Void, Never>?

  public init(
    _ title: String,
    systemImage: String? = "lock.fill",
    duration: TimeInterval = 0.85,
    tone: MasonTone = .emerald,
    size: MasonControlSize? = nil,
    onCommit: @escaping () -> Void
  ) {
    self.title = title
    self.systemImage = systemImage
    self.duration = max(0.25, duration)
    self.tone = tone
    self.size = size
    self.onCommit = onCommit
  }

  public var body: some View {
    let resolvedSize = size ?? envSize
    let shape = RoundedRectangle(cornerRadius: resolvedSize.cornerRadius, style: .continuous)
    let fillTint = palette.toneColors(for: tone).ink.color

    HStack(spacing: 7) {
      if committed {
        Image(systemName: "checkmark.circle.fill")
          .font(.system(size: 13.5, weight: .semibold))
          .foregroundStyle(palette.emerald.ink.color)
      } else if let systemImage {
        Image(systemName: systemImage)
          .font(.system(size: 12.5, weight: .semibold))
      }
      Text(committed ? messages.holdConfirmed : title)
        .font(.system(size: resolvedSize.fontSize, weight: .semibold))
    }
    .foregroundStyle(palette.ink.color)
    .padding(.horizontal, resolvedSize.horizontalPadding + 2)
    .frame(minHeight: resolvedSize.height)
    .background {
      ZStack(alignment: .leading) {
        MasonBevelBackground(
          carve: isHolding ? 0.92 : 0.0,
          light: light,
          role: tone == .rose ? .danger : .secondary,
          cornerRadius: resolvedSize.cornerRadius,
          palette: palette
        )
        GeometryReader { proxy in
          Rectangle()
            .fill(fillTint.opacity(0.24))
            .frame(width: proxy.size.width * progress)
        }
        .clipShape(shape)
        .padding(1.5)
        .allowsHitTesting(false)
      }
    }
    .scaleEffect(isHolding ? 0.98 : 1.0)
    .opacity(isEnabled ? 1.0 : 0.48)
    .contentShape(shape)
    .gesture(
      DragGesture(minimumDistance: 0)
        .onChanged { _ in
          guard isEnabled, !isHolding else { return }
          startHold()
        }
        .onEnded { _ in
          cancelHold()
        }
    )
    .animation(MasonMotion.depthMorph, value: isHolding)
    .masonDirectionalLight($light, restEdge: .top, isEnabled: isEnabled)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(title)
    .accessibilityAddTraits(.isButton)
  }

  private func startHold() {
    committed = false
    isHolding = true
    MasonHaptics.trigger(.tap)
    let totalDuration = duration
    holdTask?.cancel()
    holdTask = Task {
      let start = ContinuousClock.now
      while !Task.isCancelled {
        let elapsed = start.duration(to: .now)
        let seconds = Double(elapsed.components.seconds) + Double(elapsed.components.attoseconds) / 1e18
        let frac = min(max(seconds / totalDuration, 0), 1)
        progress = CGFloat(frac)
        if frac >= 1.0 {
          committed = true
          isHolding = false
          MasonHaptics.trigger(.commit)
          onCommit()
          try? await Task.sleep(for: .milliseconds(900))
          if !Task.isCancelled {
            withAnimation(MasonMotion.stone) {
              committed = false
              progress = 0
            }
          }
          return
        }
        try? await Task.sleep(for: .milliseconds(16))
      }
    }
  }

  private func cancelHold() {
    guard isHolding else { return }
    holdTask?.cancel()
    holdTask = nil
    isHolding = false
    withAnimation(MasonMotion.ceramic) {
      progress = 0
    }
  }
}
