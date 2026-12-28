package com.xpeak.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Android 15 (SDK 35+) dibuja de borde a borde por defecto. Con WindowCompat
        // se comporta igual en todas las versiones.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        reservarBarras();
        crearCanalDeAvisos();

        // El WebView de Android bloquea cookies de terceros por defecto — sin
        // esto, el iframe de Cloudflare Turnstile (challenges.cloudflare.com,
        // usado en el captcha de login/registro) nunca completa su verificación
        // y el widget se queda en blanco para siempre, bloqueando el login.
        // No afecta a la web (xpeak.es en navegador normal), solo a esta app.
        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(bridge.getWebView(), true);
    }

    /**
     * La app empieza debajo del reloj y acaba encima de la barra de gestos y del
     * teclado, con la franja en blanco, igual que en iPhone. Así ninguna pantalla
     * puede quedar tapada. Sustituye al reparto de Capacitor (SystemBars), que deja
     * pasar los márgenes a la web y obliga a cada pantalla a reservarlos.
     */
    private void reservarBarras() {
        View contenedor = (View) bridge.getWebView().getParent();
        contenedor.setBackgroundColor(Color.WHITE);
        int barras = WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout();
        ViewCompat.setOnApplyWindowInsetsListener(contenedor, (v, insets) -> {
            Insets b = insets.getInsets(barras);
            Insets teclado = insets.getInsets(WindowInsetsCompat.Type.ime());
            v.setPadding(b.left, b.top, b.right, Math.max(b.bottom, teclado.bottom));
            return new WindowInsetsCompat.Builder(insets)
                .setInsets(barras, Insets.NONE)
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE)
                .build();
        });
        ViewCompat.requestApplyInsets(contenedor);
    }

    /** Sin un canal propio, Android agrupa los avisos en «Varios» y no los enseña en pantalla. */
    private void crearCanalDeAvisos() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel canal = new NotificationChannel(
            "avisos", "Mensajes y solicitudes", NotificationManager.IMPORTANCE_HIGH);
        getSystemService(NotificationManager.class).createNotificationChannel(canal);
    }
}
