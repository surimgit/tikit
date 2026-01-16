// 환경변수 로드
require('dotenv').config();

module.exports = {
  expo: {
    name: "only_kakao",
    slug: "only_kakao",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "onlykakao",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    ios: {
      supportsTablet: true
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png"
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: "com.anonymous.only_kakao"
    },
    web: {
      output: "static",
      favicon: "./assets/images/favicon.png"
    },
    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
          dark: {
            backgroundColor: "#000000"
          }
        }
      ],
      [
        "@react-native-kakao/core",
        {
          // 환경변수에서 Native App Key 읽기
          // .env 파일에서 KAKAO_NATIVE_APP_KEY 값을 사용
          nativeAppKey: process.env.KAKAO_NATIVE_APP_KEY || "YOUR_KAKAO_NATIVE_APP_KEY",
          android: {
            authCodeHandlerActivity: true
          }
        }
      ]
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true
    }
  }
};
