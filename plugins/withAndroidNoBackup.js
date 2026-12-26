const { withAndroidManifest } = require("expo/config-plugins");

/**
 * Disables Android Auto Backup so private confession preparation and
 * spiritual journal entries are never silently backed up to cloud storage.
 */
module.exports = function withAndroidNoBackup(config) {
  return withAndroidManifest(config, (modConfig) => {
    const application = modConfig.modResults.manifest.application?.[0];
    if (application?.$) {
      application.$["android:allowBackup"] = "false";
      application.$["android:fullBackupContent"] = "false";
    }
    return modConfig;
  });
};
