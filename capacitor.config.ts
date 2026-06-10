import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.superior.erp',
  appName: 'Superior College ERP',
  webDir: '.next',           // 👈 add this
  server: {
    url: 'https://sgcwapdatown.vercel.app',
    cleartext: true,
  },
};

export default config;