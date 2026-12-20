const { withEntitlementsPlist } = require('expo/config-plugins');

/**
 * JKeeping is offline-only and uses local notifications (UNUserNotificationCenter).
 * Strip the remote APNs `aps-environment` entitlement added by expo-notifications
 * so builds work with free Personal Apple Development Teams.
 */
module.exports = function withoutPushEntitlement(config) {
  return withEntitlementsPlist(config, (mod) => {
    delete mod.modResults['aps-environment'];
    return mod;
  });
};
