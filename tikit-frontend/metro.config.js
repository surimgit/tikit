// metro.config.js
const { getDefaultConfig } = require("expo/metro-config");
const exclusionList = require('metro-config/src/defaults/exclusionList');

const config = getDefaultConfig(__dirname);

// 핵심: node 조건보다 browser/react-native 쪽을 우선
config.resolver.resolverMainFields = ["react-native", "browser", "main"];

// axios 같은 패키지에서 exports 조건으로 node쪽 잡는 이슈가 있으면 꺼보면 해결되는 케이스가 많음
// config.resolver.unstable_enablePackageExports = false; 

// Node.js 모듈 폴백 설정 (axios의 crypto 모듈 사용 해결)
config.resolver.extraNodeModules = {
  crypto: require.resolve('crypto-browserify'),
  http: require.resolve('stream-http'),
  https: require.resolve('https-browserify'),
  url: require.resolve('url'),
  util: require.resolve('util'),
  stream: require.resolve('stream-browserify'),
  buffer: require.resolve('buffer'),
  path: require.resolve('path-browserify'),
  zlib: require.resolve('browserify-zlib'),
  http2: require.resolve('stream-http'), // Fallback for http2
  net: require.resolve('stream-http'),   // Fallback for net
};

module.exports = config;
