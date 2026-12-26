const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Ensure Metro resolves workspace packages in the npm monorepo
config.watchFolders = [monorepoRoot];
// OneDrive marks browser test results as reparse points. Metro should
// never follow them while resolving the shared workspace packages.
config.resolver.blockList = [
  ...[config.resolver.blockList].flat().filter(Boolean),
  /[\\/]dist[\\/]playwright[\\/]/,
  /[\\/]apps[\\/](web|server)[\\/]/,
];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

module.exports = withNativeWind(config, { input: "./global.css" });
