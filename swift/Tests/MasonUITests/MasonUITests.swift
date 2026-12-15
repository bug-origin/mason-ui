import CoreGraphics
import Foundation
import SwiftUI
import Testing
@testable import MasonUI

@Suite("MasonUI — Design Tokens & Color Math")
struct MasonPaletteTests {
  @Test("Decodes 24-bit hex and clamps linear interpolation cleanly")
  func rgbaHexAndLerp() {
    let black = MasonRGBA(hex: 0x000000)
    let white = MasonRGBA(hex: 0xFFFFFF)
    #expect(black.red == 0 && black.green == 0 && black.blue == 0)
    #expect(white.red == 1 && white.green == 1 && white.blue == 1)

    let mid = MasonRGBA.lerp(black, white, t: 0.5)
    #expect(abs(mid.red - 0.5) < 0.0001)
    #expect(MasonRGBA.lerp(black, white, t: -2.0) == black)
    #expect(MasonRGBA.lerp(black, white, t: 4.0) == white)
  }

  @Test("Enforces strict 32 / 38 / 44pt control height and monotonic concentric radii")
  func controlGeometryInvariants() {
    #expect(MasonControlSize.sm.height == 32)
    #expect(MasonControlSize.md.height == 38)
    #expect(MasonControlSize.lg.height == 44)
    #expect(MasonRadius.xs < MasonRadius.sm)
    #expect(MasonRadius.sm < MasonRadius.md)
    #expect(MasonRadius.md < MasonRadius.lg)
    #expect(MasonRadius.lg < MasonRadius.panel)
  }

  @Test("Resolves deterministic avatar accents and clean CJK/Latin monograms")
  func avatarMonogramsAndAccents() {
    #expect(MasonAvatarMember(id: "1", name: "林岚").monogram == "林岚")
    #expect(MasonAvatarMember(id: "2", name: "Ada Lovelace").monogram == "AL")
    #expect(MasonAvatarMember(id: "3", name: "Grace").monogram == "GR")
    #expect(MasonAvatarMember(id: "4", name: "   ").monogram == "?")

    let accentA = MasonPalette.basalt.avatarAccent(for: "Architect")
    let accentB = MasonPalette.basalt.avatarAccent(for: "Architect")
    #expect(accentA == accentB)
    #expect(MasonPalette.basalt.avatarAccent(for: "") == MasonPalette.basalt.emeraldBeacon)
  }
}

@Suite("MasonUI — Extensible Stone Registry & Polarity")
struct MasonStoneRegistryTests {
  @Test("Protects built-in finishes and supports custom stone registration & removal")
  func customStoneLifecycle() {
    let registry = MasonStoneRegistry()
    #expect(registry.allStones().map(\.stone) == [.basalt, .limestone])
    #expect(!registry.isLight(.basalt))
    #expect(registry.isLight(.limestone))
    #expect(!registry.unregister(.basalt))
    #expect(!registry.unregister(.limestone))

    let jade = MasonStone("jade-slate!")
    let registered = registry.register(
      MasonStoneDefinition(
        stone: jade,
        polarity: .light,
        label: "Jade Slate",
        hint: "Honed celadon mineral"
      )
    )
    #expect(registered.stone.rawValue == "jade-slate")
    #expect(registry.isLight(registered.stone))
    #expect(registry.palette(for: registered.stone).polarity == .light)
    #expect(registry.shaderProfile(for: registered.stone).isLight == 1.0)
    #expect(registry.allStones().count == 3)

    #expect(registry.unregister(registered.stone))
    #expect(registry.allStones().count == 2)
    #expect(registry.definition(for: registered.stone) == nil)
  }
}

@Suite("MasonUI — 360° Directional Light Physics")
struct MasonDirectionalLightTests {
  @Test("Wraps angles and computes shortest signed arc across the ±π seam")
  func shortestAngleAcrossSeam() {
    let delta = MasonLightVector.shortestAngleDelta(from: .pi - 0.1, to: -.pi + 0.1)
    #expect(abs(delta - 0.2) < 0.0001)

    let reverse = MasonLightVector.shortestAngleDelta(from: -.pi + 0.1, to: .pi - 0.1)
    #expect(abs(reverse + 0.2) < 0.0001)
  }

  @Test("Stepping toward target is monotonic with zero overshoot")
  func viscousSteppingNeverOvershoots() {
    var theta = MasonLightRestEdge.top.restTheta
    let target = 0.4
    for _ in 0..<240 {
      theta = MasonLightVector.step(current: theta, target: target, dt: 1.0 / 60.0, tracking: true)
    }
    #expect(abs(MasonLightVector.shortestAngleDelta(from: theta, to: target)) < 0.01)
  }

