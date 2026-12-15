import MasonUI
import SwiftUI
#if os(macOS)
import AppKit
#endif

@main
struct MasonUIShowcaseApp: App {
  #if os(macOS)
  init() {
    if let snapIdx = CommandLine.arguments.firstIndex(of: "--snapshot"),
       snapIdx + 1 < CommandLine.arguments.count {
      let outDir = CommandLine.arguments[snapIdx + 1]
      MasonSnapshotExporter.exportBothThemes(to: outDir)
      exit(0)
    }
    NSApplication.shared.setActivationPolicy(.regular)
    NSApplication.shared.activate(ignoringOtherApps: true)
  }
  #endif

  var body: some Scene {
    WindowGroup("Mason UI · 石匠 SwiftUI 展厅") {
      ShowcaseRootView()
    }
    #if os(macOS)
    .defaultSize(width: 1180, height: 840)
    #endif
  }
}

private enum ShowcaseCategory: String, CaseIterable, Hashable, Sendable {
  case all
  case actions
  case forms
  case navigation
  case feedback
  case hardware

  func label(locale: MasonLocale) -> String {
    let isEN = locale == .enUS
    return switch self {
    case .all: isEN ? "All" : "全部"
    case .actions: isEN ? "Actions" : "基础控制"
    case .forms: isEN ? "Forms" : "表单输入"
    case .navigation: isEN ? "Navigation" : "导航弹层"
    case .feedback: isEN ? "Feedback" : "状态反馈"
    case .hardware: isEN ? "Hardware" : "硬件工作台"
    }
  }
}

struct ShowcaseRootView: View {
  @State private var stone: MasonStone
  @State private var locale: MasonLocale = .zhCN
  @State private var query = ""
  @State private var category: ShowcaseCategory = .all
  @State private var showDialog = false
  @State private var toastStore = MasonToastStore()

  // Interactive specimen states
  @State private var isPending = false
  @State private var email = "hello@mason-ui.dev"
  @State private var notes = "哑光火山玄武岩与白瓷切面，严格统一 38pt 高度与单色石唇聚焦。"
  @State private var role = "architect"
  @State private var workers = 4
  @State private var notifyOn = true
  @State private var chamferChecked = true
  @State private var polishMode = "satin"
  @State private var volume = 68.0
  @State private var gridToggle = true
  @State private var outlineToggle = false
  @State private var activeTab = "spec"
  @State private var currentPage = 2
  @State private var selectedTags: Set<String> = ["basalt", "metal"]
  @State private var showAlert = true
  @State private var knobAngle = 225.0
  @State private var customStoneAdded = false

  private let useMetalShader: Bool

  init(initialStone: MasonStone = .basalt, useMetalShader: Bool = true) {
    self._stone = State(initialValue: initialStone)
    self.useMetalShader = useMetalShader
  }

  private var palette: MasonPalette {
    MasonStoneRegistry.shared.palette(for: stone)
  }

  private var isEN: Bool { locale == .enUS }

  private let teamMembers: [MasonAvatarMember] = [
    MasonAvatarMember(id: "1", name: "林岚", status: .online),
    MasonAvatarMember(id: "2", name: "周砚", status: .working),
    MasonAvatarMember(id: "3", name: "许棠", status: .online),
    MasonAvatarMember(id: "4", name: "顾青", status: .thinking),
    MasonAvatarMember(id: "5", name: "白予", status: .offline),
  ]

  private func matches(_ name: String, cat: ShowcaseCategory) -> Bool {
    let catOK = category == .all || category == cat
    let q = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    return catOK && (q.isEmpty || name.lowercased().contains(q))
  }

