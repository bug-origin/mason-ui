import Observation
import SwiftUI

/// Data model for a single Mason UI toast notification.
public struct MasonToastItem: Identifiable, Hashable, Sendable {
  public let id: String
  public let title: String
  public let description: String?
  public let tone: MasonTone
  public let duration: TimeInterval

  public init(
    id: String,
    title: String,
    description: String? = nil,
    tone: MasonTone = .neutral,
    duration: TimeInterval = 4.2
  ) {
    self.id = id
    self.title = title
    self.description = description
    self.tone = tone
    self.duration = duration
  }
}

/// Isolated `@Observable` toast store supporting multiple independent roots and deterministic testing.
@Observable
@MainActor
public final class MasonToastStore {
  public static let shared = MasonToastStore()

  public private(set) var items: [MasonToastItem] = []
  public let maxVisible: Int

  private var seq: UInt64 = 0
  private var dismissTasks: [String: Task<Void, Never>] = [:]

  public init(maxVisible: Int = 5) {
    self.maxVisible = max(1, maxVisible)
  }

  @discardableResult
  public func show(
    _ title: String,
    description: String? = nil,
    tone: MasonTone = .neutral,
    id: String? = nil,
    duration: TimeInterval = 4.2
  ) -> String {
    let resolvedID: String
    if let id {
      resolvedID = id
    } else {
      seq &+= 1
      resolvedID = "mason-toast-\(seq)"
    }
    let item = MasonToastItem(
      id: resolvedID,
      title: title,
      description: description,
      tone: tone,
      duration: duration
    )

    if let idx = items.firstIndex(where: { $0.id == resolvedID }) {
      items[idx] = item
    } else {
      items.append(item)
      if items.count > maxVisible {
        let overflow = items.count - maxVisible
        for dropped in items.prefix(overflow) {
          dismissTasks[dropped.id]?.cancel()
          dismissTasks.removeValue(forKey: dropped.id)
        }
        items.removeFirst(overflow)
      }
    }

    scheduleDismiss(for: item)
    return resolvedID
  }

  @discardableResult
  public func success(_ title: String, description: String? = nil, id: String? = nil) -> String {
    show(title, description: description, tone: .emerald, id: id)
  }

  @discardableResult
  public func warning(_ title: String, description: String? = nil, id: String? = nil) -> String {
    show(title, description: description, tone: .amber, id: id)
  }

  @discardableResult
  public func error(_ title: String, description: String? = nil, id: String? = nil) -> String {
    show(title, description: description, tone: .rose, id: id)
  }

  public func dismiss(id: String) {
    dismissTasks[id]?.cancel()
    dismissTasks.removeValue(forKey: id)
    items.removeAll { $0.id == id }
  }

  public func dismissAll() {
    for task in dismissTasks.values {
      task.cancel()
    }
    dismissTasks.removeAll()
    items.removeAll()
  }

  private func scheduleDismiss(for item: MasonToastItem) {
    dismissTasks[item.id]?.cancel()
    guard item.duration > 0 else { return }
    let delayMs = Int((item.duration * 1000).rounded())
    let targetID = item.id
    dismissTasks[targetID] = Task { [weak self] in
      try? await Task.sleep(for: .milliseconds(delayMs))
      guard !Task.isCancelled else { return }
      self?.dismiss(id: targetID)
    }
  }
}

/// Floating extruded stone toast stack rendered in the bottom-trailing corner.
public struct MasonToaster: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  private let store: MasonToastStore

  public init(store: MasonToastStore = .shared) {
    self.store = store
  }

  public var body: some View {
    VStack(alignment: .trailing, spacing: 8) {
      ForEach(store.items) { item in
        let toneColor = palette.toneColors(for: item.tone).ink.color
        HStack(alignment: .top, spacing: 10) {
          Circle()
            .fill(toneColor)
            .frame(width: 8, height: 8)
            .shadow(color: toneColor.opacity(0.6), radius: 4)
            .padding(.top, 4)

          VStack(alignment: .leading, spacing: 2) {
            Text(item.title)
              .font(.system(size: 13, weight: .semibold))
              .foregroundStyle(palette.ink.color)
            if let description = item.description {
              Text(description)
                .font(.system(size: 11.5))
                .foregroundStyle(palette.muted.color)
            }
          }

          Spacer(minLength: 8)

          Button {
            withAnimation(MasonMotion.resolved(MasonMotion.stone, reducedMotion: reduceMotion)) {
              store.dismiss(id: item.id)
            }
          } label: {
            Image(systemName: "xmark")
              .font(.system(size: 10.5, weight: .bold))
              .foregroundStyle(palette.muted.color)
              .frame(width: 22, height: 22)
          }
          .buttonStyle(.plain)
          .accessibilityLabel(messages.toastClose)
        }
        .padding(.horizontal, 13)
        .padding(.vertical, 11)
        .frame(maxWidth: 340)
        .masonExtruded(cornerRadius: MasonRadius.lg, isElevatedSheet: true)
        .transition(.move(edge: .bottom).combined(with: .opacity))
      }
    }
    .padding(18)
    .animation(MasonMotion.resolved(MasonMotion.stone, reducedMotion: reduceMotion), value: store.items)
  }
}

