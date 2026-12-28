import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.xpeak.app',
  appName: 'XPEAK',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  ios: {
    // 'never': las franjas del reloj y de la rayita las reserva solo el CSS
    // (env(safe-area-inset-*)). Con 'automatic' iOS las reservaba además por su
    // cuenta y salían franjas negras y huecos dobles (25 dic 2026).
    contentInset: 'never',
    backgroundColor: '#ffffff',
    preferredContentMode: 'mobile',
  },
  android: {
    backgroundColor: '#080808',
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#F8F3E9',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      iosSpinnerStyle: 'small',
      spinnerColor: '#D4AF37',
      splashFullScreen: true,
      splashImmersive: true,
    },
    // La app empieza DEBAJO de la barra del reloj (overlaysWebView: false):
    // así ninguna pantalla puede meterse debajo de la hora. La franja es blanca
    // con la hora en negro. Android lo cambia al arrancar (src/lib/capacitor.ts).
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT' as never,
      backgroundColor: '#ffffff',
    },
    Keyboard: {
      // 'body' no encogía el panel (mide la pantalla, no el body) y el teclado
      // tapaba la caja del chat (25 dic 2026).
      resize: 'native',
      style: 'dark',
      resizeOnFullScreen: true,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