  var body: some View {
    MasonProvider(stone: stone, locale: locale, toastStore: toastStore) {
      ZStack {
        palette.canvas.color.ignoresSafeArea()

        VStack(spacing: 0) {
          topBar
          MasonDivider()

          ScrollView {
            VStack(alignment: .leading, spacing: 20) {
              heroStrip

              LazyVGrid(
                columns: [
                  GridItem(.flexible(minimum: 340), spacing: 18, alignment: .top),
                  GridItem(.flexible(minimum: 340), spacing: 18, alignment: .top),
                ],
                spacing: 18
              ) {
                if matches("Button HoldButton 按钮 长按", cat: .actions) {
                  buttonsCard
                }
                if matches("StoneFinish Custom Registry 石材", cat: .actions) {
                  stoneRegistryCard
                }
                if matches("TextField TextEditor SearchField Select NumberField 表单", cat: .forms) {
                  inputsCard
                }
                if matches("Switch Checkbox Radio Slider ToggleButton 控制", cat: .forms) {
                  controlsCard
                }
                if matches("Segmented Tabs Accordion Breadcrumbs Pagination 导航", cat: .navigation) {
                  navigationCard
                }
                if matches("AvatarGroup Alert Badge Progress Tag Kbd 反馈", cat: .feedback) {
                  feedbackCard
                }
                if matches("Dialog Popover Toast 弹层", cat: .navigation) {
                  overlaysCard
                }
                if matches("StoneKnob StoneMeter CodeSlab 硬件 工作台", cat: .hardware) {
                  hardwareCard
                }
              }
            }
            .padding(24)
            .frame(maxWidth: 1240)
            .frame(maxWidth: .infinity)
          }
        }
      }
      .masonDialog(
        isPresented: $showDialog,
        title: isEN ? "Architectural Stone Modal" : "石材模态对话框",
        subtitle: isEN
          ? "Unified 1.5pt extruded chamfer matching buttons & popovers."
          : "统一 1.5pt 凸出按钮倒角、支持 Escape 键与遮罩关闭。"
      ) {
        VStack(alignment: .leading, spacing: 10) {
          Text(
            isEN
              ? "Every floating surface in Mason UI shares the exact directional lighting stops and spring settlement physics."
              : "Mason UI 中所有浮层（Dialog、Popover、Select 菜单、Toast）均统一为精磨石材凸出倒角与弹簧落位曲线。"
          )
          .font(.system(size: 13))
          .foregroundStyle(palette.body.color)

          MasonAlert(
            tone: .emerald,
            title: isEN ? "Swift 6 Strict Concurrency Ready" : "Swift 6 严格并发安全就绪",
            description: isEN
              ? "Sendable tokens, Mutex registry, isolated Observable ToastStore."
              : "全值类型 Token、Mutex 石材注册表、请求级隔离 ToastStore。"
          )
        }
      } footer: {
        MasonButton(isEN ? "Cancel" : "取消", variant: .secondary, size: .sm) {
          showDialog = false
        }
        MasonButton(isEN ? "Confirm" : "确认应用", variant: .primary, size: .sm) {
          showDialog = false
          toastStore.success(
            isEN ? "Configuration Applied" : "配置已应用",
            description: isEN ? "Updated active stone workspace." : "已同步至当前石材工作区。"
          )
        }
      }
    }
  }

  private var topBar: some View {
    HStack(spacing: 14) {
      HStack(spacing: 10) {
        MasonLogoMark(palette: palette)
          .frame(width: 32, height: 32)
        VStack(alignment: .leading, spacing: 1) {
          Text("Mason UI")
            .font(.system(size: 13.5, weight: .bold))
            .foregroundStyle(palette.ink.color)
          Text(isEN ? "SwiftUI + Metal Design System" : "石匠设计系统 · SwiftUI + Metal")
            .font(.system(size: 11))
            .foregroundStyle(palette.muted.color)
        }
      }

      Spacer()

      MasonSearchField(
        placeholder: isEN ? "Filter components…" : "查找组件",
        text: $query,
        size: .sm
      )
      .frame(width: 190)

      MasonSegmentedControl(
        options: ShowcaseCategory.allCases.map {
          MasonSegmentOption(value: $0, label: $0.label(locale: locale))
        },
        selection: $category,
        size: .sm
      )

      MasonButton(isEN ? "中文" : "EN", variant: .outline, size: .sm) {
        locale = locale == .zhCN ? .enUS : .zhCN
      }

      MasonIconButton(
        systemImage: MasonStoneRegistry.shared.isLight(stone) ? "moon.fill" : "sun.max.fill",
        label: isEN ? "Switch stone polarity" : "切换黑白石材",
        variant: .secondary,
        size: .sm
      ) {
        withAnimation(MasonMotion.stone) {
          stone = MasonStoneRegistry.shared.isLight(stone) ? .basalt : .limestone
        }
      }
    }
    .padding(.horizontal, 22)
    .padding(.vertical, 12)
  }