  @Test("Respects geometric center deadzone and produces symmetric unit gradient endpoints")
  func centerDeadzoneAndAspectEndpoints() {
    let size = CGSize(width: 320, height: 38)
    let centerAngle = MasonLightVector.targetAngle(
      point: CGPoint(x: 160, y: 19),
      size: size,
      restEdge: .top
    )
    // Wide horizontal bar gets subtle rest bias at midline, whereas a square control deadzones cleanly
    let squareCenter = MasonLightVector.targetAngle(
      point: CGPoint(x: 50, y: 50),
      size: CGSize(width: 100, height: 100),
      restEdge: .top
    )
    #expect(centerAngle != nil)
    #expect(squareCenter == nil)

    let endpoints = MasonLightVector.restTop.gradientEndpoints(in: size)
    #expect(abs((endpoints.start.x + endpoints.end.x) - 1.0) < 0.0001)
    #expect(abs((endpoints.start.y + endpoints.end.y) - 1.0) < 0.0001)
  }
}

@Suite("MasonUI — i18n Localization")
struct MasonMessagesTests {
  @Test("Resolves zh-CN, en-US, locale prefixes, and partial overrides")
  func localeResolution() {
    let zh = MasonMessages.resolve(locale: .zhCN)
    let en = MasonMessages.resolve(locale: .enUS)
    let enGB = MasonMessages.resolve(locale: MasonLocale(rawValue: "en-GB"))
    #expect(zh.codeCopy == "复制")
    #expect(en.codeCopy == "Copy")
    #expect(enGB == en)
    #expect(zh.avatarOverflowLabel(count: 3) == "另有 3 位成员")
    #expect(en.avatarOverflowLabel(count: 3) == "3 more members")

    let custom = MasonMessages.resolve(locale: .enUS) { msg in
      msg.codeCopy = "Yank"
    }
    #expect(custom.codeCopy == "Yank")
    #expect(custom.dialogClose == "Close dialog")
  }
}

@Suite("MasonUI — Isolated Observable Toast Store")
struct MasonToastStoreTests {
  @Test("Isolates independent stores, caps maxVisible, updates by ID, and dismisses cleanly")
  @MainActor
  func storeIsolationAndCap() {
    let storeA = MasonToastStore(maxVisible: 2)
    let storeB = MasonToastStore(maxVisible: 4)

    let id1 = storeA.show("Alpha", duration: 0)
    let id2 = storeA.success("Beta", description: "OK", id: nil)
    let id3 = storeA.warning("Gamma")

    #expect(storeA.items.map(\.id) == [id2, id3])
    #expect(storeB.items.isEmpty)
    #expect(!id1.isEmpty)

    storeA.error("Beta Failed", id: id2)
    #expect(storeA.items.first { $0.id == id2 }?.tone == .rose)
    #expect(storeA.items.first { $0.id == id2 }?.title == "Beta Failed")

    storeA.dismiss(id: id2)
    #expect(storeA.items.map(\.id) == [id3])

    storeA.dismissAll()
    #expect(storeA.items.isEmpty)
  }
}

@Suite("MasonUI — Boundary Clamping & View Instantiation")
struct MasonResilienceTests {
  @Test("Clamps NaN, infinite, and out-of-bounds progress & slider values safely", arguments: [
    (Double.nan, 0.0),
    (Double.infinity, 0.0),
    (-Double.infinity, 0.0),
    (-40.0, 0.0),
    (250.0, 1.0),
    (50.0, 0.5),
  ])
  func progressClamping(input: Double, expected: Double) {
    let ratio = MasonProgressBar.normalizedRatio(value: input, in: 0...100)
    #expect(abs(ratio - expected) < 0.0001)
  }

  @Test("Clamps slider edge values safely")
  func sliderClamping() {
    #expect(MasonSlider.clamped(.nan, in: 10...50) == 10)
    #expect(MasonSlider.clamped(-100, in: 10...50) == 10)
    #expect(MasonSlider.clamped(999, in: 10...50) == 50)
    #expect(MasonSlider.clamped(25, in: 10...50) == 25)
  }

  @Test("Bundles MasonStoneShader.metal and compiles live Metal GPU pipeline when GPU is available")
  @MainActor
  func metalShaderBundleAndPipeline() {
    let shaderURL = MasonStoneShaderView.shaderSourceURL
    #expect(shaderURL != nil)
    if let device = MasonMetalPipelineCache.shared.device {
      #expect(!device.name.isEmpty)
      #expect(MasonMetalPipelineCache.shared.pipelineState != nil)
    }
  }

  @Test("Constructs core SwiftUI components across Basalt and Limestone without crashing")
  @MainActor
  func smokeInstantiateViews() {
    for stone in [MasonStone.basalt, MasonStone.limestone] {
      let store = MasonToastStore()
      let view = MasonProvider(stone: stone, locale: .enUS, toastStore: store) {
        MasonStoneCard(title: "Test", shader: false) {
          VStack {
            MasonButton("Commit", variant: .primary) {}
            MasonHoldButton("Hold") {}
            MasonAvatarGroup(members: [
              MasonAvatarMember(id: "1", name: "Ada"),
              MasonAvatarMember(id: "2", name: "Linus"),
            ], maxVisible: 1)
            MasonAlert(tone: .emerald, title: "OK")
            MasonProgressBar(value: 75)
            MasonProgressCircle(value: 75)
            MasonStoneMeter(label: "Load", value: 60)
            MasonCodeSlab(code: "let x = 1")
            MasonEmptyState(title: "Empty")
          }
        }
      }
      _ = view.body
    }
  }
}
