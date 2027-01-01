import { useState, useEffect, useRef, lazy, Suspense, useCallback } from 'react';
import { guardarRefPendiente } from '@/lib/referidos';
import { halloweenActivo } from '@/lib/halloween';
import { movemberActivo } from '@/lib/movember';
import { dia25nActivo } from '@/lib/dia25n';
import { navidadActiva } from '@/lib/navidad';
import { Estrella } from '@/components/navidad/Navidad';
import { Lazo } from '@/components/dia25n/Dia25N';
import { Bigote } from '@/components/movember/Movember';
import { SombreroBruja } from '@/components/halloween/HalloweenHero';
import { sugerirCorreo } from '@/lib/emailErrata';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Mail, Lock, User, Eye, EyeOff, ShieldCheck, FileText, MapPin, Target, BadgeCheck, Search, Wallet, Sparkles, Building2, PartyPopper, type LucideIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { recuperacionPendiente, cerrarRecuperacion, pedirRecuperacion } from '@/integrations/supabase/recuperacion';
import { toast } from 'sonner';
import { track, trackLead, logSignup, logLogin, logAuthFieldTouched } from '@/lib/track';
import { VISTA_TRAS_LOGIN } from '@/pages/Dashboard';
import TurnstileWidget from '@/components/TurnstileWidget';
import { ALL_CITIES } from '@/lib/regions';
import { isNative } from '@/lib/capacitor';
import { traducirErrorAuth } from '@/lib/authErrores';
import { isInAppBrowser as detectInAppBrowser, openInExternalBrowser } from '@/lib/inAppBrowser';
import { useMedirPermanencia } from '@/hooks/useMedirPermanencia';
import PortadaDjs from '@/components/PortadaDjs';
import CiudadBuscador from '@/components/CiudadBuscador';
import { AvisoPlanCiudad, DesayunoLateral, LineaAlta } from '@/components/AvisoPlanAlta';

import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import { REGISTRO_PENDIENTE_META } from '@/components/CookieBanner';
import { metaTrack, esRegistroOrganizador } from '@/lib/metaPixel';
import { Browser } from '@capacitor/browser';
import { App as CapacitorApp } from '@capacitor/app';

const ROLE_CONTENT: Record<string, { tagline: string; sub: string; bullets: { icon: LucideIcon; text: string }[] }> = {
  dj: {
    tagline: 'Publica tu tarifa y que te encuentren salas y promotoras.',
    sub: 'Crea tu perfil y aparece cuando busquen un DJ en tu zona.',
    bullets: [
      { icon: Wallet, text: 'Con un solo evento pagas todo el año' },
      { icon: Target, text: 'Tu perfil visible en Google y en el directorio' },
      { icon: FileText, text: 'Contratos digitales automáticos' },
      { icon: Wallet, text: 'Cobras directamente del contratante' },
    ],
  },
  staff: {
    tagline: 'Consigue trabajo de camarero en eventos reales.',
    sub: 'Salas y organizadores buscan profesionales como tú cada semana.',
    bullets: [
      { icon: Target, text: 'Tu perfil visible para empresarios de tu zona' },
      { icon: FileText, text: 'Contratos digitales sin papeleo' },
      { icon: Wallet, text: 'Cobras directamente del contratante' },
    ],
  },
  azafata: {
    tagline: 'Consigue trabajo de azafata en eventos reales.',
    sub: 'Salas y organizadores buscan azafatas como tú cada semana.',
    bullets: [
      { icon: Target, text: 'Tu perfil visible para empresarios de tu zona' },
      { icon: FileText, text: 'Contratos digitales sin papeleo' },
      { icon: Wallet, text: 'Cobras directamente del contratante' },
    ],
  },
  peluqueria: {
    tagline: 'Consigue trabajo de peluquería para eventos y clientas de tu zona.',
    sub: 'Novias, comuniones y clientas particulares buscan peluquera cada semana.',
    bullets: [
      { icon: Target, text: 'Tu perfil visible para clientas de tu zona' },
      { icon: FileText, text: 'Contratos digitales sin papeleo' },
      { icon: Wallet, text: 'Cobras directamente del contratante' },
    ],
  },
  profesional: {
    tagline: 'El directorio de referencia para profesionales de eventos.',
    sub: 'Crea tu perfil y publica tu tarifa. Tardas menos de 2 minutos.',
    bullets: [
      { icon: Target, text: 'Visible para salas y promotoras de España' },
      { icon: FileText, text: 'Contratos automáticos con PDF' },
      { icon: Wallet, text: 'Cobras directamente del contratante' },
    ],
  },
  empresario: {
    tagline: 'Encuentra DJ, staff y fotógrafo para tu evento en minutos.',
    sub: 'Profesionales verificados con tarifa pública. Contacto directo, sin intermediarios.',
    bullets: [
      { icon: Search, text: 'Filtra por ciudad, precio y disponibilidad' },
      { icon: FileText, text: 'Contrato automático, sin papeleo' },
      { icon: Wallet, text: 'Trato directo con el profesional' },
    ],
  },
  // Continúa el gancho del anuncio de Instagram "Pon tu precio" — evita el
  // salto a un mensaje genérico que no reconoce por qué la persona hizo clic.
  pontuprecio: {
    tagline: 'Pon tu precio. Deja de aceptar lo que otros imponen.',
    sub: 'Publica tu tarifa y que te contraten directamente por ella. Sin intermediarios.',
    bullets: [
      { icon: Wallet, text: 'Tú decides tu tarifa' },
      { icon: Target, text: 'Tu perfil visible para salas y organizadores' },
      { icon: FileText, text: 'Contratos digitales automáticos' },
    ],
  },
};

const DEFAULT_CONTENT = {
  tagline: 'El directorio de referencia para profesionales de eventos.',
  sub: 'Publica tu perfil, consigue trabajo.',
  bullets: [
    { icon: Target, text: 'Tu perfil visible en Google y en el directorio' },
    { icon: Wallet, text: 'Cobras directamente del contratante' },
    { icon: MapPin, text: 'Visible en toda España' },
  ],
};

// Aceptación legal al pulsar (13 oct 2026), como Airbnb, Wallapop o Glovo: la
// casilla obligatoria "Acepto la Privacidad, Términos y Cookies" era un paso
// más en el móvil. Los términos se aceptan al pulsar si la frase está junto al
// botón; la privacidad es información, no algo que se acepte, y las cookies
// tienen su propio aviso. La fecha queda en terms_accepted_at.
const AceptacionLegal = ({ accion }: { accion: string }) => (
  <p className="text-[0.75rem] text-center mt-2.5 leading-relaxed" style={{ color: 'rgba(0,0,0,0.55)' }}>
    {accion} aceptas los{' '}
    <Link to="/terminos" target="_blank" className="underline" style={{ color: '#8B6A00' }}>Términos</Link>
    {' '}y la{' '}
    <Link to="/privacidad" target="_blank" className="underline" style={{ color: '#8B6A00' }}>Política de privacidad</Link>.
  </p>
);

const CLAVE_REDIRECT_GOOGLE = 'xpeak_redirect_google';

/** Marca que el Google se pulsó desde "Entrar" (no desde "Crear cuenta"). Si Google
 * devuelve una cuenta que acaba de nacer, la persona probablemente eligió otro Gmail
 * distinto al de su alta: antes se le creaba una cuenta vacía sin avisar (caso
 * Monterosso, 16 nov 2026). Ahora se le pregunta antes de seguir. */
const CLAVE_GOOGLE_DESDE_LOGIN = 'xpeak_google_desde_login';
const googleDesdeLogin = () => { try { return sessionStorage.getItem(CLAVE_GOOGLE_DESDE_LOGIN) === '1'; } catch { return false; } };
const limpiarGoogleDesdeLogin = () => { try { sessionStorage.removeItem(CLAVE_GOOGLE_DESDE_LOGIN); } catch { /* sin efecto */ } };
const esAltaNuevaDesdeLogin = (u: { created_at: string; app_metadata?: { provider?: string } }) =>
  googleDesdeLogin() && u.app_metadata?.provider === 'google' && Date.now() - new Date(u.created_at).getTime() < 3 * 60_000;

/** Adónde lleva el enlace de confirmación del correo: de vuelta a /auth ya confirmado
 * y, al entrar, al asistente de datos obligatorios (21 oct 2026). */
const enlaceConfirmacion = (site: string, correo?: string) =>
  `${site}/auth?confirmado=1&mode=login&redirect=${encodeURIComponent('/dashboard?completar=1')}${correo ? `&e=${encodeURIComponent(correo)}` : ''}`;
