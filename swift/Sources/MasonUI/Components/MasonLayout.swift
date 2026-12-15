import SwiftUI

/// Engraved architectural hairline seam with subtle catch-light etch.
public struct MasonDivider: View {
  @Environment(\.masonPalette) private var palette
  private let axis: Axis

  public init(axis: Axis = .horizontal) {
    self.axis = axis
  }

  public var body: some View {
    if axis == .horizontal {
      VStack(spacing: 0) {
        Rectangle().fill(palette.divider.color).frame(height: 1)
        Rectangle().fill(palette.dividerEtch.color).frame(height: 1)
      }
      .accessibilityHidden(true)
    } else {
      HStack(spacing: 0) {
        Rectangle().fill(palette.divider.color).frame(width: 1)
        Rectangle().fill(palette.dividerEtch.color).frame(width: 1)
      }
      .accessibilityHidden(true)
    }
  }
}

/// Centered max-width architectural framing container.
public struct MasonContainer<Content: View>: View {
  public enum Width: CGFloat, Sendable {
    case sm = 640
    case md = 860
    case lg = 1120
    case xl = 1320
  }

  private let width: Width
  private let padding: CGFloat
  private let content: Content

  public init(
    width: Width = .lg,
    padding: CGFloat = 20,
    @ViewBuilder content: () -> Content
  ) {
    self.width = width
    self.padding = padding
    self.content = content()
  }

  public var body: some View {
    content
      .frame(maxWidth: width.rawValue, alignment: .leading)
      .padding(.horizontal, padding)
      .frame(maxWidth: .infinity, alignment: .center)
  }
}

/// Native SwiftUI `Layout` implementing a crisp wrapping inline flow row (for badges, tags, chips, button bars).
public struct MasonClusterLayout: Layout {
  public var horizontalSpacing: CGFloat
  public var verticalSpacing: CGFloat

  public init(horizontalSpacing: CGFloat = 8, verticalSpacing: CGFloat = 8) {
    self.horizontalSpacing = horizontalSpacing
    self.verticalSpacing = verticalSpacing
  }

  public func sizeThatFits(
    proposal: ProposedViewSize,
    subviews: Subviews,
    cache: inout ()
  ) -> CGSize {
    let maxWidth = proposal.width ?? .infinity
    var x: CGFloat = 0
    var y: CGFloat = 0
    var rowHeight: CGFloat = 0
    var usedWidth: CGFloat = 0

    for subview in subviews {
      let size = subview.sizeThatFits(.unspecified)
      if x > 0 && x + size.width > maxWidth {
        usedWidth = max(usedWidth, x - horizontalSpacing)
        x = 0
        y += rowHeight + verticalSpacing
        rowHeight = 0
      }
      x += size.width + horizontalSpacing
      rowHeight = max(rowHeight, size.height)
    }

    usedWidth = max(usedWidth, max(0, x - horizontalSpacing))
    let totalHeight = subviews.isEmpty ? 0 : y + rowHeight
    return CGSize(
      width: proposal.width ?? usedWidth,
      height: totalHeight
    )
  }

  public func placeSubviews(
    in bounds: CGRect,
    proposal: ProposedViewSize,
    subviews: Subviews,
    cache: inout ()
  ) {
    var x = bounds.minX
    var y = bounds.minY
    var rowHeight: CGFloat = 0

    for subview in subviews {
      let size = subview.sizeThatFits(.unspecified)
      if x > bounds.minX && x + size.width > bounds.maxX {
        x = bounds.minX
        y += rowHeight + verticalSpacing
        rowHeight = 0
      }
      subview.place(
        at: CGPoint(x: x, y: y),
        anchor: .topLeading,
        proposal: ProposedViewSize(size)
      )
      x += size.width + horizontalSpacing
      rowHeight = max(rowHeight, size.height)
    }
  }
}

/// Wrapping inline action/chip cluster powered by `MasonClusterLayout`.
public struct MasonCluster<Content: View>: View {
  private let spacing: CGFloat
  private let lineSpacing: CGFloat
  private let content: Content

  public init(
    spacing: CGFloat = 8,
    lineSpacing: CGFloat = 8,
    @ViewBuilder content: () -> Content
  ) {
    self.spacing = spacing
    self.lineSpacing = lineSpacing
    self.content = content()
  }

  public var body: some View {
    MasonClusterLayout(horizontalSpacing: spacing, verticalSpacing: lineSpacing) {
      content
    }
  }
}