  private var heroStrip: some View {
    MasonPageHeader(
      eyebrow: "MASON UI · SWIFT 6 + METAL",
      title: isEN ? "Honed Basalt & Alabaster Limestone" : "一黑一白，精雕原生石材界面",
      description: isEN
        ? "1.5pt chamfered extrusions, CNC-carved concave wells, continuous depth morphing, and 360° directional studio light."
        : "统一 1.5pt 凸出按钮倒角、CNC 雕刻凹槽、凸 ↔ 凹丝滑形变动画、Metal 过程石材纹理与 360° 悬浮流光。"
    ) {
      HStack(spacing: 8) {
        MasonBadge("Swift 6.2+", tone: .emerald, showDot: true)
        MasonBadge("Metal Shader", tone: .lavender)
      }
    }
  }

  private var buttonsCard: some View {
    MasonStoneCard(
      title: "Button & HoldButton",
      caption: isEN ? "Extruded keycaps + press morph" : "主次键帽与长按确认",
      shader: useMetalShader
    ) {
      VStack(alignment: .leading, spacing: 14) {
        MasonCluster(spacing: 8, lineSpacing: 8) {
          MasonButton(isEN ? "Save" : "保存", variant: .primary) {
            toastStore.success(isEN ? "Saved" : "已保存", description: "Basalt ceramic commit")
          }
          MasonButton(isEN ? "Cancel" : "取消", variant: .secondary) {}
          MasonButton(isEN ? "Outline" : "描边", variant: .outline) {}
          MasonButton(isEN ? "Async" : "异步态", variant: .secondary, isPending: isPending) {
            isPending = true
            Task {
              try? await Task.sleep(for: .seconds(1.2))
              isPending = false
            }
          }
          MasonButton(isEN ? "Delete" : "删除", variant: .danger) {
            toastStore.error(isEN ? "Deleted item" : "已删除对象")
          }
          MasonIconButton(systemImage: "slider.horizontal.3", label: "Tune") {}
        }

        MasonDivider()

        HStack(spacing: 10) {
          MasonHoldButton(isEN ? "Hold to Deploy" : "按住确认部署", tone: .emerald) {
            toastStore.success(isEN ? "Deployed" : "部署已提交", description: "v1.0.4 · arm64")
          }
          MasonHoldButton(isEN ? "Hold to Reset" : "长按重置沙箱", systemImage: "arrow.counterclockwise", tone: .rose) {
            toastStore.warning(isEN ? "Sandbox Reset" : "沙箱已重置")
          }
        }
      }
    }
  }

  private var stoneRegistryCard: some View {
    MasonStoneCard(
      title: "Stone Registry",
      caption: isEN ? "Built-in & runtime custom finishes" : "双石材切换与运行时扩展",
      shader: useMetalShader
    ) {
      VStack(alignment: .leading, spacing: 14) {
        MasonStoneFinishSelector(selection: $stone)

        HStack(spacing: 10) {
          MasonButton(
            customStoneAdded
              ? (isEN ? "Remove Celadon" : "移除青玉石")
              : (isEN ? "Register Celadon Stone" : "注册自定义青玉石"),
            variant: .outline,
            size: .sm
          ) {
            let celadon = MasonStone("celadon")
            if customStoneAdded {
              if stone == celadon { stone = .basalt }
              MasonStoneRegistry.shared.unregister(celadon)
              customStoneAdded = false
            } else {
              MasonStoneRegistry.shared.register(
                MasonStoneDefinition(
                  stone: celadon,
                  polarity: .dark,
                  label: isEN ? "Celadon Slate" : "精磨青玉石",
                  hint: isEN ? "Custom runtime stone" : "运行时动态注册材质",
                  palette: .basalt,
                  shaderProfile: MasonShaderProfile(
                    isLight: 0,
                    topColor: MasonRGBA(red: 0.145, green: 0.205, blue: 0.195),
                    midColor: MasonRGBA(red: 0.112, green: 0.162, blue: 0.155),
                    baseColor: MasonRGBA(red: 0.082, green: 0.120, blue: 0.115),
                    specColor: MasonRGBA(red: 0.78, green: 0.94, blue: 0.89),
                    roughness: 0.56,
                    toothStrength: 0.50,
                    patinaStrength: 0.44,
                    micaStrength: 0.22,
                    seedOffset: SIMD2<Float>(41.2, 118.4)
                  )
                )
              )
              customStoneAdded = true
              withAnimation(MasonMotion.stone) { stone = celadon }
            }
          }
          Spacer()
          MasonStatusBeacon(status: .online, label: stone.rawValue)
        }
      }
    }
  }

