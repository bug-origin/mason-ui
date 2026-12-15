# Mason UI（石匠 UI）

**Hand-polished black & white architectural stone design system** for **Web (React + WebGL + CSS `@layer`)** and **Apple platforms (SwiftUI + Metal, macOS 15+ / iOS 18+)** — unified in one repository.

- **Pure Architectural Stone Duality**: Calibrated **Honed Basalt（精磨黑石）** and **Honed Limestone（精磨白石）**, plus runtime extensible stone registries on both Web and Swift.
- **Unified Tactile Bevel Language**: 1.5px/1.5pt extruded chamfered keycaps & floating sheets paired with CNC-carved recessed concave wells and continuous convex ↔ concave depth morphing.
- **360° Directional Studio Light**: Zero-rerender pointer tracking along the shortest bevel arc with nested hover arbitration and `prefers-reduced-motion` support.
- **Procedural Mineral Shaders**: 2-pass WebGL FBO GGX relighting on Web (`StoneShaderSurface`) and native Metal Shading Language (`MasonStoneShader.metal` + runtime GPU pipeline) on macOS & iOS.
- **Production Hardened**: Built-in `zh-CN` / `en-US` i18n, RTL logical properties, SSR-safe `useSyncExternalStore` + isolated Toast stores, Swift 6 strict concurrency, and full Vitest + Playwright + Swift Testing coverage.

---

## Visual Preview

### Web (`@mason-ui/react`)

| Honed Basalt（精磨黑石） | Honed Limestone（精磨白石） |
| :---: | :---: |
| ![Web Basalt](assets/web-basalt.png) | ![Web Limestone](assets/web-limestone.png) |

### Apple Native (`MasonUI` — SwiftUI + Metal)

| Honed Basalt（精磨黑石） | Honed Limestone（精磨白石） |
| :---: | :---: |
| ![Swift Basalt](assets/swift-basalt.png) | ![Swift Limestone](assets/swift-limestone.png) |

---

## Repository Structure

```text
mason-ui/
├── Package.swift          # Root SwiftPM manifest (add directly in Xcode / SwiftPM)
├── package.json           # Root npm workspace & convenience scripts
├── web/                   # @mason-ui/react — React 18/19 + React Aria + Motion + WebGL + Showcase + Tests
├── swift/                 # MasonUI — SwiftUI + Metal (macOS 15+ / iOS 18+) + MasonUIShowcase + Swift Testing
└── assets/                # Preview screenshots
```

---

## Quick Start

### 1. Web (`@mason-ui/react`)

```bash
npm install
npm run build        # TypeScript check + Vite library build + minified CSS + registry.json
npm run showcase     # Launch interactive Web Showcase (http://127.0.0.1:4173/)
npm run test         # Run 40 Vitest unit & contract tests
npm run test:e2e     # Run 22 Chromium + WebKit Playwright E2E tests
```

```tsx
import '@mason-ui/react/styles.css';
// Or import minimal modular CSS:
// import '@mason-ui/react/styles/core.css';
// import '@mason-ui/react/styles/components/button.css';

import { Button, MasonProvider, StoneCard, toast } from '@mason-ui/react';

export function App() {
  return (
    <MasonProvider locale="en-US">
      <StoneCard title="Workbench" stone="basalt" shader interactiveLight>
        <Button variant="primary" onPress={() => toast.success('Deployed')}>
          Deploy
        </Button>
      </StoneCard>
    </MasonProvider>
  );
}
```

See [web/README.md](web/README.md) for the complete Web API, modular exports, custom stone registration, and CSS `@layer` reference.

---

### 2. Apple Platforms (`MasonUI` — SwiftUI + Metal)

Add directly in **Xcode → Package Dependencies** or `Package.swift`:

```swift
dependencies: [
  .package(url: "https://github.com/bug-origin/mason-ui.git", branch: "main"),
]
```

Run tests or launch the native macOS Showcase app locally:

```bash
swift build
swift test
swift run MasonUIShowcase
```

```swift
import MasonUI
import SwiftUI

struct ContentView: View {
  @State private var stone: MasonStone = .basalt

  var body: some View {
    MasonProvider(stone: stone, locale: .enUS) {
      MasonStoneCard(title: "Workbench") {
        MasonButton("Deploy", variant: .primary) {
          MasonToastStore.shared.success("Deployed")
        }
      }
    }
  }
}
```

See [swift/README.md](swift/README.md) for SwiftUI modifiers, Metal shader tiers, and custom `MasonStoneRegistry` usage.

---

## License

MIT © 2026 Mason UI Contributors
