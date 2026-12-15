import SwiftUI
#if os(macOS)
import AppKit
#elseif os(iOS)
import UIKit
#endif

/// Rotary CNC-machined stone hardware dial with 270° angular sweep, engraved pointer mark, and drag control.
public struct MasonStoneKnob: View {
  @Environment(\.masonPalette) private var palette
  private let label: String
  @Binding private var value: Double
  private let range: ClosedRange<Double>
  private let unit: String
  private let diameter: CGFloat

  @State private var dragStartValue: Double?

  public init(
    label: String,
    value: Binding<Double>,
    in range: ClosedRange<Double> = 0...360,
    unit: String = "°",
    diameter: CGFloat = 76
  ) {
    self.label = label
    self._value = value
    self.range = range
    self.unit = unit
    self.diameter = diameter
  }

  private var ratio: Double {
    MasonProgressBar.normalizedRatio(value: value, in: range)
  }

  private var angleDegrees: Double {
    -135.0 + ratio * 270.0
  }

  public var body: some View {
    let clamped = MasonSlider.clamped(value, in: range)

    VStack(spacing: 8) {
      ZStack {
        // Outer carved bezel well
        Circle()
          .fill(
            LinearGradient(
              colors: [palette.carved.faceDark.color, palette.carved.faceLit.color],
              startPoint: .top,
              endPoint: .bottom
            )
          )
          .overlay(Circle().strokeBorder(palette.carved.lipLo.color, lineWidth: 1.4))
          .frame(width: diameter + 10, height: diameter + 10)

        // Subtle emerald progress arc
        Circle()
          .trim(from: 0, to: CGFloat(ratio * 0.75))
          .stroke(palette.emeraldBeacon.color.opacity(0.82), style: StrokeStyle(lineWidth: 2.5, lineCap: .round))
          .rotationEffect(.degrees(135))
          .frame(width: diameter + 4, height: diameter + 4)

        // Extruded rotary stone dial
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
          .shadow(color: palette.extruded.cast.color, radius: 5, x: 0, y: 3)
          .frame(width: diameter - 8, height: diameter - 8)
          .overlay {
            // Engraved luminous emerald needle
            Capsule()
              .fill(palette.emeraldBeacon.color)
              .shadow(color: palette.emeraldBeacon.color.opacity(0.75), radius: 3)
              .frame(width: 3, height: diameter * 0.22)
              .offset(y: -diameter * 0.22)
              .rotationEffect(.degrees(angleDegrees))
          }
      }
      .gesture(
        DragGesture(minimumDistance: 1)
          .onChanged { drag in
            if dragStartValue == nil {
              dragStartValue = clamped
            }
            let delta = Double(-drag.translation.height + drag.translation.width * 0.5) / 140.0
            let span = range.upperBound - range.lowerBound
            let next = (dragStartValue ?? clamped) + delta * span
            value = MasonSlider.clamped(next, in: range)
          }
          .onEnded { _ in
            dragStartValue = nil
            MasonHaptics.trigger(.detent)
          }
      )

      VStack(spacing: 1) {
        Text(label)
          .font(.system(size: 11.5, weight: .semibold))
          .foregroundStyle(palette.body.color)
        Text("\(Int(clamped.rounded()))\(unit)")
          .font(.system(size: 11.5, weight: .semibold, design: .monospaced))
          .monospacedDigit()
          .foregroundStyle(palette.muted.color)
      }
    }
  }
}

/// Recessed segmented hardware level meter with emerald -> amber -> rose mineral scale.
public struct MasonStoneMeter: View {
  @Environment(\.masonPalette) private var palette
  private let label: String
  private let value: Double
  private let segments: Int

  public init(label: String, value: Double, segments: Int = 14) {
    self.label = label
    self.value = value
    self.segments = max(4, segments)
  }

  public var body: some View {
    let ratio = MasonProgressBar.normalizedRatio(value: value, in: 0...100)
    let litCount = Int((ratio * Double(segments)).rounded())

    VStack(alignment: .leading, spacing: 6) {
      HStack {
        Text(label)
          .font(.system(size: 12, weight: .semibold))
          .foregroundStyle(palette.body.color)
        Spacer()
        Text("\(Int((ratio * 100).rounded()))%")
          .font(.system(size: 11.5, weight: .semibold, design: .monospaced))
          .monospacedDigit()
          .foregroundStyle(palette.muted.color)
      }

      HStack(spacing: 3.5) {
        ForEach(0..<segments, id: \.self) { index in
          let lit = index < litCount
          let segColor: Color = if index >= Int(Double(segments) * 0.82) {
            palette.rose.ink.color
          } else if index >= Int(Double(segments) * 0.62) {
            palette.amber.ink.color
          } else {
            palette.emeraldBeacon.color
          }

          RoundedRectangle(cornerRadius: 2.5, style: .continuous)
            .fill(lit ? segColor : palette.carved.faceDark.color)
            .shadow(color: lit ? segColor.opacity(0.45) : .clear, radius: 3)
            .frame(height: 12)
        }
      }
      .padding(5)
      .masonCarved(cornerRadius: 8)
    }
  }
}

