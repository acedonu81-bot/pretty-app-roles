import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';

export const isNative = Capacitor.isNativePlatform();
export const isIOS = Capacitor.getPlatform() === 'ios';
export const isAndroid = Capacitor.getPlatform() === 'android';

/**
 * Call once on app mount. Sets up native chrome, keyboard behavior,
 * and the Android hardware back button.
 */
export async function initCapacitor(onBack?: () => boolean, waitFor?: Promise<unknown>) {
  if (!isNative) return;

  // Push nativo: registra los listeners al arrancar. Sin esto, tocar una
  // notificación abre la app en la pantalla de inicio en vez de llevar a la
  // oferta o al mensaje que la originó.
  try {
    const { escucharPushNativo } = await import('./pushNative');
    await escucharPushNativo((ruta) => {
      if (typeof window !== 'undefined') window.location.assign(ruta);
    });
  } catch { /* sin push: la app funciona igual */ }

  // Marca el body como app nativa → el CSS reserva el safe-area superior para
  // que ninguna pantalla quede tapada por la barra de estado (overlay:true).
  document.body.classList.add('is-native-app');

  // Status bar — overlay TRUE: la webview ocupa toda la pantalla (incluido bajo
  // la barra de estado). El feed fullscreen se ve completo y los controles de
  // UI respetan el safe-area (var(--sat)) para no quedar tapados por la hora/
  // batería. Con overlay:false la barra recortaba la parte superior del feed.
  try {
    // En iPhone las pantallas son blancas: hora y batería en oscuro para que se lean.
    await StatusBar.setStyle({ style: isAndroid ? Style.Dark : Style.Light });
    if (isAndroid) {
      await StatusBar.setOverlaysWebView({ overlay: true });
    } else {
      await StatusBar.setBackgroundColor({ color: '#080808' });
    }
  } catch { /* ignore on web */ }

  // Keyboard — push content up instead of overlapping
  try {
    await Keyboard.setAccessoryBarVisible({ isVisible: false });
  } catch { /* ignore on web */ }

  // Android hardware back button
  App.addListener('backButton', ({ canGoBack }) => {
    const handled = onBack?.();
    if (!handled) {
      if (canGoBack) {
        window.history.back();
      } else {
        App.minimizeApp();
      }
    }
  });

  // Hide splash after app is ready — si se pasó una promesa a esperar
  // (resolución de sesión), el splash se queda hasta que resuelva o
  // pasen 2s como tope de seguridad para no bloquear la app si algo falla.
  if (waitFor) {
    await Promise.race([waitFor, new Promise((r) => setTimeout(r, 2000))]);
  }
  await SplashScreen.hide({ fadeOutDuration: 300 });
}

/**
 * Returns safe-area insets as CSS custom properties string.
 * Use on the root element when running natively.
 */
export function safeAreaStyle(): React.CSSProperties {
  if (!isNative) return {};
  return {
    paddingTop: 'env(safe-area-inset-top)',
    paddingBottom: 'env(safe-area-inset-bottom)',
    paddingLeft: 'env(safe-area-inset-left)',
    paddingRight: 'env(safe-area-inset-right)',
  } as React.CSSProperties;
}
