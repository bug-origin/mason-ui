import SwiftUI

/// Tactile carved-track emerald Switch with extruded ceramic/stone thumb.
public struct MasonSwitch: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.isEnabled) private var isEnabled

  private let label: String
  private let description: String?
  @Binding private var isOn: Bool

  public init(
    _ label: String,
    description: String? = nil,
    isOn: Binding<Bool>
  ) {
    self.label = label
    self.description = description
    self._isOn = isOn
  }

  public var body: some View {
    Button {
      guard isEnabled else { return }
      MasonHaptics.trigger(.detent)
      withAnimation(MasonMotion.resolved(MasonMotion.pill, reducedMotion: reduceMotion)) {
        isOn.toggle()
      }
    } label: {
      HStack(alignment: .center, spacing: 12) {
        VStack(alignment: .leading, spacing: 2) {
          Text(label)
            .font(.system(size: 13, weight: .medium))
            .foregroundStyle(palette.ink.color)
          if let description {
            Text(description)
              .font(.system(size: 11.5))
              .foregroundStyle(palette.muted.color)
          }
        }
        Spacer(minLength: 10)
        ZStack(alignment: isOn ? .trailing : .leading) {
          Capsule()
            .fill(
              isOn
                ? LinearGradient(
                    colors: [Color(masonHex: 0x076D4F), Color(masonHex: 0x14B885)],
                    startPoint: .top,
                    endPoint: .bottom
                  )
                : LinearGradient(
                    colors: [palette.carved.faceDark.color, palette.carved.faceLit.color],
                    startPoint: .top,
                    endPoint: .bottom
                  )
            )
            .overlay(
              Capsule()
                .strokeBorder(
                  isOn ? palette.emerald.border.color : palette.carved.lipLo.color,
                  lineWidth: 1.2
                )
            )
            .shadow(color: palette.carved.innerDeep.color, radius: 3, x: 0, y: 1.5)
            .frame(width: 42, height: 24)

          Circle()
            .fill(
              LinearGradient(
                colors: [Color(masonHex: 0xFFFFFF), Color(masonHex: 0xDCE0E6)],
                startPoint: .top,
                endPoint: .bottom
              )
            )
            .shadow(color: Color.black.opacity(0.32), radius: 2.5, x: 0, y: 1.5)
            .frame(width: 18, height: 18)
            .padding(3)
        }
      }
      .opacity(isEnabled ? 1.0 : 0.48)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label)
    .accessibilityValue(isOn ? "On" : "Off")
    .accessibilityAddTraits(.isButton)
  }
}

/// Carved stone socket Checkbox with emerald mineral jewel checkmark.
public struct MasonCheckbox: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.isEnabled) private var isEnabled

  private let label: String
  private let description: String?
  @Binding private var isChecked: Bool

  public init(
    _ label: String,
    description: String? = nil,
    isChecked: Binding<Bool>
  ) {
    self.label = label
    self.description = description
    self._isChecked = isChecked
  }

  public var body: some View {
    Button {
      guard isEnabled else { return }
      MasonHaptics.trigger(.detent)
      withAnimation(MasonMotion.resolved(MasonMotion.ceramic, reducedMotion: reduceMotion)) {
        isChecked.toggle()
      }
    } label: {
      HStack(alignment: .center, spacing: 10) {
        ZStack {
          MasonBevelBackground(
            carve: 1.0,
            light: .restBottom,
            cornerRadius: 6,
            palette: palette
          )
          .frame(width: 20, height: 20)

          if isChecked {
            RoundedRectangle(cornerRadius: 4.5, style: .continuous)
              .fill(
                LinearGradient(
                  colors: [Color(masonHex: 0x16C28E), Color(masonHex: 0x0A8761)],
                  startPoint: .top,
                  endPoint: .bottom
                )
              )
              .frame(width: 15, height: 15)
              .overlay {
                Image(systemName: "checkmark")
                  .font(.system(size: 9.5, weight: .bold))
                  .foregroundStyle(.white)
              }
              .transition(.scale(scale: 0.72).combined(with: .opacity))
          }
        }

        VStack(alignment: .leading, spacing: 2) {
          Text(label)
            .font(.system(size: 13, weight: .medium))
            .foregroundStyle(palette.ink.color)
          if let description {
            Text(description)
              .font(.system(size: 11.5))
              .foregroundStyle(palette.muted.color)
          }
        }
      }
      .opacity(isEnabled ? 1.0 : 0.48)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
  }
}

/// Option item for `MasonRadioGroup`.
public struct MasonRadioOption<Value: Hashable & Sendable>: Identifiable, Hashable, Sendable {
  public let value: Value
  public let label: String
  public let description: String?

  public var id: Value { value }

  public init(value: Value, label: String, description: String? = nil) {
    self.value = value
    self.label = label
    self.description = description
  }
}

