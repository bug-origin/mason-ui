import Foundation

/// Supported Mason UI locales (extensible via custom `rawValue`).
public struct MasonLocale: RawRepresentable, Hashable, Sendable {
  public let rawValue: String

  public init(rawValue: String) {
    self.rawValue = rawValue
  }

  public static let zhCN = MasonLocale(rawValue: "zh-CN")
  public static let enUS = MasonLocale(rawValue: "en-US")
}

/// Complete localized copy & accessibility labels for all Mason UI Swift components.
public struct MasonMessages: Hashable, Sendable {
  public var alertDismiss: String
  public var avatarDefaultLabel: String
  public var avatarOverflowPrefix: String
  public var avatarOverflowSuffix: String
  public var dialogClose: String
  public var selectPlaceholder: String
  public var holdConfirmed: String
  public var breadcrumbsLabel: String
  public var paginationLabel: String
  public var paginationPrev: String
  public var paginationNext: String
  public var numberDecrement: String
  public var numberIncrement: String
  public var progressDefaultLabel: String
  public var spinnerDefaultLabel: String
  public var tagRemovePrefix: String
  public var stoneBasaltLabel: String
  public var stoneBasaltHint: String
  public var stoneLimestoneLabel: String
  public var stoneLimestoneHint: String
  public var toastClose: String
  public var codeCopy: String
  public var codeCopied: String
  public var searchClear: String
  public var emptyOptions: String

  public func avatarOverflowLabel(count: Int) -> String {
    "\(avatarOverflowPrefix)\(count)\(avatarOverflowSuffix)"
  }

  public func tagRemoveLabel(_ label: String) -> String {
    "\(tagRemovePrefix)\(label)"
  }

  public static let zhCN = MasonMessages(
    alertDismiss: "关闭提示",
    avatarDefaultLabel: "头像",
    avatarOverflowPrefix: "另有 ",
    avatarOverflowSuffix: " 位成员",
    dialogClose: "关闭弹窗",
    selectPlaceholder: "请选择…",
    holdConfirmed: "已确认",
    breadcrumbsLabel: "路径导航",
    paginationLabel: "分页导航",
    paginationPrev: "上一页",
    paginationNext: "下一页",
    numberDecrement: "减少",
    numberIncrement: "增加",
    progressDefaultLabel: "进度",
    spinnerDefaultLabel: "加载中",
    tagRemovePrefix: "移除 ",
    stoneBasaltLabel: "精磨黑石",
    stoneBasaltHint: "哑光火山玄武岩 · 釉白按键",
    stoneLimestoneLabel: "精磨白石",
    stoneLimestoneHint: "温润白瓷石灰岩 · 黑曜主键",
    toastClose: "关闭通知",
    codeCopy: "复制",
    codeCopied: "已复制",
    searchClear: "清除搜索",
    emptyOptions: "暂无匹配项"
  )

  public static let enUS = MasonMessages(
    alertDismiss: "Dismiss alert",
    avatarDefaultLabel: "Avatar",
    avatarOverflowPrefix: "",
    avatarOverflowSuffix: " more members",
    dialogClose: "Close dialog",
    selectPlaceholder: "Select…",
    holdConfirmed: "Confirmed",
    breadcrumbsLabel: "Breadcrumb",
    paginationLabel: "Pagination",
    paginationPrev: "Previous page",
    paginationNext: "Next page",
    numberDecrement: "Decrease",
    numberIncrement: "Increase",
    progressDefaultLabel: "Progress",
    spinnerDefaultLabel: "Loading",
    tagRemovePrefix: "Remove ",
    stoneBasaltLabel: "Honed Basalt",
    stoneBasaltHint: "Matte volcanic basalt · Alabaster CTA",
    stoneLimestoneLabel: "Honed Limestone",
    stoneLimestoneHint: "Warm ceramic limestone · Obsidian CTA",
    toastClose: "Close notification",
    codeCopy: "Copy",
    codeCopied: "Copied",
    searchClear: "Clear search",
    emptyOptions: "No matching items"
  )

  public static func resolve(
    locale: MasonLocale = .zhCN,
    customize: ((inout MasonMessages) -> Void)? = nil
  ) -> MasonMessages {
    var base: MasonMessages =
      locale.rawValue.lowercased().hasPrefix("en") ? .enUS : .zhCN
    customize?(&base)
    return base
  }
}
