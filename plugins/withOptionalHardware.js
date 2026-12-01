const { withAndroidManifest } = require("@expo/config-plugins");

module.exports = function withOptionalHardware(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    const application = manifest.application?.[0];

    if (!application) {
      throw new Error("Android manifest is missing its application element");
    }

    manifest.$["xmlns:tools"] ||= "http://schemas.android.com/tools";
    application["meta-data"] ||= [];

    const mlKitDependencies = application["meta-data"].find(
      (item) =>
        item.$?.["android:name"] ===
        "com.google.mlkit.vision.DEPENDENCIES"
    );

    if (mlKitDependencies) {
      mlKitDependencies.$["android:value"] = "barcode_ui,subject_segment";
      mlKitDependencies.$["tools:replace"] = "android:value";
    } else {
      application["meta-data"].push({
        $: {
          "android:name": "com.google.mlkit.vision.DEPENDENCIES",
          "android:value": "barcode_ui,subject_segment",
          "tools:replace": "android:value"
        }
      });
    }

    const features = [
      "android.hardware.screen.portrait",
      "android.hardware.wifi"
    ];

    manifest["uses-feature"] ||= [];

    for (const name of features) {
      const existing = manifest["uses-feature"].find(
        (feature) => feature.$?.["android:name"] === name
      );

      if (existing) {
        existing.$["android:required"] = "false";
      } else {
        manifest["uses-feature"].push({
          $: {
            "android:name": name,
            "android:required": "false"
          }
        });
      }
    }

    return config;
  });
};