/// Always-dark extruded volcanic obsidian code slab with line numbers and clipboard copy feedback.
public struct MasonCodeSlab: View {
  @Environment(\.masonMessages) private var messages
  private let title: String
  private let language: String?
  private let code: String
  private let showLineNumbers: Bool

  @State private var copied = false
  @State private var light: MasonLightVector = .restTop
  @State private var copyTask: Task<Void, Never>?

  public init(
    title: String = "Snippet",
    language: String? = nil,
    code: String,
    showLineNumbers: Bool = true
  ) {
    self.title = title
    self.language = language
    self.code = code
    self.showLineNumbers = showLineNumbers
  }

  public var body: some View {
    let dark = MasonPalette.basalt
    let lines = code.split(separator: "\n", omittingEmptySubsequences: false)

    VStack(alignment: .leading, spacing: 0) {
      HStack(spacing: 8) {
        Image(systemName: "chevron.left.forwardslash.chevron.right")
          .font(.system(size: 11.5, weight: .semibold))
          .foregroundStyle(dark.emeraldBeacon.color)
        Text(title)
          .font(.system(size: 12, weight: .medium, design: .monospaced))
          .foregroundStyle(dark.ink.color)
        if let language {
          Text(language.uppercased())
            .font(.system(size: 9.5, weight: .semibold, design: .monospaced))
            .foregroundStyle(dark.muted.color)
            .padding(.horizontal, 6)
            .padding(.vertical, 2)
            .background(
              RoundedRectangle(cornerRadius: 5, style: .continuous)
                .fill(Color.white.opacity(0.07))
                .overlay(
                  RoundedRectangle(cornerRadius: 5, style: .continuous)
                    .strokeBorder(Color.white.opacity(0.12), lineWidth: 1)
                )
            )
        }
        Spacer()
        Button {
          copyToClipboard(code)
          MasonHaptics.trigger(.tap)
          copied = true
          copyTask?.cancel()
          copyTask = Task {
            try? await Task.sleep(for: .seconds(1.5))
            if !Task.isCancelled {
              copied = false
            }
          }
        } label: {
          HStack(spacing: 4) {
            Image(systemName: copied ? "checkmark" : "doc.on.doc")
              .font(.system(size: 10.5, weight: .semibold))
            Text(copied ? messages.codeCopied : messages.codeCopy)
              .font(.system(size: 11, weight: .medium))
          }
          .foregroundStyle(copied ? Color(masonHex: 0x5EF2BE) : dark.body.color)
          .padding(.horizontal, 8)
          .frame(height: 24)
          .background {
            MasonBevelBackground(
              carve: copied ? 1.0 : 0.0,
              light: .restTop,
              cornerRadius: 7,
              palette: dark
            )
          }
        }
        .buttonStyle(.plain)
      }
      .padding(.horizontal, 12)
      .padding(.vertical, 9)
      .background(Color.white.opacity(0.024))

      Rectangle().fill(Color.black.opacity(0.45)).frame(height: 1)

      ScrollView(.horizontal, showsIndicators: true) {
        VStack(alignment: .leading, spacing: 3) {
          ForEach(Array(lines.enumerated()), id: \.offset) { idx, line in
            HStack(alignment: .firstTextBaseline, spacing: 12) {
              if showLineNumbers {
                Text("\(idx + 1)")
                  .font(.system(size: 11, design: .monospaced))
                  .monospacedDigit()
                  .foregroundStyle(dark.muted.color.opacity(0.48))
                  .frame(minWidth: 22, alignment: .trailing)
              }
              Text(String(line))
                .font(.system(size: 12, design: .monospaced))
                .foregroundStyle(Color(masonHex: 0xE4EAF5))
                .textSelection(.enabled)
            }
          }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 12)
      }
      .background(Color(masonHex: 0x090A0E, opacity: 0.36))
    }
    .clipShape(RoundedRectangle(cornerRadius: MasonRadius.lg, style: .continuous))
    .background {
      MasonBevelBackground(
        carve: 0,
        light: light,
        cornerRadius: MasonRadius.lg,
        palette: dark
      )
    }
    .masonDirectionalLight($light, restEdge: .top)
    .onDisappear {
      copyTask?.cancel()
    }
  }

  private func copyToClipboard(_ text: String) {
    #if os(macOS)
    NSPasteboard.general.clearContents()
    NSPasteboard.general.setString(text, forType: .string)
    #elseif os(iOS)
    UIPasteboard.general.string = text
    #endif
  }
}
