import SwiftUI

/// Surface depth & material variant for `MasonSurface`.
public enum MasonSurfaceVariant: Hashable, Sendable {
  /// Extruded architectural stone plate (1.5pt chamfer + directional light).
  case plate
  /// CNC-carved recessed concave stone well.
  case well
  /// Always-dark volcanic obsidian hardware slab.
  case slab
  /// Floating modal/popover extruded sheet.
  case sheet
}

/// Core architectural stone container supporting extruded plates, carved wells, and floating sheets.
public struct MasonSurface<Content: View>: View {
  @Environment(\.masonPalette) private var palette
  private let variant: MasonSurfaceVariant
  private let cornerRadius: CGFloat
  private let padding: CGFloat
  private let interactiveLight: Bool
  private let content: Content

  @State private var light: MasonLightVector

  public init(
    variant: MasonSurfaceVariant = .plate,
    cornerRadius: CGFloat = MasonRadius.lg,
    padding: CGFloat = 16,
    interactiveLight: Bool = true,
    @ViewBuilder content: () -> Content
  ) {
    self.variant = variant
    self.cornerRadius = cornerRadius
    self.padding = padding
    self.interactiveLight = interactiveLight
    self.content = content()
    self._light = State(initialValue: variant == .well ? .restBottom : .restTop)
  }

  public var body: some View {
    let activePalette: MasonPalette = variant == .slab ? .basalt : palette
    let carve: Double = variant == .well ? 1.0 : 0.0
    let isSheet = variant == .sheet

    content
      .padding(padding)
      .foregroundStyle(activePalette.ink.color)
      .background {
        MasonBevelBackground(
          carve: carve,
          light: light,
          role: .secondary,
          cornerRadius: cornerRadius,
          isElevatedSheet: isSheet,
          palette: activePalette
        )
      }
      .masonDirectionalLight(
        $light,
        restEdge: variant == .well ? .bottom : .top,
        isEnabled: interactiveLight
      )
  }
}

/// Signature Mason UI architectural StoneCard featuring Metal procedural stone grain,
/// emerald beacon LED, 1.5pt CNC chamfer, 360° directional studio light, and scoped stone polarity.
public struct MasonStoneCard<Content: View, Footer: View>: View {
  @Environment(\.masonStone) private var envStone
  private let title: String?
  private let caption: String?
  private let stone: MasonStone?
  private let shader: Bool
  private let showLED: Bool
  private let interactiveLight: Bool
  private let content: Content
  private let footer: Footer

  @State private var light: MasonLightVector = .restTop

  public init(
    title: String? = nil,
    caption: String? = nil,
    stone: MasonStone? = nil,
    shader: Bool = true,
    showLED: Bool = true,
    interactiveLight: Bool = true,
    @ViewBuilder content: () -> Content,
    @ViewBuilder footer: () -> Footer
  ) {
    self.title = title
    self.caption = caption
    self.stone = stone
    self.shader = shader
    self.showLED = showLED
    self.interactiveLight = interactiveLight
    self.content = content()
    self.footer = footer()
  }

  public var body: some View {
    let targetStone = stone ?? envStone
    let activePalette = MasonStoneRegistry.shared.palette(for: targetStone)
    let cardShape = RoundedRectangle(cornerRadius: MasonRadius.panel, style: .continuous)

    VStack(alignment: .leading, spacing: 0) {
      if title != nil || caption != nil {
        HStack(spacing: 8) {
          if showLED {
            Circle()
              .fill(activePalette.emeraldBeacon.color)
              .frame(width: 7, height: 7)
              .shadow(color: activePalette.emeraldBeacon.color.opacity(0.65), radius: 5)
          }
          if let title {
            Text(title)
              .font(.system(size: 13.5, weight: .semibold))
              .foregroundStyle(activePalette.ink.color)
          }
          Spacer(minLength: 8)
          if let caption {
            Text(caption)
              .font(.system(size: 11.5, weight: .medium))
              .foregroundStyle(activePalette.muted.color)
          }
        }
        .padding(.horizontal, 18)
        .padding(.vertical, 13)

        MasonDivider()
      }

      content
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(18)

      if Footer.self != EmptyView.self {
        MasonDivider()
        footer
          .padding(.horizontal, 18)
          .padding(.vertical, 12)
      }
    }
    .foregroundStyle(activePalette.ink.color)
    .background {
      ZStack {
        if shader {
          MasonStoneShaderView(
            stone: targetStone,
            lightUV: light.lightUV,
            ambientDrift: false
          )
          .clipShape(cardShape)
          .padding(1.5)
        }
        MasonBevelBackground(
          carve: 0,
          light: light,
          role: .secondary,
          cornerRadius: MasonRadius.panel,
          isElevatedSheet: false,
          palette: activePalette
        )
        .opacity(shader ? 0.34 : 1.0)
      }
    }
    .overlay {
      // Crisp 1.5pt chamfer rim over Metal procedural stone
      GeometryReader { proxy in
        let endpoints = light.gradientEndpoints(in: proxy.size)
        cardShape
          .strokeBorder(
            LinearGradient(
              stops: [
                .init(color: activePalette.extruded.lipHi.color, location: 0.0),
                .init(color: activePalette.extruded.lipMid1.color, location: 0.25),
                .init(color: activePalette.extruded.lipMid2.color, location: 0.72),
                .init(color: activePalette.extruded.lipLo.color, location: 1.0),
              ],
              startPoint: endpoints.start,
              endPoint: endpoints.end
            ),
            lineWidth: 1.5
          )
      }
      .allowsHitTesting(false)
    }
    .shadow(color: activePalette.extruded.crease.color, radius: 1.5, x: 0, y: 1)
    .shadow(color: activePalette.extruded.cast.color, radius: 10, x: 0, y: 6)
    .masonSurface(targetStone)
    .masonDirectionalLight($light, restEdge: .top, isEnabled: interactiveLight)
  }
}