  private var inputsCard: some View {
    MasonStoneCard(
      title: "Fields & Select",
      caption: isEN ? "Carved wells + extruded popup" : "雕刻凹槽与凸出选择菜单",
      shader: useMetalShader
    ) {
      VStack(alignment: .leading, spacing: 12) {
        MasonTextField(
          label: "Email address",
          placeholder: "name@studio.dev",
          text: $email,
          leadingSystemImage: "envelope"
        )
        HStack(spacing: 10) {
          MasonSelect(
            label: isEN ? "Default Role" : "默认角色权限",
            options: [
              MasonSelectOption(value: "architect", label: isEN ? "Architect" : "首席建筑师", subtitle: "Full control"),
              MasonSelectOption(value: "engineer", label: isEN ? "Engineer" : "系统工程师", subtitle: "Read & write"),
              MasonSelectOption(value: "reviewer", label: isEN ? "Reviewer" : "代码审阅者", subtitle: "Read only"),
            ],
            selection: $role
          )
          MasonNumberField(
            label: isEN ? "Workers" : "并行工作节点",
            value: $workers,
            in: 1...16,
            unit: "x"
          )
          .frame(width: 140)
        }
        MasonTextEditor(label: isEN ? "Engineering Notes" : "工程备注", text: $notes, minHeight: 68)
      }
    }
  }

  private var controlsCard: some View {
    MasonStoneCard(
      title: "Controls",
      caption: isEN ? "Switch, Checkbox, Radio, Slider, Toggle" : "开关、勾选、单选、滑块与切换键",
      shader: useMetalShader
    ) {
      VStack(alignment: .leading, spacing: 14) {
        MasonSwitch(
          isEN ? "Realtime GPU Lighting" : "实时 360° 流光跟踪",
          description: isEN ? "Follows pointer smoothly along bevel edges" : "平滑沿倒角切面环绕跟随指针",
          isOn: $notifyOn
        )
        MasonCheckbox(
          isEN ? "1.5pt CNC Chamfer Rim" : "启用 1.5pt 精密 CNC 倒角",
          isChecked: $chamferChecked
        )
        MasonRadioGroup(
          label: isEN ? "Surface Finish" : "表面抛光工艺",
          options: [
            MasonRadioOption(value: "satin", label: isEN ? "Honed Satin" : "细磨哑光"),
            MasonRadioOption(value: "matte", label: isEN ? "Raw Volcanic" : "原矿火山岩"),
          ],
          selection: $polishMode
        )
        MasonSlider(label: isEN ? "Polish Completion" : "打磨完成度", value: $volume)
        HStack(spacing: 8) {
          MasonToggleButton(isEN ? "Grid" : "网格", systemImage: "square.grid.2x2", isSelected: $gridToggle, size: .sm)
          MasonToggleButton(isEN ? "Outline" : "轮廓", systemImage: "viewfinder", isSelected: $outlineToggle, size: .sm)
        }
      }
    }
  }

  private var navigationCard: some View {
    MasonStoneCard(
      title: "Navigation & Accordion",
      caption: isEN ? "Tabs, Accordion morph, Breadcrumbs, Pagination" : "标签页、凸↔凹手风琴、路径与分页",
      shader: useMetalShader
    ) {
      VStack(alignment: .leading, spacing: 14) {
        MasonBreadcrumbs(items: [
          .init(id: "root", label: "Mason UI"),
          .init(id: "swift", label: "SwiftPM"),
          .init(id: "nav", label: isEN ? "Navigation" : "导航套件"),
        ])

        MasonTabs(
          items: [
            MasonTabItem(value: "spec", label: isEN ? "Specs" : "材质参数"),
            MasonTabItem(value: "motion", label: isEN ? "Motion" : "弹簧动效"),
          ],
          selection: $activeTab
        ) { current in
          MasonSurface(variant: .well, cornerRadius: MasonRadius.md, padding: 12) {
            Text(
              current == "spec"
                ? (isEN ? "Height scale 32/38/44pt · Concentric radii 6/8/10/14/18pt." : "统一高度标尺 32/38/44pt · 同心圆角 6/8/10/14/18pt。")
                : (isEN ? "Critically damped springs with automatic Reduce Motion collapse." : "临界阻尼弹簧曲线，自动响应系统减弱动态效果。")
            )
            .font(.system(size: 12))
            .foregroundStyle(palette.body.color)
          }
        }

        MasonAccordion(
          items: [
            MasonAccordionItem(
              id: "a1",
              title: isEN ? "Convex ↔ Concave Morphing" : "凸出 ↔ 凹陷连续形变",
              subtitle: "Animatable MasonBevelBackground",
              content: isEN
                ? "All face gradients, 4-stop chamfer lips, and inner/outer shadows interpolate continuously as carve animates between 0 and 1."
                : "通过自定义 Animatable 连续插值顶面、4 段倒角唇边与内外阴影，展开或按压时呈现真实物理下沉质感。"
            ),
            MasonAccordionItem(
              id: "a2",
              title: isEN ? "Native Metal Stone Pipeline" : "原生 Metal 石材管线",
              content: isEN
                ? "Supports Xcode ShaderLibrary .colorEffect and CLI runtime MTLDevice compilation seamlessly."
                : "同时支持 Xcode 原生 ShaderLibrary 与 SwiftPM 命令行运行时 GPU 编译，零外部依赖。"
            ),
          ],
          defaultExpandedIDs: ["a1"]
        )

        MasonPagination(page: $currentPage, totalPages: 5)
      }
    }
  }