/// Carved recessed radio jewel group.
public struct MasonRadioGroup<Value: Hashable & Sendable>: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  private let label: String?
  private let options: [MasonRadioOption<Value>]
  @Binding private var selection: Value

  public init(
    label: String? = nil,
    options: [MasonRadioOption<Value>],
    selection: Binding<Value>
  ) {
    self.label = label
    self.options = options
    self._selection = selection
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 8) {
      if let label {
        Text(label)
          .font(.system(size: 12, weight: .semibold))
          .foregroundStyle(palette.body.color)
      }

      VStack(alignment: .leading, spacing: 8) {
        ForEach(options) { option in
          let selected = option.value == selection
          Button {
            MasonHaptics.trigger(.detent)
            withAnimation(MasonMotion.resolved(MasonMotion.ceramic, reducedMotion: reduceMotion)) {
              selection = option.value
            }
          } label: {
            HStack(spacing: 10) {
              ZStack {
                Circle()
                  .fill(
                    LinearGradient(
                      colors: [palette.carved.faceDark.color, palette.carved.faceLit.color],
                      startPoint: .top,
                      endPoint: .bottom
                    )
                  )
                  .overlay(Circle().strokeBorder(palette.carved.lipLo.color, lineWidth: 1.2))
                  .frame(width: 20, height: 20)

                if selected {
                  Circle()
                    .fill(palette.emeraldBeacon.color)
                    .shadow(color: palette.emeraldBeacon.color.opacity(0.65), radius: 4)
                    .frame(width: 8, height: 8)
                    .transition(.scale(scale: 0.5).combined(with: .opacity))
                }
              }

              VStack(alignment: .leading, spacing: 1) {
                Text(option.label)
                  .font(.system(size: 13, weight: .medium))
                  .foregroundStyle(palette.ink.color)
                if let description = option.description {
                  Text(description)
                    .font(.system(size: 11.5))
                    .foregroundStyle(palette.muted.color)
                }
              }
            }
            .contentShape(Rectangle())
          }
          .buttonStyle(.plain)
        }
      }
    }
  }
}

/// CNC-carved mineral slider trough with inlaid emerald track and extruded stone thumb.
public struct MasonSlider: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.isEnabled) private var isEnabled

  private let label: String?
  @Binding private var value: Double
  private let range: ClosedRange<Double>
  private let step: Double?
  private let formatValue: (Double) -> String

  @State private var isDragging = false

  public init(
    label: String? = nil,
    value: Binding<Double>,
    in range: ClosedRange<Double> = 0...100,
    step: Double? = nil,
    formatValue: @escaping (Double) -> String = { "\(Int($0.rounded()))%" }
  ) {
    self.label = label
    self._value = value
    self.range = range
    self.step = step
    self.formatValue = formatValue
  }

  private var ratio: CGFloat {
    let span = range.upperBound - range.lowerBound
    guard span > 0, value.isFinite else { return 0 }
    return CGFloat(min(max((value - range.lowerBound) / span, 0), 1))
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 8) {
      if let label {
        HStack {
          Text(label)
            .font(.system(size: 12, weight: .semibold))
            .foregroundStyle(palette.body.color)
          Spacer()
          Text(formatValue(Self.clamped(value, in: range)))
            .font(.system(size: 12, weight: .semibold, design: .monospaced))
            .monospacedDigit()
            .foregroundStyle(palette.muted.color)
        }
      }

      GeometryReader { proxy in
        let thumbDiameter: CGFloat = 20
        let trackWidth = max(1, proxy.size.width - thumbDiameter)
        let thumbX = ratio * trackWidth

        ZStack(alignment: .leading) {
          // Carved trough
          Capsule()
            .fill(
              LinearGradient(
                colors: [palette.carved.faceDark.color, palette.carved.faceLit.color],
                startPoint: .top,
                endPoint: .bottom
              )
            )
            .overlay(Capsule().strokeBorder(palette.carved.lipLo.color, lineWidth: 1))
            .frame(height: 8)

          // Emerald inlay fill
          Capsule()
            .fill(
              LinearGradient(
                colors: [Color(masonHex: 0x16C28E), Color(masonHex: 0x0A8761)],
                startPoint: .top,
                endPoint: .bottom
              )
            )
            .frame(width: max(8, thumbX + thumbDiameter * 0.5), height: 8)

          // Tactile extruded stone thumb
          Circle()
            .fill(
              LinearGradient(
                colors: [palette.extruded.faceTop.color, palette.extruded.faceBot.color],
                startPoint: .top,
                endPoint: .bottom
              )
            )
            .overlay(
              Circle()
                .strokeBorder(
                  LinearGradient(
                    colors: [palette.extruded.lipHi.color, palette.extruded.lipLo.color],
                    startPoint: .top,
                    endPoint: .bottom
                  ),
                  lineWidth: 1.5
                )
            )
            .shadow(color: palette.extruded.cast.color, radius: isDragging ? 5 : 3, x: 0, y: 2)
            .frame(width: thumbDiameter, height: thumbDiameter)
            .scaleEffect(isDragging ? 1.08 : 1.0)
            .offset(x: thumbX)
            .animation(MasonMotion.ceramic, value: isDragging)
        }
        .frame(height: 24)
        .contentShape(Rectangle())
        .gesture(
          DragGesture(minimumDistance: 0)
            .onChanged { drag in
              guard isEnabled else { return }
              isDragging = true
              let fraction = min(max((drag.location.x - thumbDiameter * 0.5) / trackWidth, 0), 1)
              var next = range.lowerBound + Double(fraction) * (range.upperBound - range.lowerBound)
              if let step, step > 0 {
                next = (next / step).rounded() * step
              }
              value = Self.clamped(next, in: range)
            }
            .onEnded { _ in
              isDragging = false
            }
        )
      }
      .frame(height: 24)
      .opacity(isEnabled ? 1.0 : 0.48)
    }
  }

  public nonisolated static func clamped(_ value: Double, in range: ClosedRange<Double>) -> Double {
    guard value.isFinite else { return range.lowerBound }
    return min(max(value, range.lowerBound), range.upperBound)
  }
}

