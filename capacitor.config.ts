import type { CapacitorConfig } from '@capacitor/cli';

// Offline-only Android app: the bundle in dist/ is shipped inside the APK and
// served from local files. Never add server.url or anything that loads remote
// content (see CLAUDE.md, "Cel dystrybucji").
const config: CapacitorConfig = {
  appId: 'io.github.ignacysa.impostor',
  appName: 'Impostor',
  webDir: 'dist',
  // --c-table from docs/design/tokens.css (dark walnut), shown behind the WebView.
  backgroundColor: '#2a1c14',
  android: {
    allowMixedContent: false,
  },
};

export default config;