  private var feedbackCard: some View {
    MasonStoneCard(
      title: "AvatarGroup & Feedback",
      caption: isEN ? "Carved mineral dock, Alert, Progress, Tags" : "矿石底座头像组、提示、进度与标签",
      shader: useMetalShader
    ) {
      VStack(alignment: .leading, spacing: 14) {
        HStack(spacing: 14) {
          MasonAvatarGroup(members: teamMembers, maxVisible: 3, size: .md)
          Spacer()
          MasonProgressCircle(value: volume, diameter: 48)
        }

        MasonProgressBar(label: isEN ? "Shader Bake" : "石材打磨进度", value: volume)

        if showAlert {
          MasonAlert(
            tone: .emerald,
            title: isEN ? "All Invariants Verified" : "全部材质不变量已通过",
            description: isEN ? "Zero forced unwraps, Swift 6 Sendable compliant." : "零强解包、Swift 6 并发安全校验通过。",
            onDismiss: { showAlert = false }
          )
        }

        MasonTagGroup(
          items: [
            MasonTagItem(id: "basalt", label: "Basalt"),
            MasonTagItem(id: "limestone", label: "Limestone"),
            MasonTagItem(id: "metal", label: "Metal"),
            MasonTagItem(id: "swift6", label: "Swift 6"),
          ],
          selectedIDs: $selectedTags
        )

        HStack(spacing: 8) {
          MasonBadge("Live", tone: .emerald, showDot: true)
          MasonBadge("Beta", tone: .amber)
          MasonBadge("RTL Ready", tone: .blue)
          Spacer()
          HStack(spacing: 4) {
            MasonKbd("⌘")
            MasonKbd("K")
          }
        }
      }
    }
  }

  private var overlaysCard: some View {
    MasonStoneCard(
      title: "Dialog & Toast",
      caption: isEN ? "Extruded modal sheet & isolated ToastStore" : "石材模态框与隔离 Toast 通知",
      shader: useMetalShader
    ) {
      VStack(alignment: .leading, spacing: 12) {
        Text(
          isEN
            ? "Trigger centered architectural stone dialogs or stacked notifications backed by an isolated @Observable store."
            : "点击下方按钮体验居中凸出石材弹窗，或向独立隔离的 @Observable ToastStore 派发多色通知。"
        )
        .font(.system(size: 12.5))
        .foregroundStyle(palette.muted.color)

        MasonCluster(spacing: 8, lineSpacing: 8) {
          MasonButton(isEN ? "Open Dialog" : "打开石材弹窗", variant: .primary, size: .sm) {
            showDialog = true
          }
          MasonButton(isEN ? "Success Toast" : "成功通知", variant: .secondary, size: .sm) {
            toastStore.success(isEN ? "Build Succeeded" : "构建成功", description: "MasonUI.swiftmodule · 0 warnings")
          }
          MasonButton(isEN ? "Warning Toast" : "警告通知", variant: .outline, size: .sm) {
            toastStore.warning(isEN ? "High GPU Load" : "检测到高频重绘", description: "Nested hover capped at 2 layers")
          }
        }
      }
    }
  }

