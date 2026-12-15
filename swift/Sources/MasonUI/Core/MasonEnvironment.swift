import SwiftUI

public extension EnvironmentValues {
  /// Active architectural stone finish for the current subtree.
  @Entry var masonStone: MasonStone = .basalt

  /// Active default control height rhythm (`.sm`, `.md`, `.lg`).
  @Entry var masonControlSize: MasonControlSize = .md

  /// Active localized messages bundle.
  @Entry var masonMessages: MasonMessages = .zhCN

  /// Active scoped Toast store (`nil` falls back to `MasonToastStore.shared` on MainActor).
  @Entry var masonToastStore: MasonToastStore? = nil
}

public extension EnvironmentValues {
  /// Resolved color & bevel palette for the current `masonStone`.
  var masonPalette: MasonPalette {
    MasonStoneRegistry.shared.palette(for: masonStone)
  }

  /// Resolved procedural Metal shader profile for the current `masonStone`.
  var masonShaderProfile: MasonShaderProfile {
    MasonStoneRegistry.shared.shaderProfile(for: masonStone)
  }
}

public extension View {
  /// Scopes an architectural stone finish, matching system `colorScheme`, and optional control size.
  func masonSurface(
    _ stone: MasonStone,
    controlSize: MasonControlSize? = nil
  ) -> some View {
    let polarity = MasonStoneRegistry.shared.isLight(stone) ? MasonPolarity.light : .dark
    return self
      .environment(\.masonStone, stone)
      .environment(\.colorScheme, polarity.colorScheme)
      .transformEnvironment(\.masonControlSize) { current in
        if let controlSize {
          current = controlSize
        }
      }
  }

  /// Configures the locale and optional message overrides for a Mason UI subtree.
  func masonLocale(
    _ locale: MasonLocale,
    customize: ((inout MasonMessages) -> Void)? = nil
  ) -> some View {
    environment(\.masonMessages, MasonMessages.resolve(locale: locale, customize: customize))
  }
}

/// Root provider configuring stone finish, locale, isolated toast store, and optional toaster overlay.
public struct MasonProvider<Content: View>: View {
  private let stone: MasonStone
  private let locale: MasonLocale
  private let messages: MasonMessages
  private let toastStore: MasonToastStore
  private let showToaster: Bool
  private let content: Content

  @MainActor
  public init(
    stone: MasonStone = .basalt,
    locale: MasonLocale = .zhCN,
    messages: MasonMessages? = nil,
    toastStore: MasonToastStore? = nil,
    showToaster: Bool = true,
    @ViewBuilder content: () -> Content
  ) {
    self.stone = stone
    self.locale = locale
    self.messages = messages ?? MasonMessages.resolve(locale: locale)
    self.toastStore = toastStore ?? .shared
    self.showToaster = showToaster
    self.content = content()
  }

  public var body: some View {
    ZStack(alignment: .bottomTrailing) {
      content
      if showToaster {
        MasonToaster(store: toastStore)
      }
    }
    .masonSurface(stone)
    .environment(\.masonMessages, messages)
    .environment(\.masonToastStore, toastStore)
  }
}
