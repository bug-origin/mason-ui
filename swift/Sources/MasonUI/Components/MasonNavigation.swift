import SwiftUI

/// Option model for `MasonSegmentedControl`.
public struct MasonSegmentOption<Value: Hashable & Sendable>: Identifiable, Hashable, Sendable {
  public let value: Value
  public let label: String
  public let systemImage: String?

  public var id: Value { value }

  public init(value: Value, label: String, systemImage: String? = nil) {
    self.value = value
    self.label = label
    self.systemImage = systemImage
  }
}

/// CNC-carved tray with a spring-gliding extruded stone thumb (`matchedGeometryEffect`).
public struct MasonSegmentedControl<Value: Hashable & Sendable>: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonControlSize) private var envSize
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Namespace private var pillNamespace

  private let options: [MasonSegmentOption<Value>]
  @Binding private var selection: Value
  private let size: MasonControlSize?
  @State private var light: MasonLightVector = .restBottom

  public init(
    options: [MasonSegmentOption<Value>],
    selection: Binding<Value>,
    size: MasonControlSize? = nil
  ) {
    self.options = options
    self._selection = selection
    self.size = size
  }

  public var body: some View {
    let resolvedSize = size ?? envSize

    HStack(spacing: 3) {
      ForEach(options) { option in
        let isSelected = option.value == selection
        Button {
          MasonHaptics.trigger(.detent)
          withAnimation(MasonMotion.resolved(MasonMotion.pill, reducedMotion: reduceMotion)) {
            selection = option.value
          }
        } label: {
          HStack(spacing: 5) {
            if let systemImage = option.systemImage {
              Image(systemName: systemImage)
                .font(.system(size: 11.5, weight: .semibold))
            }
            Text(option.label)
              .font(.system(size: resolvedSize.fontSize - 0.5, weight: isSelected ? .semibold : .medium))
              .lineLimit(1)
          }
          .foregroundStyle(isSelected ? palette.activePill.ink.color : palette.muted.color)
          .padding(.horizontal, resolvedSize == .sm ? 10 : 13)
          .frame(height: resolvedSize.height - 6)
          .background {
            if isSelected {
              MasonBevelBackground(
                carve: 0,
                light: .restTop,
                role: .activePill,
                cornerRadius: max(6, resolvedSize.cornerRadius - 3),
                palette: palette
              )
              .matchedGeometryEffect(id: "mason-seg-pill", in: pillNamespace)
            }
          }
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
      }
    }
    .padding(3)
    .masonCarved(cornerRadius: resolvedSize.cornerRadius, light: light)
    .masonDirectionalLight($light, restEdge: .bottom)
  }
}

/// Tab descriptor for `MasonTabs`.
public struct MasonTabItem<Value: Hashable & Sendable>: Identifiable, Hashable, Sendable {
  public let value: Value
  public let label: String
  public let systemImage: String?

  public var id: Value { value }

  public init(value: Value, label: String, systemImage: String? = nil) {
    self.value = value
    self.label = label
    self.systemImage = systemImage
  }
}

/// Architectural Tabs combining a carved rail, gliding active keycap, and smooth content swap.
public struct MasonTabs<Value: Hashable & Sendable, Content: View>: View {
  @Environment(\.masonPalette) private var palette
  private let items: [MasonTabItem<Value>]
  @Binding private var selection: Value
  private let content: (Value) -> Content

  public init(
    items: [MasonTabItem<Value>],
    selection: Binding<Value>,
    @ViewBuilder content: @escaping (Value) -> Content
  ) {
    self.items = items
    self._selection = selection
    self.content = content
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 12) {
      MasonSegmentedControl(
        options: items.map { MasonSegmentOption(value: $0.value, label: $0.label, systemImage: $0.systemImage) },
        selection: $selection,
        size: .sm
      )
      content(selection)
        .id(selection)
        .transition(.opacity.combined(with: .offset(y: 4)))
    }
  }
}

/// Item descriptor for `MasonAccordion`.
public struct MasonAccordionItem: Identifiable, Hashable, Sendable {
  public let id: String
  public let title: String
  public let subtitle: String?
  public let content: String

  public init(id: String, title: String, subtitle: String? = nil, content: String) {
    self.id = id
    self.title = title
    self.subtitle = subtitle
    self.content = content
  }
}

