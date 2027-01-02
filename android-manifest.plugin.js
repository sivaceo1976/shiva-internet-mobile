const { withAndroidManifest } = require('@expo/config-plugins');

const UPI_SCHEMES = ['upi', 'tez', 'phonepe', 'paytmmp'];

/**
 * Adds Android 11+ (API 30+) package visibility <queries> intents so
 * UPI payment apps (GPay, PhonePe, Paytm, BHIM, etc.) can be resolved
 * when launching `upi://pay?...` links.
 */
module.exports = function withUpiQueries(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;

    if (!Array.isArray(manifest.queries) || manifest.queries.length === 0) {
      manifest.queries = [{}];
    }

    const queriesEntry = manifest.queries[0];
    if (!Array.isArray(queriesEntry.intent)) {
      queriesEntry.intent = [];
    }

    const existingSchemes = new Set();
    for (const query of manifest.queries) {
      if (!Array.isArray(query.intent)) continue;
      for (const intent of query.intent) {
        if (!Array.isArray(intent.data)) continue;
        for (const dataItem of intent.data) {
          if (dataItem.$ && dataItem.$['android:scheme']) {
            existingSchemes.add(dataItem.$['android:scheme']);
          }
        }
      }
    }

    for (const scheme of UPI_SCHEMES) {
      if (existingSchemes.has(scheme)) continue;
      queriesEntry.intent.push({
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        data: [{ $: { 'android:scheme': scheme } }],
      });
    }

    return modConfig;
  });
};
