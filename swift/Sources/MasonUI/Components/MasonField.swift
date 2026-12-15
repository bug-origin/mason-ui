import SwiftUI

/// CNC-carved recessed single-line text input with label, leading icon, validation state, and 360° light.
public struct MasonTextField: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonControlSize) private var envSize
  @FocusState private var isFocused: Bool

  private let label: String?
  private let placeholder: String
  @Binding private var text: String
  private let leadingSystemImage: String?
  private let description: String?
  private let errorMessage: String?
  private let size: MasonControlSize?

  @State private var light: MasonLightVector = .restBottom

  public init(
    label: String? = nil,
    placeholder: String = "",
    text: Binding<String>,
    leadingSystemImage: String? = nil,
    description: String? = nil,
    errorMessage: String? = nil,
    size: MasonControlSize? = nil
  ) {
    self.label = label
    self.placeholder = placeholder
    self._text = text
    self.leadingSystemImage = leadingSystemImage
    self.description = description
    self.errorMessage = errorMessage
    self.size = size
  }

  public var body: some View {
    let resolvedSize = size ?? envSize
    let isInvalid = errorMessage != nil && !(errorMessage?.isEmpty ?? true)

    VStack(alignment: .leading, spacing: 6) {
      if let label {
        Text(label)
          .font(.system(size: 12, weight: .semibold))
          .foregroundStyle(palette.body.color)
      }

      HStack(spacing: 8) {
        if let leadingSystemImage {
          Image(systemName: leadingSystemImage)
            .font(.system(size: 13, weight: .medium))
            .foregroundStyle(isFocused ? palette.ink.color : palette.muted.color)
        }
        TextField(
          "",
          text: $text,
          prompt: Text(placeholder).foregroundStyle(palette.placeholder.color)
        )
        .textFieldStyle(.plain)
        .font(.system(size: resolvedSize.fontSize))
        .foregroundStyle(palette.ink.color)
        .focused($isFocused)
      }
      .padding(.horizontal, resolvedSize.horizontalPadding)
      .frame(height: resolvedSize.height)
      .masonCarved(cornerRadius: resolvedSize.cornerRadius, light: light, isFocused: isFocused)
      .overlay {
        if isInvalid {
          RoundedRectangle(cornerRadius: resolvedSize.cornerRadius, style: .continuous)
            .stroke(palette.rose.ink.color, lineWidth: 1.4)
        }
      }
      .masonDirectionalLight($light, restEdge: .bottom)

      if let errorMessage, !errorMessage.isEmpty {
        Text(errorMessage)
          .font(.system(size: 11.5, weight: .medium))
          .foregroundStyle(palette.rose.ink.color)
      } else if let description {
        Text(description)
          .font(.system(size: 11.5))
          .foregroundStyle(palette.muted.color)
      }
    }
  }
}

/// CNC-carved multi-line text area.
public struct MasonTextEditor: View {
  @Environment(\.masonPalette) private var palette
  @FocusState private var isFocused: Bool

  private let label: String?
  @Binding private var text: String
  private let minHeight: CGFloat
  @State private var light: MasonLightVector = .restBottom

  public init(
    label: String? = nil,
    text: Binding<String>,
    minHeight: CGFloat = 88
  ) {
    self.label = label
    self._text = text
    self.minHeight = minHeight
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      if let label {
        Text(label)
          .font(.system(size: 12, weight: .semibold))
          .foregroundStyle(palette.body.color)
      }

      TextEditor(text: $text)
        .scrollContentBackground(.hidden)
        .font(.system(size: 13))
        .foregroundStyle(palette.ink.color)
        .focused($isFocused)
        .padding(.horizontal, 10)
        .padding(.vertical, 8)
        .frame(minHeight: minHeight)
        .masonCarved(cornerRadius: MasonRadius.md, light: light, isFocused: isFocused)
        .masonDirectionalLight($light, restEdge: .bottom)
    }
  }
}

