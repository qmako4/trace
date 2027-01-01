// Adds the camera test on top of app.json when APP_VARIANT=camera-test.
// It has its own name and bundle ID, so it installs beside Trace.
module.exports = ({ config }) => {
  if (process.env.APP_VARIANT !== "camera-test") return config;
  return {
    ...config,
    name: "Trace Camera Test",
    scheme: "trace-camera-test",
    ios: { ...config.ios, bundleIdentifier: "app.trace.client.cameratest" },
    plugins: [
      ...config.plugins,
      [
        "react-native-vision-camera-ocr-plus",
        { disableTranslate: true, disableNonLatinTextRecognition: true },
      ],
    ],
    extra: { ...config.extra, cameraTest: true },
  };
};
