# Mason UI for Swift (`MasonUI`)

Native **SwiftUI + Metal** implementation of **Mason UI（石匠 UI）** for **macOS 15+** and **iOS 18+**, built with Swift 6 strict concurrency.

## Installation (SwiftPM / Xcode)

Add this repository directly via **Xcode → Add Package Dependencies** or `Package.swift` (the root `Package.swift` points directly to `swift/Sources/MasonUI`):

```swift
dependencies: [
  .package(url: "https://github.com/bug-origin/mason-ui.git", branch: "main"),
]
```

## Features

- **Architectural Stone Duality**: Calibrated **Honed Basalt（精磨黑石）** and **Honed Limestone（精磨白石）** palettes plus a thread-safe `Mutex`-backed `MasonStoneRegistry` for registering custom stones at runtime.
- **Native Metal Stone Shader**: Includes `MasonStoneShader.metal` (SwiftUI `[[stitchable]]` `.colorEffect` in Xcode builds) and an automatic runtime `MTKView` / `MTLDevice.makeLibrary(source:)` pipeline for SwiftPM CLI runs.
- **Continuous Extruded ↔ Carved Morphing**: `MasonBevelBackground` (`Animatable`) interpolates 1.5pt chamfered lips, face gradients, and inner/outer shadows smoothly between extruded controls and CNC-carved wells.
- **360° Directional Studio Light**: `.masonDirectionalLight(...)` glides along the shortest bevel arc with wide-bar stabilization and Reduce Motion support.
- **Built-in i18n**: `MasonMessages` ships with `zh-CN` and `en-US` presets plus partial overrides.

## Local Development

Run from the repository root:

```bash
swift build
swift test
swift run MasonUIShowcase
```