/// CNC-carved recessed search field with leading magnifying glass & clear button.
public struct MasonSearchField: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.masonControlSize) private var envSize
  @FocusState private var isFocused: Bool

  private let placeholder: String
  @Binding private var text: String
  private let size: MasonControlSize?
  @State private var light: MasonLightVector = .restBottom

  public init(
    placeholder: String = "Search…",
    text: Binding<String>,
    size: MasonControlSize? = nil
  ) {
    self.placeholder = placeholder
    self._text = text
    self.size = size
  }

  public var body: some View {
    let resolvedSize = size ?? envSize
    HStack(spacing: 7) {
      Image(systemName: "magnifyingglass")
        .font(.system(size: 12.5, weight: .medium))
        .foregroundStyle(isFocused ? palette.ink.color : palette.muted.color)

      TextField(
        "",
        text: $text,
        prompt: Text(placeholder).foregroundStyle(palette.placeholder.color)
      )
      .textFieldStyle(.plain)
      .font(.system(size: resolvedSize.fontSize))
      .foregroundStyle(palette.ink.color)
      .focused($isFocused)

      if !text.isEmpty {
        Button {
          text = ""
        } label: {
          Image(systemName: "xmark.circle.fill")
            .font(.system(size: 13))
            .foregroundStyle(palette.muted.color)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(messages.searchClear)
      }
    }
    .padding(.horizontal, resolvedSize.horizontalPadding)
    .frame(height: resolvedSize.height)
    .masonCarved(cornerRadius: resolvedSize.cornerRadius, light: light, isFocused: isFocused)
    .masonDirectionalLight($light, restEdge: .bottom)
  }
}

/// Selectable option item for `MasonSelect`.
public struct MasonSelectOption<Value: Hashable & Sendable>: Identifiable, Hashable, Sendable {
  public let value: Value
  public let label: String
  public let subtitle: String?
  public let isDisabled: Bool

  public var id: Value { value }

  public init(
    value: Value,
    label: String,
    subtitle: String? = nil,
    isDisabled: Bool = false
  ) {
    self.value = value
    self.label = label
    self.subtitle = subtitle
    self.isDisabled = isDisabled
  }
}

/// Carved stone Select trigger paired with a unified button-extruded floating stone option popover.
public struct MasonSelect<Value: Hashable & Sendable>: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.masonControlSize) private var envSize

  private let label: String?
  private let placeholder: String?
  private let options: [MasonSelectOption<Value>]
  @Binding private var selection: Value
  private let size: MasonControlSize?

  @State private var isPresented = false
  @State private var light: MasonLightVector = .restBottom

  public init(
    label: String? = nil,
    placeholder: String? = nil,
    options: [MasonSelectOption<Value>],
    selection: Binding<Value>,
    size: MasonControlSize? = nil
  ) {
    self.label = label
    self.placeholder = placeholder
    self.options = options
    self._selection = selection
    self.size = size
  }

  private var selectedOption: MasonSelectOption<Value>? {
    options.first { $0.value == selection }
  }

  public var body: some View {
    let resolvedSize = size ?? envSize

    VStack(alignment: .leading, spacing: 6) {
      if let label {
        Text(label)
          .font(.system(size: 12, weight: .semibold))
          .foregroundStyle(palette.body.color)
      }

      Button {
        MasonHaptics.trigger(.tap)
        isPresented.toggle()
      } label: {
        HStack(spacing: 8) {
          Text(selectedOption?.label ?? placeholder ?? messages.selectPlaceholder)
            .font(.system(size: resolvedSize.fontSize, weight: .medium))
            .foregroundStyle(selectedOption != nil ? palette.ink.color : palette.placeholder.color)
            .lineLimit(1)
          Spacer(minLength: 6)
          Image(systemName: "chevron.down")
            .font(.system(size: 11, weight: .semibold))
            .foregroundStyle(palette.muted.color)
            .rotationEffect(.degrees(isPresented ? 180 : 0))
            .animation(MasonMotion.ceramic, value: isPresented)
        }
        .padding(.horizontal, resolvedSize.horizontalPadding)
        .frame(height: resolvedSize.height)
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .masonCarved(cornerRadius: resolvedSize.cornerRadius, light: light, isFocused: isPresented)
      .masonDirectionalLight($light, restEdge: .bottom)
      .popover(isPresented: $isPresented, arrowEdge: .bottom) {
        MasonSelectMenuSheet(
          options: options,
          selection: $selection,
          onPicked: { isPresented = false }
        )
        .presentationCompactAdaptation(.popover)
      }
    }
  }
}

