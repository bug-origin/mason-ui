// swift-tools-version: 6.2
import PackageDescription

let package = Package(
  name: "MasonUI",
  defaultLocalization: "zh-Hans",
  platforms: [
    .macOS(.v15),
    .iOS(.v18),
  ],
  products: [
    .library(
      name: "MasonUI",
      targets: ["MasonUI"]
    ),
    .executable(
      name: "MasonUIShowcase",
      targets: ["MasonUIShowcase"]
    ),
  ],
  targets: [
    .target(
      name: "MasonUI",
      path: "swift/Sources/MasonUI",
      resources: [
        .copy("Resources/MasonStoneShader.metal"),
      ],
      swiftSettings: [
        .enableUpcomingFeature("NonisolatedNonsendingByDefault"),
      ]
    ),
    .executableTarget(
      name: "MasonUIShowcase",
      dependencies: ["MasonUI"],
      path: "swift/Sources/MasonUIShowcase",
      resources: [
        .copy("Resources/mason-logo.png"),
      ],
      swiftSettings: [
        .defaultIsolation(MainActor.self),
        .enableUpcomingFeature("NonisolatedNonsendingByDefault"),
      ]
    ),
    .testTarget(
      name: "MasonUITests",
      dependencies: ["MasonUI"],
      path: "swift/Tests/MasonUITests",
      swiftSettings: [
        .enableUpcomingFeature("NonisolatedNonsendingByDefault"),
      ]
    ),
  ],
  swiftLanguageModes: [.v6]
)
