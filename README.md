<p align="center">
  <img alt="Mason UI Logo" src="assets/mason-logo.png" width="128" height="128" />
</p>

# Mason UI（石匠 UI）

**Hand-polished black & white architectural stone design system** for **Web (React + Tailwind CSS v4 + WebGL + CSS `@layer`)** and **Apple platforms (SwiftUI + Metal, macOS 15+ / iOS 18+)** — unified in one repository.

- **Tailwind CSS v4 Core + Physical Material `@utility` Engine**: Native `@theme inline` token bridge (`bg-mason-*`, `text-mason-*`, `rounded-mason-*`, `h-mason-*`), composable `@utility mason-*` stone utilities (`mason-extruded`, `mason-carved`, `mason-depth-morph`, `mason-sheet`, `mason-obsidian-slab`), extended `tailwind-merge` `cn()`, and dual-mode zero-bloat distribution (`@mason-ui/react/tailwind.css` for Tailwind v4 apps & precompiled zero-Preflight `@mason-ui/react/styles.css` for non-Tailwind apps).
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
├── web/                   # @mason-ui/react — React 18/19 + Tailwind CSS v4 + React Aria + Motion + WebGL + Showcase + Tests
├── swift/                 # MasonUI — SwiftUI + Metal (macOS 15+ / iOS 18+) + MasonUIShowcase + Swift Testing
└── assets/                # Preview screenshots
```

---

## Quick Start

### 1. Web (`@mason-ui/react`)

```bash
npm install
npm run build        # TypeScript check + Vite build + dual-mode Tailwind v4 CSS + registry.json
npm run showcase     # Launch interactive Web Showcase (http://127.0.0.1:4173/)
npm run test         # Run 43 Vitest unit, hardening & Tailwind v4 contract tests
npm run test:e2e     # Run 22 Chromium + WebKit Playwright E2E tests
```

#### Option A — Tailwind CSS v4 Host App (Recommended, Shared JIT Pool)

Import Mason UI **before** `tailwindcss` in your main CSS file so `@layer` ordering stays deterministic and Tailwind v4 JIT automatically discovers Mason tokens & `@utility mason-*` classes:

```css
/* Full entry (all components, calendar, table, shaders, workbench) */
@import "@mason-ui/react/tailwind.css";
@import "tailwindcss";

/* Or lightweight core entry (buttons, surfaces, forms, navigation, feedback, overlays only) */
@import "@mason-ui/react/tailwind-core.css";
@import "tailwindcss";
```

#### Option B — Standalone / Non-Tailwind Host App (Zero-Config, Zero Preflight)

```tsx
import '@mason-ui/react/styles.css';
```

```tsx
import { Button, MasonProvider, StoneCard, toast } from '@mason-ui/react';

export function App() {
  return (
    <MasonProvider locale="en-US">
      <StoneCard title="Workbench" stone="basalt" shader interactiveLight>
        <div className="mason-carved rounded-mason-lg p-4 flex items-center gap-3">
          <Button
            variant="primary"
            className="px-6 rounded-full"
            onPress={() => toast.success('Deployed')}
          >
            Deploy
          </Button>
        </div>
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