public extension MasonStoneCard where Footer == EmptyView {
  init(
    title: String? = nil,
    caption: String? = nil,
    stone: MasonStone? = nil,
    shader: Bool = true,
    showLED: Bool = true,
    interactiveLight: Bool = true,
    @ViewBuilder content: () -> Content
  ) {
    self.init(
      title: title,
      caption: caption,
      stone: stone,
      shader: shader,
      showLED: showLED,
      interactiveLight: interactiveLight,
      content: content,
      footer: { EmptyView() }
    )
  }
}

/// Structured extruded panel with optional header, body, and recessed footer dock.
public struct MasonPanel<Content: View, Trailing: View, Footer: View>: View {
  @Environment(\.masonPalette) private var palette
  private let title: String?
  private let subtitle: String?
  private let trailing: Trailing
  private let content: Content
  private let footer: Footer
  @State private var light: MasonLightVector = .restTop

  public init(
    title: String? = nil,
    subtitle: String? = nil,
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    @ViewBuilder content: () -> Content,
    @ViewBuilder footer: () -> Footer = { EmptyView() }
  ) {
    self.title = title
    self.subtitle = subtitle
    self.trailing = trailing()
    self.content = content()
    self.footer = footer()
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      if title != nil || subtitle != nil || Trailing.self != EmptyView.self {
        HStack(alignment: .center, spacing: 10) {
          VStack(alignment: .leading, spacing: 2) {
            if let title {
              Text(title)
                .font(.system(size: 13.5, weight: .semibold))
                .foregroundStyle(palette.ink.color)
            }
            if let subtitle {
              Text(subtitle)
                .font(.system(size: 11.5))
                .foregroundStyle(palette.muted.color)
            }
          }
          Spacer(minLength: 8)
          trailing
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        MasonDivider()
      }

      content
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)

      if Footer.self != EmptyView.self {
        MasonDivider()
        footer
          .padding(.horizontal, 16)
          .padding(.vertical, 10)
      }
    }
    .masonExtruded(cornerRadius: MasonRadius.lg, light: light)
    .masonDirectionalLight($light, restEdge: .top)
  }
}

/// Architectural page header with eyebrow, title, description, and trailing actions.
public struct MasonPageHeader<Actions: View>: View {
  @Environment(\.masonPalette) private var palette
  private let eyebrow: String?
  private let title: String
  private let description: String?
  private let actions: Actions
  @State private var light: MasonLightVector = .restTop

  public init(
    eyebrow: String? = nil,
    title: String,
    description: String? = nil,
    @ViewBuilder actions: () -> Actions = { EmptyView() }
  ) {
    self.eyebrow = eyebrow
    self.title = title
    self.description = description
    self.actions = actions()
  }

  public var body: some View {
    HStack(alignment: .center, spacing: 16) {
      VStack(alignment: .leading, spacing: 4) {
        if let eyebrow {
          Text(eyebrow.uppercased())
            .font(.system(size: 10.5, weight: .semibold))
            .tracking(0.8)
            .foregroundStyle(palette.emerald.ink.color)
        }
        Text(title)
          .font(.system(size: 18, weight: .semibold))
          .foregroundStyle(palette.ink.color)
        if let description {
          Text(description)
            .font(.system(size: 12.5))
            .foregroundStyle(palette.muted.color)
        }
      }
      Spacer(minLength: 12)
      actions
    }
    .padding(.horizontal, 18)
    .padding(.vertical, 15)
    .masonExtruded(cornerRadius: MasonRadius.lg, light: light)
    .masonDirectionalLight($light, restEdge: .top)
  }
}

/// Architectural content section framed either flat, as an extruded plate, or as a carved well.
public struct MasonSection<Content: View>: View {
  @Environment(\.masonPalette) private var palette
  private let title: String?
  private let caption: String?
  private let surface: MasonSurfaceVariant?
  private let content: Content

  public init(
    title: String? = nil,
    caption: String? = nil,
    surface: MasonSurfaceVariant? = nil,
    @ViewBuilder content: () -> Content
  ) {
    self.title = title
    self.caption = caption
    self.surface = surface
    self.content = content()
  }

  public var body: some View {
    let bodyStack = VStack(alignment: .leading, spacing: 12) {
      if title != nil || caption != nil {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
          if let title {
            Text(title)
              .font(.system(size: 13.5, weight: .semibold))
              .foregroundStyle(palette.ink.color)
          }
          Spacer()
          if let caption {
            Text(caption)
              .font(.system(size: 11.5))
              .foregroundStyle(palette.muted.color)
          }
        }
      }
      content
    }

    if let surface {
      MasonSurface(variant: surface) {
        bodyStack
      }
    } else {
      bodyStack
    }
  }
}