/// Extruded <-> carved morphing disclosure stack with 360° directional studio light.
public struct MasonAccordion: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  private let items: [MasonAccordionItem]
  private let allowsMultiple: Bool
  @State private var expandedIDs: Set<String>
  @State private var light: MasonLightVector = .restTop

  public init(
    items: [MasonAccordionItem],
    defaultExpandedIDs: Set<String> = [],
    allowsMultiple: Bool = false
  ) {
    self.items = items
    self.allowsMultiple = allowsMultiple
    self._expandedIDs = State(initialValue: defaultExpandedIDs)
  }

  private var anyExpanded: Bool { !expandedIDs.isEmpty }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
        let isOpen = expandedIDs.contains(item.id)
        if index > 0 {
          MasonDivider()
        }
        VStack(alignment: .leading, spacing: 0) {
          Button {
            MasonHaptics.trigger(.detent)
            withAnimation(MasonMotion.resolved(MasonMotion.depthMorph, reducedMotion: reduceMotion)) {
              if isOpen {
                expandedIDs.remove(item.id)
              } else {
                if !allowsMultiple {
                  expandedIDs.removeAll()
                }
                expandedIDs.insert(item.id)
              }
            }
          } label: {
            HStack(spacing: 12) {
              VStack(alignment: .leading, spacing: 2) {
                Text(item.title)
                  .font(.system(size: 13.5, weight: .semibold))
                  .foregroundStyle(palette.ink.color)
                if let subtitle = item.subtitle {
                  Text(subtitle)
                    .font(.system(size: 11.5))
                    .foregroundStyle(palette.muted.color)
                }
              }
              Spacer(minLength: 8)
              Image(systemName: "chevron.right")
                .font(.system(size: 11.5, weight: .semibold))
                .foregroundStyle(palette.muted.color)
                .rotationEffect(.degrees(isOpen ? 90 : 0))
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 13)
            .contentShape(Rectangle())
          }
          .buttonStyle(.plain)

          if isOpen {
            Text(item.content)
              .font(.system(size: 12.5))
              .foregroundStyle(palette.body.color)
              .lineSpacing(4)
              .padding(.horizontal, 16)
              .padding(.bottom, 14)
              .transition(.opacity.combined(with: .move(edge: .top)))
          }
        }
      }
    }
    .clipped()
    .masonDepthMorph(
      carve: anyExpanded ? 0.36 : 0.0,
      cornerRadius: MasonRadius.lg,
      light: light
    )
    .masonDirectionalLight($light, restEdge: .top)
  }
}

/// Breadcrumb navigation bar.
public struct MasonBreadcrumbs: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages

  public struct Crumb: Identifiable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
      self.id = id
      self.label = label
    }
  }

  private let items: [Crumb]
  private let onSelect: ((Crumb) -> Void)?

  public init(items: [Crumb], onSelect: ((Crumb) -> Void)? = nil) {
    self.items = items
    self.onSelect = onSelect
  }

  public var body: some View {
    HStack(spacing: 6) {
      ForEach(Array(items.enumerated()), id: \.element.id) { idx, item in
        let isLast = idx == items.count - 1
        if idx > 0 {
          Image(systemName: "chevron.forward")
            .font(.system(size: 10, weight: .semibold))
            .foregroundStyle(palette.muted.color.opacity(0.65))
        }
        if isLast || onSelect == nil {
          Text(item.label)
            .font(.system(size: 12.5, weight: isLast ? .semibold : .medium))
            .foregroundStyle(isLast ? palette.ink.color : palette.muted.color)
        } else {
          Button(item.label) {
            onSelect?(item)
          }
          .buttonStyle(.plain)
          .font(.system(size: 12.5, weight: .medium))
          .foregroundStyle(palette.muted.color)
        }
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(messages.breadcrumbsLabel)
  }
}

/// Extruded stone keycap pagination control.
public struct MasonPagination: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages

  @Binding private var page: Int
  private let totalPages: Int

  public init(page: Binding<Int>, totalPages: Int) {
    self._page = page
    self.totalPages = max(1, totalPages)
  }

  public var body: some View {
    HStack(spacing: 6) {
      pageButton(
        systemImage: "chevron.backward",
        label: messages.paginationPrev,
        disabled: page <= 1
      ) {
        page = max(1, page - 1)
      }

      ForEach(1...totalPages, id: \.self) { index in
        let active = index == page
        Button {
          MasonHaptics.trigger(.detent)
          page = index
        } label: {
          Text("\(index)")
            .font(.system(size: 12, weight: active ? .semibold : .medium, design: .monospaced))
            .monospacedDigit()
            .foregroundStyle(active ? palette.activePill.ink.color : palette.body.color)
            .frame(width: 30, height: 30)
            .masonDepthMorph(
              carve: active ? 0.0 : 1.0,
              role: active ? .activePill : .secondary,
              cornerRadius: 8
            )
        }
        .buttonStyle(.plain)
      }

      pageButton(
        systemImage: "chevron.forward",
        label: messages.paginationNext,
        disabled: page >= totalPages
      ) {
        page = min(totalPages, page + 1)
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(messages.paginationLabel)
  }

  private func pageButton(
    systemImage: String,
    label: String,
    disabled: Bool,
    action: @escaping () -> Void
  ) -> some View {
    Button {
      MasonHaptics.trigger(.tap)
      action()
    } label: {
      Image(systemName: systemImage)
        .font(.system(size: 11, weight: .semibold))
        .foregroundStyle(palette.ink.color)
        .frame(width: 30, height: 30)
        .masonExtruded(cornerRadius: 8)
        .opacity(disabled ? 0.4 : 1.0)
    }
    .buttonStyle(.plain)
    .disabled(disabled)
    .accessibilityLabel(label)
  }
}
