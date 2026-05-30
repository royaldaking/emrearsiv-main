import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.poron.arsiv',
  appName: 'Poron',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  }
};

export default config;