/// Toggle button that smoothly morphs between extruded (unselected) and carved concave (selected).
public struct MasonToggleButton: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonControlSize) private var envSize
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  private let title: String
  private let systemImage: String?
  @Binding private var isSelected: Bool
  private let size: MasonControlSize?
  @State private var light: MasonLightVector = .restTop

  public init(
    _ title: String,
    systemImage: String? = nil,
    isSelected: Binding<Bool>,
    size: MasonControlSize? = nil
  ) {
    self.title = title
    self.systemImage = systemImage
    self._isSelected = isSelected
    self.size = size
  }

  public var body: some View {
    let resolvedSize = size ?? envSize

    Button {
      MasonHaptics.trigger(.detent)
      withAnimation(MasonMotion.resolved(MasonMotion.depthMorph, reducedMotion: reduceMotion)) {
        isSelected.toggle()
      }
    } label: {
      HStack(spacing: 6) {
        if let systemImage {
          Image(systemName: systemImage)
            .font(.system(size: 12.5, weight: .semibold))
        }
        Text(title)
          .font(.system(size: resolvedSize.fontSize, weight: .semibold))
      }
      .foregroundStyle(isSelected ? palette.emerald.ink.color : palette.ink.color)
      .padding(.horizontal, resolvedSize.horizontalPadding)
      .frame(height: resolvedSize.height)
      .masonDepthMorph(
        carve: isSelected ? 1.0 : 0.0,
        cornerRadius: resolvedSize.cornerRadius,
        light: light
      )
    }
    .buttonStyle(.plain)
    .masonDirectionalLight($light, restEdge: isSelected ? .bottom : .top)
  }
}

/// Reactive stone finish selector automatically listing built-in & registered custom stones.
public struct MasonStoneFinishSelector: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Binding private var selection: MasonStone
  private let catalog = MasonStoneCatalog.shared

  public init(selection: Binding<MasonStone>) {
    self._selection = selection
  }

  public var body: some View {
    HStack(spacing: 10) {
      ForEach(catalog.stones) { def in
        let active = selection == def.stone
        let displayLabel: String = switch def.stone {
        case .basalt: messages.stoneBasaltLabel
        case .limestone: messages.stoneLimestoneLabel
        default: def.label
        }
        let displayHint: String = switch def.stone {
        case .basalt: messages.stoneBasaltHint
        case .limestone: messages.stoneLimestoneHint
        default: def.hint
        }

        Button {
          MasonHaptics.trigger(.commit)
          withAnimation(MasonMotion.resolved(MasonMotion.stone, reducedMotion: reduceMotion)) {
            selection = def.stone
          }
        } label: {
          HStack(spacing: 10) {
            RoundedRectangle(cornerRadius: 8, style: .continuous)
              .fill(def.palette.canvas.color)
              .overlay(
                Circle()
                  .fill(def.palette.emeraldBeacon.color)
                  .frame(width: 6, height: 6)
              )
              .overlay(
                RoundedRectangle(cornerRadius: 8, style: .continuous)
                  .strokeBorder(def.palette.borderStrong.color, lineWidth: 1)
              )
              .frame(width: 28, height: 28)

            VStack(alignment: .leading, spacing: 2) {
              Text(displayLabel)
                .font(.system(size: 12.5, weight: .semibold))
                .foregroundStyle(palette.ink.color)
              if !displayHint.isEmpty {
                Text(displayHint)
                  .font(.system(size: 10.5))
                  .foregroundStyle(palette.muted.color)
                  .lineLimit(1)
              }
            }
            Spacer(minLength: 4)
          }
          .padding(.horizontal, 12)
          .padding(.vertical, 9)
          .masonDepthMorph(
            carve: active ? 1.0 : 0.0,
            cornerRadius: MasonRadius.md
          )
          .overlay {
            if active {
              RoundedRectangle(cornerRadius: MasonRadius.md, style: .continuous)
                .strokeBorder(palette.emerald.ink.color.opacity(0.65), lineWidth: 1.5)
            }
          }
        }
        .buttonStyle(.plain)
      }
    }
  }
}
