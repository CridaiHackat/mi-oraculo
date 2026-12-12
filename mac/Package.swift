// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "MiOraculo",
    platforms: [.macOS(.v13)],
    targets: [
        .executableTarget(name: "MiOraculo", path: "Sources/MiOraculo")
    ]
)