private struct MasonSelectMenuSheet<Value: Hashable & Sendable>: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  let options: [MasonSelectOption<Value>]
  @Binding var selection: Value
  let onPicked: () -> Void
  @State private var hoveredID: Value?

  var body: some View {
    VStack(alignment: .leading, spacing: 3) {
      if options.isEmpty {
        Text(messages.emptyOptions)
          .font(.system(size: 12.5))
          .foregroundStyle(palette.muted.color)
          .padding(.horizontal, 12)
          .padding(.vertical, 10)
      } else {
        ForEach(options) { option in
          let isSelected = option.value == selection
          let isHovered = hoveredID == option.value
          Button {
            guard !option.isDisabled else { return }
            MasonHaptics.trigger(.detent)
            selection = option.value
            onPicked()
          } label: {
            HStack(spacing: 8) {
              VStack(alignment: .leading, spacing: 1) {
                Text(option.label)
                  .font(.system(size: 13, weight: isSelected ? .semibold : .medium))
                  .foregroundStyle(isSelected ? palette.ink.color : palette.body.color)
                if let subtitle = option.subtitle {
                  Text(subtitle)
                    .font(.system(size: 11))
                    .foregroundStyle(palette.muted.color)
                }
              }
              Spacer(minLength: 12)
              if isSelected {
                Image(systemName: "checkmark")
                  .font(.system(size: 11.5, weight: .bold))
                  .foregroundStyle(palette.emerald.ink.color)
              }
            }
            .padding(.horizontal, 10)
            .padding(.vertical, 7)
            .frame(minWidth: 168, alignment: .leading)
            .background {
              if isSelected {
                MasonBevelBackground(
                  carve: 1.0,
                  light: .restBottom,
                  cornerRadius: MasonRadius.sm,
                  palette: palette
                )
              } else if isHovered {
                RoundedRectangle(cornerRadius: MasonRadius.sm, style: .continuous)
                  .fill(palette.hoverWash.color)
              }
            }
            .opacity(option.isDisabled ? 0.45 : 1.0)
          }
          .buttonStyle(.plain)
          .disabled(option.isDisabled)
          .onHover { inside in
            hoveredID = inside ? option.value : (hoveredID == option.value ? nil : hoveredID)
          }
        }
      }
    }
    .padding(6)
    .masonExtruded(cornerRadius: MasonRadius.lg, isElevatedSheet: true)
    .padding(4)
    .background(palette.canvas.color.opacity(0.01))
  }
}

/// Carved numeric stepper input with extruded minus/plus keys and monospaced tabular digits.
public struct MasonNumberField: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.masonControlSize) private var envSize

  private let label: String?
  @Binding private var value: Int
  private let range: ClosedRange<Int>
  private let step: Int
  private let unit: String?
  private let size: MasonControlSize?
  @State private var light: MasonLightVector = .restBottom

  public init(
    label: String? = nil,
    value: Binding<Int>,
    in range: ClosedRange<Int> = 0...100,
    step: Int = 1,
    unit: String? = nil,
    size: MasonControlSize? = nil
  ) {
    self.label = label
    self._value = value
    self.range = range
    self.step = max(1, step)
    self.unit = unit
    self.size = size
  }

  public var body: some View {
    let resolvedSize = size ?? envSize

    VStack(alignment: .leading, spacing: 6) {
      if let label {
        Text(label)
          .font(.system(size: 12, weight: .semibold))
          .foregroundStyle(palette.body.color)
      }

      HStack(spacing: 4) {
        stepperButton(
          systemImage: "minus",
          ariaLabel: messages.numberDecrement,
          disabled: value <= range.lowerBound
        ) {
          value = max(range.lowerBound, value - step)
        }

        HStack(spacing: 3) {
          Text("\(value)")
            .font(.system(size: resolvedSize.fontSize, weight: .semibold, design: .monospaced))
            .monospacedDigit()
            .foregroundStyle(palette.ink.color)
          if let unit {
            Text(unit)
              .font(.system(size: 11.5, weight: .medium))
              .foregroundStyle(palette.muted.color)
          }
        }
        .frame(minWidth: 54)
        .frame(maxWidth: .infinity)

        stepperButton(
          systemImage: "plus",
          ariaLabel: messages.numberIncrement,
          disabled: value >= range.upperBound
        ) {
          value = min(range.upperBound, value + step)
        }
      }
      .padding(3)
      .frame(height: resolvedSize.height)
      .masonCarved(cornerRadius: resolvedSize.cornerRadius, light: light)
      .masonDirectionalLight($light, restEdge: .bottom)
    }
  }

  private func stepperButton(
    systemImage: String,
    ariaLabel: String,
    disabled: Bool,
    action: @escaping () -> Void
  ) -> some View {
    Button {
      MasonHaptics.trigger(.detent)
      action()
    } label: {
      Image(systemName: systemImage)
        .font(.system(size: 11, weight: .bold))
        .foregroundStyle(palette.ink.color)
        .frame(width: 28, height: 28)
        .masonExtruded(cornerRadius: 7)
        .opacity(disabled ? 0.4 : 1.0)
    }
    .buttonStyle(.plain)
    .disabled(disabled)
    .accessibilityLabel(ariaLabel)
  }
}