function leerRedirectGoogle(): string | null {
  try {
    const v = sessionStorage.getItem(CLAVE_REDIRECT_GOOGLE);
    sessionStorage.removeItem(CLAVE_REDIRECT_GOOGLE);
    return v && v.startsWith('/') && !v.startsWith('//') ? v : null;
  } catch { return null; }
}

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role') ?? '';
  const modeParam = searchParams.get('mode') ?? '';
  // Tras login → directo al swipe (experiencia principal). El dashboard clásico
  // queda accesible desde el menú ☰ del feed ("Volver a versión clásica").
  // Un ?redirect= explícito (p.ej. tras registro con onboarding) tiene prioridad.
  // Con Google, la vuelta es a /auth sin el ?redirect= (13 oct 2026: quien se
  // registraba desde el Concurso DJ acababa en el panel), así que se guarda
  // antes de salir hacia Google y se recupera aquí.
  const [redirectGoogle] = useState(leerRedirectGoogle);
  const redirectParam = searchParams.get('redirect') ?? redirectGoogle ?? '/descubrir';
  // «Mis invitaciones» es otra página, fuera de esta aplicación: se carga de verdad.
  const irA = useCallback((ruta: string) => {
    if (ruta.startsWith('/mis-invitaciones')) window.location.replace(ruta);
    else navigate(ruta, { replace: true });
  }, [navigate]);
  const refParam = searchParams.get('ref') ?? '';
  useEffect(() => { if (refParam) guardarRefPendiente(refParam); }, [refParam]);
  const confirmadoParam = searchParams.get('confirmado') === '1';
  const content = ROLE_CONTENT[roleParam] ?? DEFAULT_CONTENT;

  // Quien llega desde un anuncio de Meta (?fbclid=) sin ?mode no tiene
  // cuenta: el anuncio apuntaba a /auth a secas y caían en "Accede a XPEAK"
  // (login). 10-11 oct 2026: ~79 visitas de la campaña, 71 vieron solo esa
  // pantalla y se fueron, 0 intentos de alta. ?mode=login sigue mandando.
  const [isLogin, setIsLogin] = useState(
    modeParam === 'login' || (modeParam !== 'register' && !searchParams.has('fbclid')),
  );
  // Al volver del enlace de confirmación el correo llega en ?e= y se deja escrito:
  // solo falta la contraseña (16 nov 2026, caso Monterosso: confirmó y entró con
  // OTRO Gmail por Google, quedaron dos cuentas).
  const [email, setEmail] = useState(() => {
    if (searchParams.get('confirmado') !== '1') return '';
    const e = (searchParams.get('e') ?? '').trim();
    // Solo se precarga el campo: se valida forma y longitud, y no se da por "cuenta confirmada".
    return e.length <= 254 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(e) ? e : '';
  });
  // El correo no debe quedarse en la URL (historial, Referer, analítica): se quita al leerlo.
  useEffect(() => {
    if (!searchParams.has('e') || searchParams.get('confirmado') !== '1') return;
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete('e');
      window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
    } catch { /* sin efecto */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Errata de dominio al crear cuenta ("otlook.com"): se avisa al salir del campo.
  const [correoSugerido, setCorreoSugerido] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [showParticular, setShowParticular] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  // Verificación de email para todos (21 oct 2026): quien intenta entrar sin haber
  // confirmado ve este aviso con un botón para reenviar el enlace.
  const [sinConfirmar, setSinConfirmar] = useState(false);
  const [reenvio, setReenvio] = useState<'idle' | 'enviando' | 'enviado' | 'error'>('idle');
  // ?olvide=1&e=correo abre directamente "poner contraseña nueva" con el correo
  // escrito: es el botón del correo que se manda a quien tiene la cuenta
  // confirmada pero no acierta la contraseña (caso Agüero Magic, 6 nov 2026).
  const [showForgot, setShowForgot] = useState(() => searchParams.get('olvide') === '1');
  const [forgotEmail, setForgotEmail] = useState(() => (searchParams.get('olvide') === '1' ? (searchParams.get('e') ?? '') : ''));
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  // "Soy particular": quien pidió algo sin cuenta propia no tiene contraseña y
  // el enlace del primer correo caduca. Aquí pide otro a su correo y entra
  // directo a sus conversaciones (30 oct 2026, caso Patricia). ?acceso=1&e=
  // llega desde los correos de mensaje nuevo y abre el panel con el correo puesto.
  const [showAcceso, setShowAcceso] = useState(searchParams.get('acceso') === '1');
  const [accesoEmail, setAccesoEmail] = useState(searchParams.get('e') ?? '');
  const [accesoSent, setAccesoSent] = useState(false);
  const [accesoLoading, setAccesoLoading] = useState(false);
  const [accesoCaptcha, setAccesoCaptcha] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  // Correo de Google recién creado desde "Entrar": hay que confirmar si era lo que quería.
  const [googleNuevo, setGoogleNuevo] = useState<string | null>(null);
  const [googleNuevoBusy, setGoogleNuevoBusy] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  // Vuelta del correo de "restablecer contraseña": ver integrations/supabase/recuperacion.ts.
  // Mientras se abre, ningún aviso de sesión puede llevar al panel.
  const [recuperacion] = useState(recuperacionPendiente);
  const recuperando = useRef(!!recuperacion && recuperacion.tipo !== 'gastado');
  // Se enseña de qué cuenta es: un enlace ajeno no debe pasar por el tuyo.
  const [correoRecuperado, setCorreoRecuperado] = useState('');
  const [abriendoEnlace, setAbriendoEnlace] = useState(recuperando.current);
  const [enlaceGastado, setEnlaceGastado] = useState(recuperacion?.tipo === 'gastado');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const isRegistering = useRef(false);
  // Marca si goAfterLogin (disparado por SIGNED_IN) ya navegó, para que el
  // fallback de seguridad tras signInWithPassword no navegue una segunda vez.
  const loggedInNavigated = useRef(false);
  // Bloquea reentradas de handleSubmit desde el primer instante. `loading`
  // (estado React) no sirve aquí: solo se activa tras pasar la validación de
  // campos, así que un doble tap en móvil con campos vacíos disparaba el
  // validate dos veces y apilaba el mismo toast "Completa todos los campos"
  // dos veces (visto en grabación real de Clarity, 2 oct).
  const submitInFlight = useRef(false);
  // Vuelta de Google con ?code=... — el SDK aún no ha intercambiado el código
  // por una sesión. Sin esta pantalla, el usuario ve el login "normal" y le da
  // otra vez, lo que pisa el code_verifier PKCE del primer intento y rompe el login.
  const [oauthCallbackPending, setOauthCallbackPending] = useState(() => searchParams.has('code'));
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  // El token de Turnstile es de un solo uso: tras un intento fallido Supabase
  // ya lo ha consumido y el siguiente envío (p. ej. pasar de "Entrar" a "Crear
  // cuenta") fallaba por captcha. Cambiar la key vuelve a montar el widget.
  const [captchaKey, setCaptchaKey] = useState(0);
  const renewCaptcha = () => { setCaptchaToken(null); setCaptchaKey(k => k + 1); };
  // Turnstile caduca y se renueva solo cada pocos minutos: registrar el captcha
  // solo la primera vez por visita. Antes cada renovación contaba como actividad
  // y una pestaña de /auth abierta aparecía "online" para siempre (16 nov 2026).
  const captchaLogged = useRef(false);
  // Login fallido con credenciales inválidas: casi siempre es alguien nuevo
  // que llegó al formulario de entrar (los "Unirse" del blog apuntaban a /auth)
  // y metió email+contraseña sin tener cuenta. Se le ofrece crearla ahí mismo.
  const [loginFailed, setLoginFailed] = useState(false);
  // Alta con un correo que ya tiene cuenta: Supabase responde "éxito" sin mandar
  // nada (identities vacío). Antes salía "¡Revisa tu email!" y el correo nunca
  // llegaba: caso Agüero Magic, 6 nov 2026, repitió el alta dos veces.
  const [correoYaExiste, setCorreoYaExiste] = useState(false);
  const [forgotCaptchaToken, setForgotCaptchaToken] = useState<string | null>(null);
  const [turnstileStalled, setTurnstileStalled] = useState(false);
  // 9 dic 2026: el botón salía bloqueado en "Verificando seguridad…" hasta que
  // llegaba el token (124 de 434 sesiones lo vieron atascado). Ahora se puede
  // pulsar siempre: si el token aún no ha llegado, se espera y se envía solo.
  const [esperandoCaptcha, setEsperandoCaptcha] = useState(false);
  const formAuthRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!esperandoCaptcha) return;
    if (captchaToken) {
      setEsperandoCaptcha(false);
      const f = formAuthRef.current;
      // requestSubmit no existe en Safari < 16.
      if (f?.requestSubmit) f.requestSubmit();
      else f?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }
    else if (turnstileStalled) setEsperandoCaptcha(false);
  }, [esperandoCaptcha, captchaToken, turnstileStalled]);

  // Al crear cuenta la contraseña se ve por defecto: se escribía a ciegas en el
  // móvil, una errata dejaba la cuenta inaccesible y la persona acababa creando
  // la cuenta otra vez (caso Agüero Magic, 6 nov 2026). El ojo permite ocultarla.
  useEffect(() => { if (!isLogin) setShowPassword(true); }, [isLogin]);

  useEffect(() => {
    track('auth_view', { mode: isLogin ? 'login' : 'register', role: roleParam || 'none' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!recuperacion) return;
    cerrarRecuperacion();
    if (recuperacion.tipo === 'gastado') { track('auth_recuperar_enlace', { ok: false, motivo: 'gastado' }); return; }
    const abrir = recuperacion.tipo === 'sesion'
      ? supabase.auth.setSession({ access_token: recuperacion.access_token, refresh_token: recuperacion.refresh_token })
      : supabase.auth.exchangeCodeForSession(recuperacion.code);
    abrir.then(({ data, error }) => {
      setCorreoRecuperado(data.session?.user.email ?? '');
      return !error && !!data.session;
    }, () => false).then((ok) => {
      track('auth_recuperar_enlace', { ok, motivo: ok ? 'abierto' : 'fallo' });
      setAbriendoEnlace(false);
      if (ok) { setShowRecovery(true); return; }
      recuperando.current = false;
      setEnlaceGastado(true);
    });
  }, [recuperacion]);

  useEffect(() => {
    // Destino tras login: SIEMPRE el dashboard, en la vista Explorar (mapa de
    // categorías) — nunca la última vista guardada en localStorage, que es lo
    // que resolverVistaInicial usaría por defecto (11 sep 2026: el usuario
    // pidió que el login no aterrice "donde se invente"). Pasar `view:
    // 'explorar'` explícito en el state gana esa prioridad sin tocar
    // resolverVistaInicial, así que navegar DENTRO de la app y recargar sigue
    // respetando la última vista como antes.
    //
    // Antes, un perfil completo caía directo en el feed swipe de /descubrir.
    // El swipe no termina de funcionar como el de Instagram y hay gente que se
    // encontraba ahí metida sin haberlo pedido; la vista clásica cumple mejor
    // como entrada. El swipe sigue disponible en /descubrir para quien lo
    // busque a propósito (decisión del usuario, 7 sep 2026).
    //
    // Se respeta un ?redirect= explícito distinto del feed: ese sí lo pidió
    // alguien (enlace de email, vuelta de OAuth a una sección concreta).
    const goAfterLogin = async (_userId: string) => {
      loggedInNavigated.current = true;
      limpiarGoogleDesdeLogin();
      if (redirectParam !== '/descubrir') { irA(redirectParam); return; }
      navigate('/dashboard', { replace: true, state: { view: VISTA_TRAS_LOGIN } });
    };

    // Cuenta de Google que acaba de nacer tras pulsar Google en "Entrar": no se entra
    // hasta que la persona confirme que ese es el correo que quiere.
    const entrarOPreguntar = (user: { id: string; email?: string; created_at: string; app_metadata?: { provider?: string } }) => {
      if (recuperando.current) return;
      if (esAltaNuevaDesdeLogin(user)) {
        setGoogleNuevo(user.email ?? '');
        setOauthCallbackPending(false);
        track('auth_google_cuenta_nueva_aviso');
        return;
      }
      goAfterLogin(user.id);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && !isRegistering.current) entrarOPreguntar(session.user);
      else if (oauthCallbackPending) setOauthCallbackPending(false);
    });

    // Vuelta del login de Google en la app nativa: Browser.open() abrió
    // accounts.google.com fuera de la WebView, y Google redirige al deep link
    // com.xpeak.app://auth?code=... en vez de a una URL web. iOS entrega esa
    // URL aquí en vez de cargarla, así que hay que cerrar el navegador y pasarle
    // el código a Supabase a mano — sin esto la sesión nunca se crea y el
    // usuario se queda mirando la pantalla de Google en Safari/browser in-app.
    let urlOpenHandle: { remove: () => void } | undefined;
    if (isNative) {
      CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
        if (!url.startsWith('com.xpeak.app://auth')) return;
        await Browser.close().catch(() => {});
        const parsed = new URL(url.replace('com.xpeak.app://', 'https://placeholder/'));
        const code = parsed.searchParams.get('code');
        if (!code) return;
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          console.error('[Auth] exchangeCodeForSession error:', error);
          authAlert('Error al completar el login con Google. Inténtalo de nuevo.');
          setGoogleLoading(false);
        }
        // exchangeCodeForSession crea la sesión y dispara SIGNED_IN en el
        // onAuthStateChange de abajo, que hace la redirección.
      }).then((handle) => { urlOpenHandle = handle; });
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setShowRecovery(true);
        return;
      }
      if (isRegistering.current) return;
      if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        // El registro por email/password trackea signup/trackLead justo tras
        // supabase.auth.signUp() (línea ~468), pero el alta por Google OAuth
        // nunca pasa por ahí: Google redirige aquí con la sesión ya creada,
        // directa a SIGNED_IN, y hasta ahora nada distinguía "primera vez que
        // entra" de "login normal" — el sign_up de altas por Google (el canal
        // dominante en GA4) nunca se registraba. Solo SIGNED_IN (no
        // INITIAL_SESSION, que dispara en cada carga con sesión ya activa) y
        // solo si created_at/last_sign_in_at están a <10s: la ventana real
        // entre que Supabase crea la cuenta y confirma el primer login.
        if (event === 'SIGNED_IN') {
          const createdAt = new Date(session.user.created_at).getTime();
          const lastSignIn = session.user.last_sign_in_at ? new Date(session.user.last_sign_in_at).getTime() : createdAt;
          if (Math.abs(lastSignIn - createdAt) < 10_000 && !esAltaNuevaDesdeLogin(session.user)) {
            const role = (session.user.user_metadata as any)?.role || 'pending';
            track('auth_success', { mode: 'register', role });
            track('sign_up', { method: 'google', role });
            trackLead('registro', { role });
            logSignup(role);
          }
        }
        entrarOPreguntar(session.user);
      } else if (oauthCallbackPending) {
        // El code_verifier no coincidía (p.ej. doble clic previo) o el código
        // ya expiró — no dejar al usuario colgado en la pantalla de carga.
        setOauthCallbackPending(false);
      }
    });
    return () => { urlOpenHandle?.remove(); subscription.unsubscribe(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, redirectParam, irA]);

  // Google bloquea OAuth en navegadores integrados (TikTok, Instagram, FB) con
  // "disallowed_useragent" — en esos casos solo ofrecemos registro por email.
  // Calculado una vez con inicializador lazy: el user agent no cambia durante
  // la vida del componente, así que releerlo en cada render es trabajo repetido.
  const [isInAppBrowser] = useState(() => detectInAppBrowser());
  // Cuánto aguantan, hasta dónde bajan y qué tocan (ver el hook).
  useMedirPermanencia();
  // Registro dentro de Instagram/Facebook: sin captcha, vía la edge function
  // signup-inapp (11 oct 2026: 34 visitas del anuncio, 0 altas, y la salida
  // a Chrome solo funcionó 1 de 34 veces). El login sigue mandando al
  // navegador: son cuentas que ya existen y no merece abrir otra puerta.
  // Apagado hasta publicar la edge function signup-inapp y su tabla: sin
  // ellas el alta fallaría. Mientras, el registro también usa el aviso.
  const INAPP_SIGNUP_ENABLED = false;
  const inAppSignup = INAPP_SIGNUP_ENABLED && isInAppBrowser && !isLogin;
  const [honeypot, setHoneypot] = useState('');


  // Botón del banner del concurso: pasa a registro (si estaba en login) y sube al
  // formulario sin salir de /auth.
  const handleOpenInBrowser = () => {
    track('inapp_escape_click');
    openInExternalBrowser();
  };

  const handleCopyAuthLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => toast.success('Enlace copiado: pégalo en Chrome o Safari'))
      .catch(() => authAlert('Copia el enlace de la barra de arriba y ábrelo en Chrome o Safari'));
  };

  // "Sí, es mi primera vez": la cuenta se queda y se cuenta como alta.
  const confirmarGoogleNuevo = () => {
    limpiarGoogleDesdeLogin();
    track('auth_google_cuenta_nueva_confirmada');
    track('auth_success', { mode: 'register', role: 'pending' });
    track('sign_up', { method: 'google', role: 'pending' });
    trackLead('registro', { role: 'pending' });
    logSignup('pending');
    setGoogleNuevo(null);
    if (redirectParam !== '/descubrir') { irA(redirectParam); return; }
    navigate('/dashboard', { replace: true, state: { view: VISTA_TRAS_LOGIN } });
  };

  // "No, uso otro correo": se borra la cuenta vacía que se acaba de crear y se sale.
  const rechazarGoogleNuevo = async () => {
    setGoogleNuevoBusy(true);
    limpiarGoogleDesdeLogin();
    track('auth_google_cuenta_nueva_rechazada');
    try { await supabase.functions.invoke('delete-account', { body: { solo_si_nueva: true } }); } catch { /* si falla, queda vacía y la limpia el admin */ }
    await supabase.auth.signOut().catch(() => {});
    setGoogleNuevo(null);
    setGoogleNuevoBusy(false);
    setGoogleLoading(false);
    toast.message('Entra con el correo y la contraseña de tu registro, o con el Google que usaste.');
  };

  const handleGoogleSignIn = async () => {
    const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin);
    track('auth_google_click', { mode: isLogin ? 'login' : 'register' });
    setGoogleLoading(true);
    try {
      if (isLogin) sessionStorage.setItem(CLAVE_GOOGLE_DESDE_LOGIN, '1');
      else sessionStorage.removeItem(CLAVE_GOOGLE_DESDE_LOGIN);
    } catch { /* sin almacenamiento */ }

    // En la app nativa, Google bloquea el login OAuth dentro de la WebView de
    // Capacitor y lo fuerza a Safari — que no vuelve solo a la app porque
    // xpeak.es/auth es una URL web normal, no un deep link. Solución: pedir la
    // URL de Google sin que el SDK navegue (skipBrowserRedirect), abrirla en un
    // navegador in-app (Browser.open) que sí puede cerrarse por código, y usar
    // como redirectTo el deep link com.xpeak.app://auth — el listener
    // appUrlOpen de abajo lo captura y mete el token en Supabase manualmente.
    if (isNative) {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: 'com.xpeak.app://auth', skipBrowserRedirect: true },
      });
      if (error || !data?.url) {
        console.error('[Auth] Google OAuth error:', error);
        track('auth_google_error', { message: error?.message || 'no_url' });
        authAlert('Error al conectar con Google. Inténtalo de nuevo.');
        setGoogleLoading(false);
        return;
      }
      await Browser.open({ url: data.url, presentationStyle: 'fullscreen' });
      return;
    }

    if (redirectParam !== '/descubrir') {
      try { sessionStorage.setItem(CLAVE_REDIRECT_GOOGLE, redirectParam); } catch { /* sin almacenamiento */ }
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${SITE_URL}/auth` },
    });
    if (error) {
      console.error('[Auth] Google OAuth error:', error);
      track('auth_google_error', { message: error.message });
      authAlert(
        error.message.includes('provider') || error.message.includes('OAuth')
          ? 'Google login no está configurado. Usa email y contraseña.'
          : 'Error al conectar con Google. Inténtalo de nuevo.'
      );
      setGoogleLoading(false);
    }
  };

  const handleAccesoParticular = async (e: React.FormEvent) => {
    e.preventDefault();
    const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin);
    const correo = accesoEmail.trim().toLowerCase();
    if (!correo.includes('@')) { authAlert('Escribe tu email'); return; }
    if (!accesoCaptcha) { authAlert('Espera a que termine la verificación de seguridad e inténtalo de nuevo.'); return; }
    setAccesoLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: correo,
      options: { shouldCreateUser: false, emailRedirectTo: redirectParam.startsWith('/mis-invitaciones') ? `${SITE_URL}/auth?mode=login&acceso=1&redirect=${encodeURIComponent(redirectParam)}` : `${SITE_URL}/dashboard?view=messages`, captchaToken: accesoCaptcha },
    });
    setAccesoLoading(false);
    // Un correo sin cuenta recibe el mismo mensaje que uno con cuenta: así no se
    // revela quién está registrado. Solo se enseñan los fallos reales.
    if (error && !/signups? not allowed|not found|no user/i.test(error.message)) { authAlert(error.message); return; }
    track('auth_particular_acceso_enlace');
    setAccesoSent(true);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin);
    e.preventDefault();
    if (!forgotEmail) { authAlert('Introduce tu email'); return; }
    if (!forgotCaptchaToken) { authAlert('Espera a que termine la verificación de seguridad e inténtalo de nuevo.'); return; }
    setForgotLoading(true);
    const { error } = await pedirRecuperacion(forgotEmail.trim(), `${SITE_URL}/auth?mode=login&clave=1`, forgotCaptchaToken);
    setForgotLoading(false);
    if (error) { authAlert(traducirErrorAuth(error).texto); return; }
    setForgotSent(true);
    toast.success('Email enviado: revisa tu bandeja de entrada');
  };

  // Respaldo con alert() nativo: el toast personalizado (xpeak-toast) no
  // siempre llega a pintarse en producción tras un submit de formulario —
  // alert() bloquea y siempre se ve, así que garantiza que el usuario
  // vea por qué falló su login/registro.
  const authAlert = (message: string) => {
    toast.error(message);
    window.alert(message);
  };

  // Errores de validación con campo identificable: en vez de alert() bloqueante,
  // resalta el campo culpable y hace scroll hasta él — el alert cerraba pero
  // dejaba al usuario sin saber dónde estaba el problema (ej. checkbox legal
  // al fondo del formulario, fuera de la vista en móvil).
  const [fieldError, setFieldError] = useState<string | null>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  // Foco en el nombre al cargar SOLO en ordenador (auditoría 15 oct 2026).
  // Con autoFocus, en móvil el navegador bajaba la página ~550 px hasta el
  // campo: quien llegaba del anuncio veía medio formulario, sin el título ni
  // "¿Qué vienes a hacer?". preventScroll por si la ventana es baja.
  const nombreInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (isLogin) return;
    try {
      if (window.matchMedia('(min-width: 768px) and (pointer: fine)').matches) {
        nombreInputRef.current?.focus({ preventScroll: true });
      }
    } catch { /* sin matchMedia: sin foco automático */ }
  }, [isLogin]);
  const emailRef = useRef<HTMLDivElement>(null);
  const passwordRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const fieldRefs: Record<string, React.RefObject<HTMLElement>> = {
    name: nameRef,
    email: emailRef,
    password: passwordRef,
    city: cityRef,
  };
  const authFieldError = (field: string, message: string) => {
    toast.error(message);
    setFieldError(field);
    const el = fieldRefs[field]?.current;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const checkRateLimit = (): boolean => {
    const key = 'xpeak_login_attempts';
    const raw = localStorage.getItem(key);
    const record: { count: number; until: number } = raw ? JSON.parse(raw) : { count: 0, until: 0 };
    if (Date.now() < record.until) {
      const secs = Math.ceil((record.until - Date.now()) / 1000);
      toast.error(`Demasiados intentos. Espera ${secs}s antes de volver a intentarlo.`);
      return false;
    }
    return true;
  };

  const recordLoginFailure = () => {
    const key = 'xpeak_login_attempts';
    const raw = localStorage.getItem(key);
    const record: { count: number; until: number } = raw ? JSON.parse(raw) : { count: 0, until: 0 };
    const count = record.count + 1;
    const backoff = count >= 3 ? Math.min(15 * 2 ** (count - 3), 120) * 1000 : 0;
    localStorage.setItem(key, JSON.stringify({ count, until: Date.now() + backoff }));
  };

  const clearRateLimit = () => localStorage.removeItem('xpeak_login_attempts');

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
    return null;
  };

  // Alta sin captcha desde el webview (ver inAppSignup). La edge function crea
  // la cuenta y devuelve un token de magic link; verifyOtp no pide captcha y
  // deja la misma sesión que un signUp normal, así que el resto del flujo
  // (tracking, referidos, redirección) no cambia.
  const signUpInApp = async (email: string, password: string, data: Record<string, unknown>, website: string) => {
    const { data: res, error: fnError } = await supabase.functions.invoke('signup-inapp', {
      body: { email, password, data, website },
    });
    // Desde el 21 oct 2026 el alta en Instagram no da sesión: hay que confirmar el email.
    if (!fnError && res?.verificar) return { data: { user: null, session: null }, error: null };
    if (fnError || !res?.token_hash) {
      let message = res?.error as string | undefined;
      if (!message && fnError && 'context' in fnError) {
        try { message = (await (fnError as any).context.json())?.error; } catch { /* sin cuerpo */ }
      }
      return { data: { user: null, session: null }, error: new Error(message || 'No se pudo crear la cuenta') };
    }
    return supabase.auth.verifyOtp({ token_hash: res.token_hash, type: 'magiclink' });
  };

  // El enlace de confirmación que manda XPEAK (alta desde Instagram, generateLink)
  // vuelve con la sesión en el fragmento (#access_token=…). El cliente usa PKCE y no
  // lo recoge solo: sin esto, quien confirmaba se quedaba sin entrar o, peor, con la
  // sesión de otra cuenta abierta en ese navegador (visto en la prueba del 21 oct).
  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const access_token = h.get('access_token');
    const refresh_token = h.get('refresh_token');
    if (!access_token || !refresh_token) return;
    history.replaceState(null, '', window.location.pathname + window.location.search);
    supabase.auth.setSession({ access_token, refresh_token }).then(({ error }) => {
      if (error) { toast.error('El enlace ha caducado. Entra con tu email y contraseña.'); return; }
      track('auth_confirmacion_email', { via: 'enlace' });
    });
  }, []);

  const reenviarConfirmacion = async () => {
    if (!email) return;
    setReenvio('enviando');
    const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin);
    const { error } = await supabase.auth.resend({
      type: 'signup', email,
      options: { emailRedirectTo: enlaceConfirmacion(SITE_URL, email), captchaToken: captchaToken ?? undefined },
    });
    renewCaptcha();
    setReenvio(error ? 'error' : 'enviado');
    track('auth_reenviar_confirmacion', { ok: !error });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitInFlight.current) return;
    submitInFlight.current = true;
    try {
      track('auth_submit', { mode: isLogin ? 'login' : 'register', role: roleParam || 'none' });
      if (!email || !password) {
        track('auth_validation_error', { mode: isLogin ? 'login' : 'register', reason: 'missing_fields' });
        // Señalar el campo que falta en vez de un toast genérico: con el
        // botón grande de submit justo debajo, un aviso pequeño arriba
        // pasaba desapercibido (grabación real de Clarity, 2 oct — el
        // usuario no entendía qué le faltaba y volvía a pulsar el botón).
        authFieldError(!email ? 'email' : 'password', !email ? 'Introduce tu email' : 'Introduce tu contraseña');
        return;
      }
      if (!captchaToken && !inAppSignup) {
        if (turnstileStalled) authAlert('La verificación de seguridad no responde. Prueba a continuar con Google.');
        else setEsperandoCaptcha(true);
        return;
      }
      await submitAuth();
    } finally {
      submitInFlight.current = false;
    }
  };

  const submitAuth = async () => {
    setLoading(true);
    try {
      if (isLogin) {
        if (!checkRateLimit()) {
          track('auth_rate_limited', {});
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
        if (error) {
          recordLoginFailure();
          track('auth_error', { mode: 'login', message: error.message });
          renewCaptcha();
          if (error.message.includes('Invalid login credentials')) {
            setLoginFailed(true);
          } else if (/not confirmed/i.test(error.message) || (error as { code?: string }).code === 'email_not_confirmed') {
            setSinConfirmar(true); setReenvio('idle');
          } else {
            authAlert(error.message || 'Error de autenticación');
          }
          setLoading(false);
          return;
        }
        clearRateLimit();
        track('auth_success', { mode: 'login' });
        toast.success('¡Bienvenido de vuelta!');
        // No navegar aquí de forma inmediata: signInWithPassword resuelve
        // antes de que useAuth() (montado en Dashboard.tsx) haya terminado
        // de leer la sesión de localStorage. Navegar ya mismo ganaba esa
        // carrera y el guard de Dashboard.tsx, viendo todavía user=null por
        // un instante, expulsaba de vuelta a /auth (confirmado en producción:
        // ~13 sesiones/30 días con el patrón /auth→/dashboard→/auth en
        // <2min, sobre todo mobile). goAfterLogin() de la línea ~196,
        // enganchado a SIGNED_IN, hace esta misma navegación en cuanto la
        // sesión está de verdad lista — que en la práctica es casi
        // inmediato, signInWithPassword solo resuelve tras fijar la sesión.
        // Fallback de seguridad: si por lo que sea SIGNED_IN nunca llegara
        // (fallo interno del SDK), no dejar a alguien que sí inició sesión
        // colgado en /auth sin explicación. loggedInNavigated evita navegar
        // una segunda vez si goAfterLogin ya lo hizo (el caso normal).
        setTimeout(() => {
          if (!isRegistering.current && !loggedInNavigated.current) {
            if (redirectParam !== '/descubrir') irA(redirectParam);
            else navigate('/dashboard', { replace: true, state: { view: VISTA_TRAS_LOGIN } });
          }
        }, 2500);
      } else {
        if (!displayName.trim()) {
          track('auth_validation_error', { mode: 'register', reason: 'missing_name' });
          authFieldError('name', 'Introduce tu nombre profesional'); setLoading(false); return;
        }

        const pwdError = validatePassword(password);
        if (pwdError) {
          track('auth_validation_error', { mode: 'register', reason: 'weak_password' });
          authFieldError('password', pwdError); setLoading(false); return;
        }

        setFieldError(null);
        const safeName = displayName.trim().replace(/<[^>]*>/g, '').replace(/[\x00-\x1F\x7F]/g, '').slice(0, 60);
        if (!safeName) {
          track('auth_validation_error', { mode: 'register', reason: 'invalid_name' });
          authFieldError('name', 'El nombre no es válido.'); setLoading(false); return;
        }

        // Sin ciudad de la lista no hay alta (18 dic 2026): "España" como zona
        // se saltaba el filtro por ciudad (Madrid, etc.) y la ficha acababa
        // sin ciudad real. El empresario no ve este campo.
        if (roleParam !== 'empresario' && !city) {
          track('auth_validation_error', { mode: 'register', reason: 'missing_city' });
          authFieldError('city', 'Elige tu ciudad de la lista para continuar.'); setLoading(false); return;
        }

        // Email desechable o dominio que no recibe correo: con autoconfirm
        // activado es lo único que impide altas con emails inventados. En el
        // alta desde Instagram lo comprueba signup-inapp en el servidor. Si
        // la comprobación falla o tarda, se deja pasar (mejor un email raro
        // que perder un alta real); el trigger de la BD frena los desechables.
        if (!inAppSignup) {
          const revision = await Promise.race([
            supabase.functions.invoke('check-email', { body: { email } }).then(r => r.data as { ok?: boolean; error?: string } | null).catch(() => null),
            new Promise<null>(res => setTimeout(() => res(null), 5000)),
          ]);
          if (revision && revision.ok === false) {
            track('auth_validation_error', { mode: 'register', reason: 'email_no_recibe' });
            authFieldError('email', revision.error || 'Revisa que el email esté bien escrito.'); setLoading(false); return;
          }
        }

        isRegistering.current = true;
        const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin);
        const KNOWN_ROLES = ['dj', 'grupo-musical', 'media', 'makeup', 'peluqueria', 'staff', 'azafata', 'event_manager', 'promotor', 'empresario', 'catering', 'mago', 'humorista', 'animador', 'bailarin', 'speaker', 'photo-booth', 'food-truck', 'disco-movil', 'tecnico', 'alquiler', 'limpieza', 'navidad', 'local_eventos'];
        const signUpMeta = {
          display_name: safeName,
          role: KNOWN_ROLES.includes(roleParam) ? roleParam : 'pending',
          hourly_rate: 0,
          category: 'pending',
          // Solo el empresario puede llegar sin ciudad (no ve el selector).
          zone: city || 'España',
          marketing_consent: marketingConsent,
          // Aceptación por la frase junto al botón (ver ACEPTACION_LEGAL):
          // queda en raw_user_meta_data como prueba de cuándo aceptó.
          terms_accepted_at: new Date().toISOString(),
          // Código de invitación: si confirma el correo en otro dispositivo, se recupera de aquí.
          ...(refParam ? { ref: refParam } : {}),
        };
        const { data: signUpData, error } = inAppSignup
          ? await signUpInApp(email, password, signUpMeta, honeypot)
          : await supabase.auth.signUp({
            email,
            password,
            options: {
              data: signUpMeta,
              // Al pulsar el enlace del correo vuelve aquí ya confirmado y, si el
              // navegador es el mismo, entra directo a rellenar los datos obligatorios.
              emailRedirectTo: enlaceConfirmacion(SITE_URL, email),
              captchaToken,
            },
          });
        // Correo ya registrado: no se creó nada ni se envió ningún enlace. Se
        // lleva a entrar, con recuperar contraseña a un toque, y no se cuenta
        // como alta. Con "Confirm email" encendido (como está hoy) Supabase lo dice con
        // identities vacío; si se apagase, con el error user_already_exists.
        const correoConCuenta = error
          ? (error as { code?: string }).code === 'user_already_exists' || /already (been )?registered/i.test(error.message)
          : !!signUpData?.user && Array.isArray(signUpData.user.identities) && signUpData.user.identities.length === 0;
        if (error && !correoConCuenta) {
          track('auth_error', { mode: 'register', message: error.message });
          throw error;
        }
        if (correoConCuenta) {
          renewCaptcha();
          track('auth_correo_ya_existe', { role: roleParam || 'pending' });
          isRegistering.current = false;
          setFieldError(null);
          setIsLogin(true); setLoginFailed(false); setShowForgot(false); setForgotSent(false);
          setCorreoYaExiste(true);
          return;
        }

        setFieldError(null);
        track('auth_success', { mode: 'register', role: roleParam || 'pending' });
        // "sign_up" es el nombre estándar que GA4 reconoce automáticamente
        // como evento de registro — nunca se mandaba en ningún flujo (ni
        // email ni Google), solo auth_success (custom) y generate_lead,
        // así que el informe de altas por canal en GA4 siempre daba 0
        // (verificado 4 oct 2026: 0 sign_up en GA4 en toda la historia).
        track('sign_up', { method: 'email', role: roleParam || 'pending' });
        trackLead('registro', { role: roleParam || 'pending' });
        logSignup(roleParam || 'pending');
        // Sin consentimiento de marketing no hay píxel: se apunta y el aviso
        // de cookies (que en /auth no sale) lo manda a Meta si acepta después.
        if (esRegistroOrganizador(roleParam) && !metaTrack('CompleteRegistration', { content_name: 'Registro organizador' })) {
          try { sessionStorage.setItem(REGISTRO_PENDIENTE_META, 'Registro organizador'); } catch { /* sin efecto */ }
        }
        if (typeof window !== 'undefined' && (window as any).ttq) {
          (window as any).ttq.identify({ email });
          (window as any).ttq.track('CompleteRegistration');
        }

        // El padrino (?ref=) se apunta al iniciar sesión, desde el panel (registrarPadrinoPendiente).

        // El email de bienvenida y el aviso al admin de cada alta se mandan
        // desde el trigger handle_new_user en la base de datos, no desde
        // aqui: ese trigger corre tambien en las altas por Google OAuth, que
        // nunca pasan por este bloque (ver migracion
        // 20260910120000_emails_alta_cubren_oauth.sql).

        // (El aviso "early_adopter" se quitó el 30 sep 2026: el programa se
        // eliminó el 27 sep y la plantilla prometía "Elite 6 meses gratis".)

        if (signUpData.session) {
          toast.success('¡Cuenta creada! Bienvenido a XPEAK');
          // Registro nuevo → dashboard para completar perfil/onboarding.
          // EXCEPCIÓN: si el registro venía de un flujo que dejó trabajo a
          // medias (carrito "Mi evento" → ?redirect=/directorio/...), volver
          // ahí; si no, el borrador guardado en sessionStorage se queda
          // huérfano y la solicitud que el usuario creía enviar nunca sale.
          const explicitRedirect = searchParams.get('redirect');
          irA(explicitRedirect || '/dashboard');
        } else {
          setShowWelcome(true);
        }
        isRegistering.current = false;
      }
    } catch (err: any) {
      renewCaptcha();
      // Si el error es de un campo (contraseña filtrada, email ya registrado)
      // se resalta ese campo en vez de un alert() en inglés (28 oct 2026).
      const { campo, texto } = traducirErrorAuth(err);
      if (campo && !isLogin) authFieldError(campo, texto);
      else authAlert(texto);
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = !isLogin && password.length > 0 ? [
    { ok: password.length >= 6, label: '6+ caracteres' },
    { ok: password.length >= 8, label: 'Segura' },
  ] : null;

  const formularioOlvido = forgotSent ? (
      <p className="text-xs text-center" style={{ color: '#16a34a' }}>
        ✓ Email enviado. Revisa tu bandeja de entrada para restablecer la contraseña.
      </p>
    ) : (
      <form onSubmit={handleForgotPassword} className="space-y-2">
        <p className="text-xs mb-2" style={{ color: 'rgba(0,0,0,0.6)' }}>
          Introduce tu email y te enviamos un enlace de recuperación.
        </p>
        <div className="relative">
          <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
            autoComplete="email" inputMode="email"
            placeholder="tu@email.com" className="nightlife-input !py-2.5 !pl-9 text-base" />
        </div>
        <TurnstileWidget onVerify={setForgotCaptchaToken} onExpire={() => setForgotCaptchaToken(null)} />
        <div className="flex gap-2">
          <button type="button" onClick={() => { setShowForgot(false); setEnlaceGastado(false); }}
            className="flex-1 py-2 rounded-lg text-xs font-bold"
            style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.15)', color: '#555' }}>
            Cancelar
          </button>
          <button type="submit" disabled={forgotLoading || !forgotCaptchaToken}
            className="flex-1 py-2 rounded-lg text-xs font-bold disabled:opacity-50"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            {forgotLoading ? 'Enviando...' : 'Enviar enlace'}
          </button>
        </div>
      </form>
    );

  if (oauthCallbackPending || abriendoEnlace) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3" style={{ background: '#ffffff', color: '#222' }}>
        <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(212,175,55,0.25)', borderTopColor: '#D4AF37' }} />
        <p className="text-sm" style={{ color: 'rgba(0,0,0,0.6)' }}>{abriendoEnlace ? 'Abriendo tu enlace...' : 'Conectando con Google...'}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#ffffff', color: '#222' }}>
      <Helmet>
        <title>Acceder o Registrarse | XPEAK: Directorio Profesional de Eventos</title>
        <meta name="description" content="Únete a XPEAK. Crea tu perfil profesional como DJ, fotógrafo, staff o empresario y empieza a conectar con el sector de eventos en España." />
        <link rel="canonical" href="https://xpeak.es/auth" />
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      {/* Ambient glow */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(212,175,55,0.06) 0%, transparent 70%)', filter: 'blur(60px)' }} />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-4xl">

          {/* === SPLIT LAYOUT === */}
          <div className="flex flex-col md:flex-row md:rounded-2xl md:overflow-hidden"
            style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 8px 40px rgba(0,0,0,0.06)' }}>

            {/* LEFT — Value prop (desktop only) */}
            <div className="hidden md:flex md:flex-col md:justify-between md:w-[42%] md:p-10 md:border-r"
              style={{ background: 'rgba(212,175,55,0.05)', borderColor: 'rgba(0,0,0,0.06)' }}>

              {/* Logo */}
              <div>
                <button onClick={() => navigate('/')} className="transition-opacity hover:opacity-70 mb-8">
                  <h2 className="text-2xl font-black tracking-tight font-display text-left leading-none" style={{ color: '#111' }}>
                    {halloweenActivo() ? <span className="relative inline-block"><SombreroBruja className="absolute -top-[12px] -left-[3px] -rotate-12" />X</span> : movemberActivo() ? <span className="relative inline-block"><Bigote ancho={30} className="absolute left-1/2 -translate-x-1/2 -top-[10px] -rotate-6" />X</span> : dia25nActivo() ? <><Lazo ancho={13} className="inline-block align-[-3px] mr-1.5" />X</> : navidadActiva() ? <span className="relative inline-block"><Estrella ancho={15} className="absolute left-1/2 -translate-x-1/2 -top-[11px]" />X</span> : 'X'}<span className="text-gradient">PEAK</span>
                  </h2>
                </button>

                <h1 className="text-xl font-black leading-snug mb-3" style={{ color: '#111' }}>
                  {content.tagline}
                </h1>
                <p className="text-sm leading-relaxed mb-8" style={{ color: 'rgba(0,0,0,0.6)' }}>
                  {content.sub}
                </p>

                <div className="space-y-3.5">
                  {content.bullets.map(b => {
                    const Icon = b.icon;
                    return (
                      <div key={b.text} className="flex items-center gap-3">
                        <span className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0"
                          style={{ background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.3)' }}>
                          <Icon size={15} style={{ color: '#8B6A00' }} strokeWidth={2.2} />
                        </span>
                        <span className="text-sm font-medium" style={{ color: '#222' }}>{b.text}</span>
                      </div>
                    );
                  })}
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0"
                      style={{ background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.3)' }}>
                      <FileText size={15} style={{ color: '#8B6A00' }} strokeWidth={2.2} />
                    </span>
                    <span className="text-sm font-medium" style={{ color: '#222' }}>Contratos digitales incluidos</span>
                  </div>
                </div>
                {!isLogin && <DesayunoLateral rol={roleParam} />}
              </div>

              {/* Social proof bottom */}
              <div className="mt-10 pt-8" style={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}>
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {['L','S','M','C'].map((l,i) => (
                      <div key={i} className="w-7 h-7 rounded-full flex items-center justify-center text-[0.75rem] font-black border-2"
                        style={{ background: `hsl(${i*40+20},60%,35%)`, borderColor: '#fff', color: '#fff' }}>
                        {l}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs" style={{ color: 'rgba(0,0,0,0.6)' }}>
                    <strong style={{ color: '#111' }}>DJs, fotógrafos y staff</strong> ya consiguen trabajo aquí
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT — Form. min-w-0: sin él, la tira de fichas (≈1.200 px)
                ensanchaba la columna y la tarjeta (overflow-hidden) cortaba el
                formulario en tablet y ordenador: botón de Google sin texto y
                campos cortados (auditoría 15 oct 2026). */}
            <div id="auth-formulario" className="flex-1 min-w-0 p-6 sm:p-8 md:p-10">

              {/* Mobile logo */}
              <div className="flex flex-col items-center mb-5 md:hidden">
                <button onClick={() => navigate('/')} className="transition-opacity hover:opacity-70">
                  <h2 className="text-2xl font-black tracking-tight font-display leading-none" style={{ color: '#111' }}>
                    {halloweenActivo() ? <span className="relative inline-block"><SombreroBruja className="absolute -top-[12px] -left-[3px] -rotate-12" />X</span> : movemberActivo() ? <span className="relative inline-block"><Bigote ancho={30} className="absolute left-1/2 -translate-x-1/2 -top-[10px] -rotate-6" />X</span> : dia25nActivo() ? <><Lazo ancho={13} className="inline-block align-[-3px] mr-1.5" />X</> : navidadActiva() ? <span className="relative inline-block"><Estrella ancho={15} className="absolute left-1/2 -translate-x-1/2 -top-[11px]" />X</span> : 'X'}<span className="text-gradient">PEAK</span>
                  </h2>
                </button>
                {/* Mobile — tagline + bullets compactos (mismo contenido que el panel desktop) */}
                {!isLogin && (
                  <>
                    <p className="text-xs mt-2 text-center" style={{ color: 'rgba(0,0,0,0.6)' }}>
                      {content.tagline}
                    </p>
                    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-3">
                      {content.bullets.map(b => (
                        <span key={b.text} className="flex items-center gap-1.5 text-[0.75rem] font-medium"
                          style={{ color: '#333' }}>
                          <b.icon size={11} style={{ color: '#8B6A00' }} strokeWidth={2.4} />
                          {b.text}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Interruptor grande arriba, igual en las dos pantallas: "¿Primera vez?
                  Crear cuenta" / "¿Ya tienes cuenta? Entrar". Antes el aviso de
                  "Inicia sesión" estaba al final de un registro de 3.500 px y la
                  gente se liaba entre las dos pantallas (19 oct 2026). */}
              <div role="tablist" aria-label="Crear cuenta o entrar" className="grid grid-cols-2 gap-2 mb-5">
                {([
                  { login: false, pre: '¿Primera vez?', main: 'Crear cuenta' },
                  { login: true, pre: '¿Ya tienes cuenta?', main: 'Entrar' },
                ] as const).map(t => {
                  const activo = t.login === isLogin;
                  return (
                    <button key={t.main} type="button" role="tab" aria-selected={activo}
                      onClick={() => {
                        if (activo) return;
                        track('auth_toggle_mode', { to: t.login ? 'login' : 'register', from: 'top_tabs' });
                        setIsLogin(t.login); setLoginFailed(false); setShowForgot(false); setForgotSent(false);
                      }}
                      className="rounded-2xl py-3 px-2 text-center leading-tight transition-all hover:scale-[1.02]"
                      style={activo
                        ? { background: 'linear-gradient(135deg,#E9C866,#D4AF37)', border: '2px solid #B8941E', color: '#111', boxShadow: '0 4px 14px rgba(212,175,55,0.35)' }
                        : { background: '#fff', border: '2px solid rgba(0,0,0,0.12)', color: '#111' }}>
                      <span className="block text-[0.75rem] font-bold" style={{ color: activo ? '#5c4a12' : 'rgba(0,0,0,0.55)' }}>{t.pre}</span>
                      <span className="block text-base font-black">{t.main}</span>
                    </button>
                  );
                })}
              </div>

              {/* Heading */}
              {/* Sin título "Crear cuenta"/"Accede a XPEAK": repetía la pestaña
                  activa de arriba (auditoría 18 nov 2026). Una línea dice las dos
                  formas de entrar, porque mucha gente no veía la del correo. */}
              <p className="mb-5 text-sm" style={{ color: 'rgba(0,0,0,0.65)' }}>
                {isLogin
                  ? (isInAppBrowser || confirmadoParam ? 'Entra con tu correo y tu contraseña.' : 'Entra con Google o con tu correo y contraseña.')
                  : <LineaAlta rol={roleParam} />}
              </p>

              {/* Quien llega del anuncio de Instagram cae directo en el formulario
                  sin haber visto nada de XPEAK. /descubrir se ve sin cuenta y
                  dentro de Instagram: se le ofrece mirar antes de decidir. */}
              {isInAppBrowser && !isLogin && (
                <Link to="/descubrir" onClick={() => track('auth_ver_antes_click')}
                  className="mb-5 flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs font-bold transition-all hover:scale-[1.01]"
                  style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.35)', color: '#5c4a12' }}>
                  <span>¿Quieres ver antes qué hay? Mira perfiles reales sin registrarte.</span>
                  <span className="shrink-0" style={{ color: '#8B6A00' }}>Ver →</span>
                </Link>
              )}

              {/* Selector de tipo de cuenta — solo al registrarse.
                  Antes no existía: quien llegaba a /auth?mode=register sin más
                  veía un formulario que asumía "profesional" en todo el texto
                  ("Tu nombre profesional", "Publica tu perfil"). Un empresario
                  no tenía forma de saber que esto también era para él, y la
                  única vía era una URL con ?role=empresario que solo se
                  enlazaba desde otras páginas.
                  Las dos opciones pesan lo mismo a propósito: XPEAK necesita
                  los dos lados del mercado, y el que pide es el que no espera. */}
              {!isLogin && (
                <div className="mb-5">
                  <p className="text-[0.75rem] font-black uppercase tracking-wider mb-2" style={{ color: 'rgba(0,0,0,0.45)' }}>
                    ¿Qué vienes a hacer?
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {([
                      { rol: 'profesional', titulo: 'Ofrezco mis servicios', sub: 'DJ, camarero, fotógrafo…', icono: Sparkles },
                      { rol: 'empresario',  titulo: 'Soy empresa o sala',    sub: 'Sala, bar, empresa',       icono: Building2 },
                    ] as const).map(op => {
                      const activo = op.rol === 'empresario'
                        ? roleParam === 'empresario'
                        : roleParam !== 'empresario';
                      const Icono = op.icono;
                      return (
                        <button
                          key={op.rol}
                          type="button"
                          onClick={() => {
                            const p = new URLSearchParams(window.location.search);
                            if (op.rol === 'empresario') p.set('role', 'empresario');
                            else p.delete('role');
                            p.set('mode', 'register');
                            navigate(`/auth?${p.toString()}`, { replace: true });
                          }}
                          aria-pressed={activo}
                          className="text-left p-3 rounded-xl transition-all hover:scale-[1.02]"
                          style={activo
                            ? {
                                background: 'linear-gradient(135deg, rgba(212,175,55,0.16), rgba(184,148,30,0.08))',
                                border: '2px solid #D4AF37',
                                boxShadow: '0 4px 16px rgba(212,175,55,0.28)',
                              }
                            : {
                                background: '#fff',
                                border: '2px solid rgba(0,0,0,0.09)',
                              }}
                        >
                          <Icono size={17} style={{ color: activo ? '#8A6D0F' : 'rgba(0,0,0,0.4)' }} />
                          <p className="text-[0.8rem] font-black mt-1.5 leading-tight" style={{ color: activo ? '#6b5310' : '#111' }}>
                            {op.titulo}
                          </p>
                          <p className="text-[0.75rem] mt-0.5" style={{ color: 'rgba(0,0,0,0.5)' }}>{op.sub}</p>
                        </button>
                      );
                    })}
                  </div>
                  {/* Particular (13 oct 2026): quien organiza su boda o su
                      cumpleaños no es una empresa. Desde el anuncio de Instagram
                      tocaba "Quiero contratar", le pedían el nombre de su
                      empresa y se iba. Pide presupuesto sin registrarse, con el
                      mismo formulario que "Soy particular" de la portada. */}
                  <button type="button"
                    onClick={() => { track('auth_particular_abre'); setShowParticular(true); }}
                    className="mt-2.5 w-full text-left p-3 rounded-xl flex items-center gap-3 transition-all hover:scale-[1.01]"
                    style={{ background: '#fff', border: '2px solid rgba(0,0,0,0.09)' }}>
                    <PartyPopper size={17} className="shrink-0" style={{ color: 'rgba(0,0,0,0.4)' }} />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[0.8rem] font-black leading-tight" style={{ color: '#111' }}>Soy particular</span>
                      <span className="block text-[0.75rem] mt-0.5" style={{ color: 'rgba(0,0,0,0.5)' }}>Cumpleaños, fiesta en casa… Pide presupuesto sin registrarte</span>
                    </span>
                    <span className="shrink-0 text-xs font-black" style={{ color: '#8B6A00' }}>→</span>
                  </button>
                  {showParticular && (
                    <Suspense fallback={null}>
                      <ParticularRequestModal onClose={() => setShowParticular(false)}
                        onEnviado={() => track('auth_particular_enviado')} />
                    </Suspense>
                  )}
                </div>
              )}

              {/* === GOOGLE — primary CTA (oculto en webviews: OAuth bloqueado) === */}
              {!isInAppBrowser && !confirmadoParam && (
              <button
                type="button"
                disabled={googleLoading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl font-black transition-all hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 mb-4"
                style={{
                  background: '#fff',
                  color: '#1a1208',
                  fontSize: '1rem',
                  border: '1px solid rgba(0,0,0,0.15)',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.16)',
                }}>
                {googleLoading ? (
                  <span className="text-xs">Conectando...</span>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    {isLogin ? 'Entrar con Google' : 'Continuar con Google'}
                  </>
                )}
              </button>
              )}
              {!isInAppBrowser && !confirmadoParam && !isLogin && (
                <div className="-mt-2.5 mb-4"><AceptacionLegal accion="Al continuar con Google" /></div>
              )}

              {!isInAppBrowser && !confirmadoParam && (
              // Antes "o con email" en 12 px gris al 50 %: la gente no lo veía y
              // creía que solo se podía con Google (18 nov 2026).
              <div className="flex items-center gap-3 my-5" role="separator" aria-label="O con tu correo">
                <div className="flex-1 h-0.5 rounded-full" style={{ background: 'rgba(212,175,55,0.45)' }} />
                <span className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-black"
                  style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.55)', color: '#5c4a12' }}>
                  <Mail size={14} strokeWidth={2.4} />
                  {isLogin ? 'O entra con tu correo' : 'O regístrate con tu correo'}
                </span>
                <div className="flex-1 h-0.5 rounded-full" style={{ background: 'rgba(212,175,55,0.45)' }} />
              </div>
              )}

              <form ref={formAuthRef} onSubmit={handleSubmit} className="space-y-3">

                {/* Nombre — solo en registro */}
                {!isLogin && (
                  <div ref={nameRef} className={`relative rounded-xl ${fieldError === 'name' ? 'animate-field-shake' : ''}`}
                    style={fieldError === 'name' ? { boxShadow: '0 0 0 2px #ef4444' } : undefined}>
                    <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={displayName}
                      onChange={e => { setDisplayName(e.target.value); if (fieldError === 'name') setFieldError(null); }}
                      ref={nombreInputRef}
                      // Puede llevar el foco al cargar (ver nombreInputRef):
                      // cualquier toque fuera lo desenfoca, así que solo cuenta
                      // si escribió algo (antes un toque en el aviso de cookies
                      // salía como "tocó el nombre").
                      onBlur={() => { if (displayName.trim()) logAuthFieldTouched('name'); }}
                      placeholder={roleParam === 'dj' ? 'DJ NombreArtístico'
                        // Un empresario no tiene "nombre profesional": tiene el
                        // de su sala, empresa o el suyo propio. Pedirle lo otro
                        // le dice que esta pantalla no es para él.
                        : roleParam === 'empresario' ? 'Nombre de tu empresa o sala'
                        : 'Tu nombre profesional'}
                      maxLength={60}
                      autoComplete="name"
                      className="nightlife-input !py-3 !pl-9 text-base"
                    />
                  </div>
                )}

                {/* Ciudad — solo en registro y solo para profesionales.
                    Sin esto el alta guardaba zone:'España', que no coincide con
                    ninguna pagina de ciudad: el filtro es zone ILIKE '%Ciudad%'
                    OR city_ref = 'Ciudad'. Resultado: 5 de 8 camareros no
                    aparecian en NINGUNA /contratar-camareros/:ciudad, que es
                    justo la pagina a la que llega quien busca contratar. */}
                {!isLogin && roleParam !== 'empresario' && (
                  <div ref={cityRef} className={`rounded-xl ${fieldError === 'city' ? 'animate-field-shake' : ''}`}
                    style={fieldError === 'city' ? { boxShadow: '0 0 0 2px #ef4444' } : undefined}>
                    <CiudadBuscador value={city} onChange={c => { setCity(c); if (c && fieldError === 'city') setFieldError(null); }} onBlur={() => logAuthFieldTouched('city')} />
                    {city && <div className="mt-3 empty:hidden"><AvisoPlanCiudad rol={roleParam} ciudad={city} /></div>}
                  </div>
                )}

                {/* Email */}
                <div ref={emailRef} className={`relative rounded-xl ${fieldError === 'email' ? 'animate-field-shake' : ''}`}
                  style={fieldError === 'email' ? { boxShadow: '0 0 0 2px #ef4444' } : undefined}>
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value.trim()); setCorreoSugerido(null); setLoginFailed(false); setCorreoYaExiste(false); if (fieldError === 'email') setFieldError(null); }}
                    onBlur={() => {
                      if (isLogin) return;
                      logAuthFieldTouched('email');
                      const sugerido = sugerirCorreo(email);
                      setCorreoSugerido(sugerido);
                      if (sugerido) track('auth_email_sugerido');
                    }}
                    placeholder="tu@email.com"
                    maxLength={254}
                    autoComplete="email"
                    inputMode="email"
                    className="nightlife-input !py-3 !pl-9 text-base"
                  />
                </div>
                {!isLogin && correoSugerido && (
                  <p className="-mt-1 text-sm" role="status" style={{ color: '#7a6216' }}>
                    ¿Querías decir{' '}
                    <button type="button" className="font-bold underline"
                      onClick={() => { setEmail(correoSugerido); setCorreoSugerido(null); track('auth_email_corregido'); }}>
                      {correoSugerido}
                    </button>?
                  </p>
                )}

                {/* Password */}
                <div ref={passwordRef} className={`relative rounded-xl ${fieldError === 'password' ? 'animate-field-shake' : ''}`}
                  style={fieldError === 'password' ? { boxShadow: '0 0 0 2px #ef4444' } : undefined}>
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); if (fieldError === 'password') setFieldError(null); }}
                    onBlur={() => { if (!isLogin) logAuthFieldTouched('password'); }}
                    placeholder="Contraseña"
                    maxLength={128}
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    className="nightlife-input !py-3 !pl-9 !pr-10 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {isLogin && !showForgot && (
                  <button type="button" onClick={() => { setForgotEmail(email); setShowForgot(true); }}
                    className="-mt-1 block ml-auto py-1.5 text-sm font-bold transition-opacity hover:opacity-80"
                    style={{ color: '#8B6A00' }}>
                    ¿Olvidaste tu contraseña?
                  </button>
                )}

                {/* Password strength */}
                {passwordStrength && (
                  <div className="flex gap-3 px-1">
                    {passwordStrength.map(({ ok, label }) => (
                      <div key={label} className="flex items-center gap-1">
                        <span className="text-[0.75rem] font-bold" style={{ color: ok ? '#16a34a' : '#999' }}>{ok ? '✓' : '·'}</span>
                        <span className="text-[0.75rem]" style={{ color: ok ? '#16a34a' : '#888' }}>{label}</span>
                      </div>
                    ))}
                  </div>
                )}
                {passwordStrength && (
                  <p className="text-[0.72rem] px-1 -mt-1" style={{ color: '#888' }}>
                    Evita contraseñas típicas (123456, el nombre de tu empresa): si han salido en filtraciones de datos, no las aceptamos.
                  </p>
                )}

                {/* Marketing — opcional, nunca premarcado, no bloquea el registro */}
                {!isLogin && (
                  <label
                    htmlFor="marketing-consent"
                    className="flex items-center gap-3 cursor-pointer rounded-xl px-3 py-3.5 active:bg-black/5"
                    style={{
                      background: 'rgba(0,0,0,0.03)',
                      border: marketingConsent ? '1px solid rgba(212,175,55,0.5)' : '1px solid rgba(0,0,0,0.1)',
                    }}>
                    <input
                      id="marketing-consent"
                      name="marketingConsent"
                      type="checkbox"
                      checked={marketingConsent}
                      onChange={(e) => setMarketingConsent(e.target.checked)}
                      className="w-6 h-6 flex-shrink-0 rounded-md accent-[#D4AF37]"
                    />
                    <span className="text-xs leading-relaxed" style={{ color: 'rgba(0,0,0,0.65)' }}>
                      Quiero recibir novedades y ofertas de XPEAK por email (opcional)
                    </span>
                  </label>
                )}

                {/* Verificación anti-bot: invisible la mayoría de las veces.
                    También se monta dentro de Instagram/Facebook; si ahí se
                    cuelga, onStall muestra el aviso de abrir el navegador. */}
                {!inAppSignup && (
                  <TurnstileWidget
                    key={captchaKey}
                    onVerify={token => { if (!captchaLogged.current) { captchaLogged.current = true; track('auth_captcha_ok'); } setCaptchaToken(token); setTurnstileStalled(false); }}
                    onExpire={() => setCaptchaToken(null)}
                    onStall={() => { track('auth_captcha_atascado', { inapp: isInAppBrowser }); setTurnstileStalled(true); }}
                    onStallCleared={() => setTurnstileStalled(false)}
                  />
                )}

                {/* Caso general: navegador normal pero Turnstile bloqueado por red/VPN/
                    adblocker. Reintentar el mismo challenge en el mismo entorno bloqueado
                    casi nunca funciona — la salida real es Google OAuth, que no depende
                    de Turnstile. */}
                {!isInAppBrowser && turnstileStalled && (
                  <div className="rounded-xl px-4 py-3.5 text-xs leading-relaxed"
                    style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.3)', color: '#5c4a12' }}>
                    <p className="font-bold mb-1.5">La verificación de seguridad no responde.</p>
                    <p className="mb-2.5">
                      Puede que tu red, VPN o un bloqueador de anuncios esté impidiendo la verificación.
                      Prueba a continuar con Google en su lugar: no depende de esta verificación.
                    </p>
                    <button type="button" onClick={handleGoogleSignIn} disabled={googleLoading}
                      className="w-full py-3.5 rounded-lg font-bold text-xs transition-all hover:scale-[1.01] disabled:opacity-60"
                      style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.4)', color: '#8B6A00' }}>
                      {googleLoading ? 'Conectando…' : 'Continuar con Google'}
                    </button>
                  </div>
                )}

                {isLogin && sinConfirmar && (
                  <div className="rounded-xl p-4 text-sm" role="alert"
                    style={{ background: 'rgba(212,175,55,0.10)', border: '1px solid rgba(212,175,55,0.45)', color: '#111' }}>
                    <p className="font-bold mb-1">Aún no has confirmado tu email.</p>
                    <p className="text-xs mb-3" style={{ color: 'rgba(0,0,0,0.7)' }}>
                      Te mandamos un enlace a <strong>{email}</strong> al crear la cuenta. Púlsalo para activarla (mira también en spam).
                    </p>
                    <button type="button" onClick={reenviarConfirmacion} disabled={reenvio === 'enviando' || reenvio === 'enviado'}
                      className="xp-cta-glow w-full py-2.5 rounded-lg font-black text-sm disabled:opacity-60"
                      style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#111' }}>
                      {reenvio === 'enviando' ? 'Enviando…' : reenvio === 'enviado' ? 'Enlace reenviado: mira tu correo' : 'Reenviar el enlace'}
                    </button>
                    {reenvio === 'error' && (
                      <p className="text-xs mt-2 font-bold" style={{ color: '#b91c1c' }}>No se pudo reenviar. Espera un minuto y vuelve a probar.</p>
                    )}
                  </div>
                )}

                {isLogin && confirmadoParam && !sinConfirmar && (
                  <div className="rounded-xl p-4 text-sm" role="status"
                    style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.35)', color: '#064e3b' }}>
                    <p className="font-bold">Email confirmado. Tu cuenta ya está activada.</p>
                    <p className="text-xs mt-1">Entra con la contraseña que pusiste al registrarte. No uses Google: crearía otra cuenta distinta y vacía. Si no recuerdas la contraseña, usa «¿Olvidaste tu contraseña?».</p>
                  </div>
                )}

                {isLogin && correoYaExiste && !loginFailed && (
                  <div className="rounded-xl p-4 text-sm" role="alert"
                    style={{ background: 'rgba(212,175,55,0.10)', border: '1px solid rgba(212,175,55,0.45)', color: '#111' }}>
                    <p className="font-bold mb-1">Ya tienes cuenta con este correo.</p>
                    <p className="text-xs mb-3" style={{ color: 'rgba(0,0,0,0.65)' }}>
                      No hace falta crearla otra vez y por eso no te hemos mandado ningún enlace. Entra con tu contraseña o, si no la recuerdas, pon una nueva y entras en un minuto.
                    </p>
                    <button type="button"
                      onClick={() => { track('auth_ya_existe_recuperar', {}); setCorreoYaExiste(false); setForgotEmail(email); setShowForgot(true); }}
                      className="w-full py-2.5 rounded-lg font-black text-sm"
                      style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#111' }}>
                      Ya tengo cuenta: poner contraseña nueva
                    </button>
                  </div>
                )}

                {isLogin && loginFailed && (
                  <div className="rounded-xl p-5 text-base" role="alert"
                    style={{ background: 'rgba(212,175,55,0.14)', border: '2px solid rgba(212,175,55,0.7)', color: '#111' }}>
                    <p className="font-black text-lg mb-1">No hemos podido entrar con esos datos.</p>
                    <p className="text-sm mb-4" style={{ color: 'rgba(0,0,0,0.8)' }}>
                      Tu cuenta puede existir, pero la contraseña no es esa. Elige lo que te pasa:
                    </p>
                    <button type="button"
                      onClick={() => { track('auth_login_failed_recuperar', {}); setLoginFailed(false); setForgotEmail(email); setShowForgot(true); }}
                      className="w-full py-3.5 rounded-lg font-black text-base"
                      style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#111' }}>
                      Me he olvidado de la contraseña
                    </button>
                    <p className="text-xs mt-1.5 mb-3 text-center" style={{ color: 'rgba(0,0,0,0.7)' }}>
                      Te mandamos un enlace al correo y pones una nueva en un minuto.
                    </p>
                    <button type="button"
                      onClick={() => { track('auth_login_failed_google', {}); handleGoogleSignIn(); }}
                      disabled={googleLoading}
                      className="w-full py-3 rounded-lg font-bold text-sm"
                      style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.25)', color: '#111' }}>
                      Me registré con Google: entrar con Google
                    </button>
                    <button type="button"
                      onClick={() => { track('auth_toggle_mode', { to: 'register', from: 'login_failed' }); setIsLogin(false); setLoginFailed(false); setShowForgot(false); setForgotSent(false); }}
                      className="w-full mt-3 py-2 text-sm font-bold underline" style={{ color: '#8B6A00' }}>
                      Es mi primera vez: crear cuenta
                    </button>
                  </div>
                )}

                {/* Dentro de Instagram/Facebook se intenta el captcha como en cualquier
                      navegador (11 oct 2026: en Android casi nunca se había
                      probado; el aviso fijo anterior impedía registrarse a todos).
                      Solo si Turnstile no responde en 8 s se ofrece abrir el
                      navegador, en el sitio del botón de enviar. */}
                {isInAppBrowser && turnstileStalled && (
                  <div className="rounded-xl px-4 py-3.5 text-xs leading-relaxed"
                    style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.3)', color: '#5c4a12' }}>
                    <p className="font-bold mb-1.5">Termina en tu navegador: es un toque.</p>
                    <p className="mb-3">
                      La verificación de seguridad no carga dentro de Instagram o Facebook.
                      Pulsa el botón y se abre XPEAK en tu navegador en esta misma página.
                    </p>
                    <button type="button" onClick={handleOpenInBrowser}
                      className="w-full py-3.5 rounded-xl font-black text-sm transition-all hover:scale-[1.01]"
                      style={{ background: 'linear-gradient(90deg, #D4AF37, #B8941E)', color: '#000' }}>
                      Abrir en el navegador
                    </button>
                    <p className="mt-3 text-[0.75rem]" style={{ color: 'rgba(92,74,18,0.8)' }}>
                      ¿No se abre? Toca <strong>⋮ o ···</strong> arriba y elige <strong>"Abrir en el navegador"</strong>, o{' '}
                      <button type="button" onClick={handleCopyAuthLink} className="underline font-bold" style={{ color: '#8B6A00' }}>
                        copia el enlace
                      </button>.
                    </p>
                  </div>
                )}

                {/* CTA principal: en el webview se oculta solo si Turnstile se
                    colgó (el aviso de arriba lo sustituye). El campo "website"
                    es la trampa para bots del alta sin captcha (inAppSignup,
                    apagado): fuera de pantalla, sin tabulación ni autocompletado. */}
                {inAppSignup && (
                  <input type="text" name="website" value={honeypot} onChange={e => setHoneypot(e.target.value)}
                    tabIndex={-1} autoComplete="off" aria-hidden="true"
                    style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
                )}
                {!(isInAppBrowser && turnstileStalled) && (
                  <button
                    type="submit"
                    disabled={loading || esperandoCaptcha}
                    className="w-full py-3.5 rounded-xl font-black text-sm transition-all hover:scale-[1.01] disabled:opacity-50"
                    style={{ background: 'linear-gradient(90deg, #D4AF37, #B8941E)', color: '#000' }}>
                    {loading
                      ? 'Procesando...'
                      : esperandoCaptcha
                        ? 'Comprobando seguridad…'
                        : isLogin
                          ? 'Entrar'
                          : roleParam === 'empresario'
                            ? 'Empezar a contratar →'
                            : 'Crear mi cuenta →'}
                  </button>
                )}
                {!isLogin && <AceptacionLegal accion="Al registrarte" />}

              </form>

              {/* Particular: entrar a sus conversaciones sin contraseña */}
              {isLogin && (
                <div className="mt-4">
                  {!showAcceso ? (
                    <button type="button" onClick={() => { track('auth_particular_acceso_abre'); setShowAcceso(true); }}
                      className="w-full py-3 px-4 rounded-xl text-left transition-opacity hover:opacity-90"
                      style={{ background: '#FBF3DD', border: '1px solid rgba(139,106,0,0.35)', color: '#111' }}>
                      <span className="block text-sm font-black">Soy particular: entrar a mis conversaciones</span>
                      <span className="block text-xs mt-0.5" style={{ color: '#444' }}>Sin contraseña. Te mandamos un enlace a tu correo.</span>
                    </button>
                  ) : (
                    <div className="p-4 rounded-xl" style={{ background: '#FBF3DD', border: '1px solid rgba(139,106,0,0.35)' }}>
                      {accesoSent ? (
                        <p className="text-sm" style={{ color: '#111' }}>
                          Si ese correo está en XPEAK, te hemos mandado un enlace. Ábrelo y entras en tus conversaciones. Mira también en spam o promociones.
                        </p>
                      ) : (
                        <form onSubmit={handleAccesoParticular} className="space-y-2">
                          <p className="text-sm font-black" style={{ color: '#111' }}>Entra a tus conversaciones</p>
                          <p className="text-xs mb-2" style={{ color: '#444' }}>
                            Escribe el correo con el que pediste y te mandamos un enlace. Tus conversaciones se quedan guardadas.
                          </p>
                          <div className="relative">
                            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input type="email" value={accesoEmail} onChange={e => setAccesoEmail(e.target.value)}
                              autoComplete="email" inputMode="email" placeholder="tu@email.com"
                              className="nightlife-input !py-2.5 !pl-9 text-base" />
                          </div>
                          <TurnstileWidget onVerify={setAccesoCaptcha} onExpire={() => setAccesoCaptcha(null)} />
                          <div className="flex gap-2">
                            <button type="button" onClick={() => setShowAcceso(false)}
                              className="flex-1 py-2 rounded-lg text-xs font-bold"
                              style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.15)', color: '#555' }}>
                              Cancelar
                            </button>
                            <button type="submit" disabled={accesoLoading || !accesoCaptcha}
                              className="flex-1 py-2 rounded-lg text-xs font-bold disabled:opacity-50"
                              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1405' }}>
                              {accesoLoading ? 'Enviando...' : 'Enviarme el enlace'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              )}

              {showForgot && !enlaceGastado && (
                <div className="mt-4 p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)' }}>
                  {formularioOlvido}
                </div>
              )}

              {/* Fichas reales: antes iban encima de Google y empujaban Google y
                  el correo fuera de la primera pantalla del móvil. El enlace
                  "¿Ya tienes cuenta? Inicia sesión" que había aquí repetía las
                  pestañas de arriba y se quitó (18 nov 2026). */}
              {!isLogin && <div className="mt-6"><PortadaDjs /></div>}

              {/* Solo datos comprobables (31 dic 2026): antes "Datos seguros · Sin spam ·
                  Comunidad verificada", y no todos los perfiles están verificados. */}
              <div className="mt-4 flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: '#FFFDF7', border: '1px solid rgba(139,106,0,0.35)' }}>
                <ShieldCheck size={26} strokeWidth={1.8} className="shrink-0" style={{ color: '#8B6A00' }} aria-hidden="true" />
                <div>
                  <p className="text-sm font-black" style={{ color: '#111' }}>Tu cuenta, protegida</p>
                  <p className="text-xs mt-0.5" style={{ color: '#444' }}>
                    Conexión cifrada, base de datos en la UE y sin spam. <Link to="/privacidad" className="underline">Cómo cuidamos tus datos</Link>
                  </p>
                </div>
              </div>

            </div>
          </div>

          <p className="text-center mt-6 text-[0.75rem]" style={{ color: 'rgba(0,0,0,0.35)' }}>
            © {new Date().getFullYear()} XPEAK · Todos los derechos reservados
          </p>
        </div>
      </div>

      {googleNuevo !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.9)' }}>
          <div className="w-full max-w-sm rounded-2xl p-8 text-center"
            style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' }}>
            <h2 className="text-xl font-black mb-2" style={{ color: '#111' }}>Este Google no tenía cuenta</h2>
            <p className="text-sm leading-relaxed mb-2" style={{ color: '#222' }}>
              Con este correo todavía no hay ninguna cuenta en XPEAK:
            </p>
            <p className="text-sm font-black mb-4" style={{ color: '#8B6A00' }}>{googleNuevo}</p>
            <p className="text-xs leading-relaxed mb-6" style={{ color: '#333' }}>
              Si ya te habías registrado con otro correo, no sigas aquí: te saldría una cuenta nueva y vacía. Vuelve y entra con ese correo.
            </p>
            <button onClick={rechazarGoogleNuevo} disabled={googleNuevoBusy}
              className="w-full py-3 rounded-xl font-black text-sm mb-2 disabled:opacity-60"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              {googleNuevoBusy ? 'Un momento…' : 'Ya tengo cuenta con otro correo'}
            </button>
            <button onClick={confirmarGoogleNuevo} disabled={googleNuevoBusy}
              className="w-full py-3 rounded-xl font-bold text-sm disabled:opacity-60"
              style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.15)', color: '#111' }}>
              Es mi primera vez: crear cuenta con este Google
            </button>
          </div>
        </div>
      )}

      {showWelcome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.9)' }}>
          <div className="w-full max-w-sm rounded-2xl p-8 text-center"
            style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' }}>
            <div className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center"
              style={{ background: 'rgba(212,175,55,0.12)', border: '2px solid rgba(212,175,55,0.3)' }}>
              <Mail size={28} style={{ color: '#D4AF37' }} />
            </div>
            <h2 className="text-xl font-black mb-2" style={{ color: '#111' }}>
              ¡Revisa tu email!
            </h2>
            <p className="text-sm leading-relaxed mb-2" style={{ color: '#222' }}>
              Hemos enviado un enlace de confirmación a
            </p>
            <p className="text-sm font-black mb-5" style={{ color: '#8B6A00' }}>{email}</p>
            <p className="text-xs leading-relaxed mb-6" style={{ color: '#333' }}>
              Haz clic en el enlace del email para activar tu cuenta y acceder a XPEAK.<br />
              Si no lo ves, revisa la carpeta de spam.
            </p>
            <button
              onClick={() => setShowWelcome(false)}
              className="w-full py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.01]"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Entendido
            </button>
          </div>
        </div>
      )}

      {enlaceGastado && (
        <div role="dialog" aria-modal="true" aria-labelledby="enlace-gastado" className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.9)' }}>
          <div className="w-full max-w-sm rounded-2xl p-6" style={{ background: '#fff', color: '#111' }}>
            <h2 id="enlace-gastado" className="text-xl font-black mb-2">Este enlace ya no sirve</h2>
            <p className="text-sm leading-relaxed mb-4" style={{ color: '#222' }}>
              Cada enlace del correo se puede usar una sola vez. Pide otro aquí y abre el último que te llegue.
            </p>
            {formularioOlvido}
          </div>
        </div>
      )}

      {showRecovery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.9)' }}>
          <div className="w-full max-w-sm rounded-2xl p-8 text-center"
            style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' }}>
            <div className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center"
              style={{ background: 'rgba(212,175,55,0.12)', border: '2px solid rgba(212,175,55,0.3)' }}>
              <Lock size={28} style={{ color: '#D4AF37' }} />
            </div>
            <h2 className="text-xl font-black mb-2" style={{ color: '#111' }}>
              Nueva contraseña
            </h2>
            <p className="text-sm leading-relaxed mb-4" style={{ color: '#222' }}>
              Introduce tu nueva contraseña para XPEAK.
              {correoRecuperado && <span className="block mt-1 font-bold break-all">Cuenta: {correoRecuperado}</span>}
            </p>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const pwdErr = validatePassword(newPassword);
              if (pwdErr) { authAlert(pwdErr); return; }
              setRecoveryLoading(true);
              const { error } = await supabase.auth.updateUser({ password: newPassword });
              setRecoveryLoading(false);
              if (error) { authAlert(traducirErrorAuth(error).texto); return; }
              toast.success('Contraseña actualizada correctamente');
              setShowRecovery(false);
              navigate('/dashboard', { replace: true, state: { view: VISTA_TRAS_LOGIN } });
            }} className="space-y-3">
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#999' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Nueva contraseña (mín. 6 caracteres)"
                  maxLength={128}
                  autoComplete="new-password"
                  autoFocus
                  className="w-full py-3 pl-9 pr-10 rounded-xl text-base"
                  style={{ background: '#f5f5f5', border: '1px solid #e0e0e0', color: '#111' }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center" style={{ color: '#999' }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button type="submit" disabled={recoveryLoading}
                className="w-full py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.01] disabled:opacity-50"
                style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                {recoveryLoading ? 'Guardando...' : 'Guardar nueva contraseña'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;