  private var hardwareCard: some View {
    MasonStoneCard(
      title: "StoneKnob, Meter & CodeSlab",
      caption: isEN ? "Tactile rotary hardware & obsidian code card" : "精密旋钮、电平表与黑曜代码板",
      shader: useMetalShader
    ) {
      VStack(alignment: .leading, spacing: 14) {
        HStack(spacing: 20) {
          MasonStoneKnob(
            label: isEN ? "Light Angle" : "入射光角",
            value: $knobAngle,
            in: 0...360,
            unit: "°"
          )
          VStack(alignment: .leading, spacing: 10) {
            MasonStoneMeter(label: isEN ? "Signal Level" : "主频负载", value: knobAngle / 3.6)
            MasonStoneMeter(label: isEN ? "Thermal Margin" : "散热余量", value: volume)
          }
        }

        MasonCodeSlab(
          title: "MasonCard.swift",
          language: "swift",
          code: """
          MasonProvider(stone: .basalt, locale: .zhCN) {
            MasonStoneCard(title: "Specimen") {
              MasonButton("Commit", variant: .primary) { }
            }
          }
          """
        )
      }
    }
  }
}

private struct MasonLogoMark: View {
  let palette: MasonPalette

  var body: some View {
    Canvas { context, size in
      let sx = size.width / 64.0
      let sy = size.height / 64.0
      let scale = CGAffineTransform(scaleX: sx, y: sy)

      func poly(_ pts: [(CGFloat, CGFloat)], cornerRadius: CGFloat, outerRadius: CGFloat) -> Path {
        let count = pts.count
        let mapped = pts.map { CGPoint(x: $0.0, y: $0.1) }
        var p = Path()
        for i in 0..<count {
          let prev = mapped[(i - 1 + count) % count]
          let curr = mapped[i]
          let next = mapped[(i + 1) % count]
          let isOuter = (curr.x <= 5 || curr.x >= 59) && (curr.y <= 5 || curr.y >= 59)
          let r = isOuter ? outerRadius : cornerRadius
          let v1 = CGPoint(x: prev.x - curr.x, y: prev.y - curr.y)
          let v2 = CGPoint(x: next.x - curr.x, y: next.y - curr.y)
          let l1 = hypot(v1.x, v1.y)
          let l2 = hypot(v2.x, v2.y)
          let d = min(r, min(l1, l2) * 0.42)
          let start = CGPoint(x: curr.x + v1.x / l1 * d, y: curr.y + v1.y / l1 * d)
          let end = CGPoint(x: curr.x + v2.x / l2 * d, y: curr.y + v2.y / l2 * d)
          if i == 0 {
            p.move(to: start)
          } else {
            p.addLine(to: start)
          }
          p.addQuadCurve(to: end, control: curr)
        }
        p.closeSubpath()
        return p.applying(scale)
      }

      // Interior seam substrate
      let sub = Path(roundedRect: CGRect(x: 6, y: 6, width: 52, height: 52), cornerRadius: 8, style: .continuous).applying(scale)
      context.fill(sub, with: .color(palette.carved.lipLo.color))

      let topGradStart = CGPoint(x: 0, y: 0)
      let botGradEnd = CGPoint(x: 0, y: size.height)

      let cwLip = GraphicsContext.Shading.linearGradient(
        Gradient(colors: [palette.carved.lipLo.color, palette.carved.lipHi.color]),
        startPoint: topGradStart,
        endPoint: botGradEnd
      )
      let cwFace = GraphicsContext.Shading.linearGradient(
        Gradient(colors: [palette.carved.faceDark.color, palette.carved.faceLit.color]),
        startPoint: topGradStart,
        endPoint: botGradEnd
      )
      let bsLip = GraphicsContext.Shading.linearGradient(
        Gradient(colors: [palette.extruded.lipHi.color, palette.extruded.lipLo.color]),
        startPoint: topGradStart,
        endPoint: botGradEnd
      )
      let bsFace = GraphicsContext.Shading.linearGradient(
        Gradient(colors: [palette.extruded.faceTop.color, palette.extruded.faceBot.color]),
        startPoint: topGradStart,
        endPoint: botGradEnd
      )
      let bpLip = GraphicsContext.Shading.linearGradient(
        Gradient(colors: [palette.primary.lipHi.color, palette.primary.lipLo.color]),
        startPoint: topGradStart,
        endPoint: botGradEnd
      )
      let bpFace = GraphicsContext.Shading.linearGradient(
        Gradient(colors: [palette.primary.faceTop.color, palette.primary.faceBot.color]),
        startPoint: topGradStart,
        endPoint: botGradEnd
      )

      // 1. Central carved flat-floor keystone
      let centerLip = poly([(20.1, 22.8), (30.9, 22.8), (39.6, 33.8), (44.9, 40.7), (32.1, 48.2), (16.4, 35.2)], cornerRadius: 2.8, outerRadius: 2.8)
      let centerFace = poly([(21.0, 24.0), (30.4, 24.0), (38.7, 34.5), (43.2, 40.4), (32.2, 46.8), (17.7, 34.9)], cornerRadius: 2.2, outerRadius: 2.2)
      context.fill(centerLip, with: cwLip)
      context.fill(centerFace, with: cwFace)

      // 2. Three extruded surrounding interlocking stone blocks
      let blocks: [([(CGFloat, CGFloat)], [(CGFloat, CGFloat)])] = [
        (
          [(3.0, 3.0), (34.4, 3.0), (30.6, 20.8), (18.7, 20.8), (14.5, 34.6), (3.0, 34.6)],
          [(4.2, 4.2), (33.0, 4.2), (29.7, 19.7), (17.8, 19.7), (13.6, 33.5), (4.2, 33.5)]
        ),
        (
          [(3.0, 36.6), (14.8, 36.6), (31.0, 49.9), (31.0, 61.0), (3.0, 61.0)],
          [(4.2, 37.8), (14.4, 37.8), (29.9, 50.4), (29.9, 59.9), (4.2, 59.9)]
        ),
        (
          [(61.0, 24.6), (61.0, 61.0), (33.0, 61.0), (33.0, 50.0), (47.9, 41.3), (42.0, 33.6)],
          [(59.9, 26.4), (59.9, 59.9), (34.2, 59.9), (34.2, 50.6), (49.6, 41.6), (43.7, 34.0)]
        ),
      ]
      for (lipPts, facePts) in blocks {
        context.fill(poly(lipPts, cornerRadius: 2.8, outerRadius: 10.5), with: bsLip)
        context.fill(poly(facePts, cornerRadius: 2.2, outerRadius: 9.4), with: bsFace)
      }

      // 3. Upper-right primary dual-polarity keystone
      let primaryLip = poly([(36.4, 3.0), (61.0, 3.0), (61.0, 22.4), (40.7, 32.0), (32.5, 21.6)], cornerRadius: 2.8, outerRadius: 10.5)
      let primaryFace = poly([(37.3, 4.2), (59.9, 4.2), (59.9, 21.6), (41.0, 30.5), (33.7, 21.3)], cornerRadius: 2.2, outerRadius: 9.4)
      context.fill(primaryLip, with: bpLip)
      context.fill(primaryFace, with: bpFace)
    }
    .shadow(color: palette.extruded.cast.color, radius: 2.5, x: 0, y: 1.5)
    .accessibilityHidden(true)
  }
}

