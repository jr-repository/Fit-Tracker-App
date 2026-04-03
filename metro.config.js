const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);

// Menambahkan dukungan modul ES
config.resolver.sourceExts = [...config.resolver.sourceExts, 'mjs', 'cjs'];

// Memastikan Zustand bisa dibaca oleh Metro Web
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'zustand' || moduleName.startsWith('zustand/')) {
    return {
      filePath: require.resolve(moduleName),
      type: 'sourceFile',
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;