/// Centered button-extruded architectural stone modal dialog with scrim & Escape dismissal.
public struct MasonDialog<BodyContent: View, FooterContent: View>: View {
  @Environment(\.masonPalette) private var palette
  @Environment(\.masonMessages) private var messages
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  @Binding private var isPresented: Bool
  private let title: String
  private let subtitle: String?
  private let maxWidth: CGFloat
  private let bodyContent: BodyContent
  private let footerContent: FooterContent
  @State private var light: MasonLightVector = .restTop

  public init(
    isPresented: Binding<Bool>,
    title: String,
    subtitle: String? = nil,
    maxWidth: CGFloat = 460,
    @ViewBuilder content: () -> BodyContent,
    @ViewBuilder footer: () -> FooterContent = { EmptyView() }
  ) {
    self._isPresented = isPresented
    self.title = title
    self.subtitle = subtitle
    self.maxWidth = maxWidth
    self.bodyContent = content()
    self.footerContent = footer()
  }

  public var body: some View {
    if isPresented {
      ZStack {
        palette.backdropScrim.color
          .ignoresSafeArea()
          .onTapGesture { dismiss() }
          .transition(.opacity)

        VStack(alignment: .leading, spacing: 0) {
          HStack(alignment: .top, spacing: 12) {
            VStack(alignment: .leading, spacing: 3) {
              Text(title)
                .font(.system(size: 16, weight: .semibold))
                .foregroundStyle(palette.ink.color)
              if let subtitle {
                Text(subtitle)
                  .font(.system(size: 12.5))
                  .foregroundStyle(palette.muted.color)
              }
            }
            Spacer(minLength: 8)
            Button {
              dismiss()
            } label: {
              Image(systemName: "xmark")
                .font(.system(size: 11.5, weight: .semibold))
                .foregroundStyle(palette.muted.color)
                .frame(width: 28, height: 28)
                .masonExtruded(cornerRadius: 8)
            }
            .buttonStyle(.plain)
            .keyboardShortcut(.cancelAction)
            .accessibilityLabel(messages.dialogClose)
          }
          .padding(.horizontal, 20)
          .padding(.vertical, 16)

          MasonDivider()

          bodyContent
            .padding(20)

          if FooterContent.self != EmptyView.self {
            MasonDivider()
            HStack(spacing: 10) {
              Spacer()
              footerContent
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 14)
          }
        }
        .frame(maxWidth: maxWidth)
        .masonExtruded(cornerRadius: MasonRadius.panel, light: light, isElevatedSheet: true)
        .masonDirectionalLight($light, restEdge: .top)
        .padding(24)
        .transition(.scale(scale: 0.96).combined(with: .opacity))
      }
      .zIndex(100)
      .animation(MasonMotion.resolved(MasonMotion.sheet, reducedMotion: reduceMotion), value: isPresented)
    }
  }

  private func dismiss() {
    withAnimation(MasonMotion.resolved(MasonMotion.sheet, reducedMotion: reduceMotion)) {
      isPresented = false
    }
  }
}

public extension View {
  /// Presents a centered Mason UI extruded stone dialog over the current view hierarchy.
  func masonDialog<BodyContent: View, FooterContent: View>(
    isPresented: Binding<Bool>,
    title: String,
    subtitle: String? = nil,
    maxWidth: CGFloat = 460,
    @ViewBuilder content: @escaping () -> BodyContent,
    @ViewBuilder footer: @escaping () -> FooterContent = { EmptyView() }
  ) -> some View {
    overlay {
      MasonDialog(
        isPresented: isPresented,
        title: title,
        subtitle: subtitle,
        maxWidth: maxWidth,
        content: content,
        footer: footer
      )
    }
  }
}