#if os(macOS)
@MainActor
private enum MasonSnapshotExporter {
  static func exportBothThemes(to directory: String) {
    let app = NSApplication.shared
    app.setActivationPolicy(.accessory)
    let dirURL = URL(fileURLWithPath: directory, isDirectory: true)
    try? FileManager.default.createDirectory(at: dirURL, withIntermediateDirectories: true)

    let size = CGSize(width: 1180, height: 980)
    for (stone, name) in [(MasonStone.basalt, "swift_basalt.png"), (MasonStone.limestone, "swift_limestone.png")] {
      let host = NSHostingView(
        rootView: ShowcaseRootView(initialStone: stone, useMetalShader: true)
          .frame(width: size.width, height: size.height)
      )
      host.frame = CGRect(origin: .zero, size: size)

      let window = NSWindow(
        contentRect: CGRect(origin: CGPoint(x: -4000, y: -4000), size: size),
        styleMask: [.borderless],
        backing: .buffered,
        defer: false
      )
      window.contentView = host
      window.displayIfNeeded()
      RunLoop.main.run(until: Date().addingTimeInterval(0.35))
      host.layoutSubtreeIfNeeded()
      host.displayIfNeeded()

      if let rep = host.bitmapImageRepForCachingDisplay(in: host.bounds) {
        host.cacheDisplay(in: host.bounds, to: rep)
        if let png = rep.representation(using: .png, properties: [:]) {
          try? png.write(to: dirURL.appendingPathComponent(name))
        }
      }
      window.orderOut(nil)
    }
  }
}
#endif
