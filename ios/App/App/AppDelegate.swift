import UIKit
import Capacitor
import AuthenticationServices
import StoreKit

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Override point for customization after application launch.
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    // Sin estos dos avisos el plugin de push nunca recibe el identificador del
    // iPhone y no llega ninguna notificación (faltaban hasta el 23 dic 2026).
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        // Called when the app was launched with a url. Feel free to add additional processing here,
        // but if you want the App API to support tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        // Called when the app was launched with an activity, including Universal Links.
        // Feel free to add additional processing here, but if you want the App API to support
        // tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }

}

/// Pantalla principal: la de Capacitor más el plugin propio de Apple.
@objc(MainViewController)
class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppleLoginPlugin())
        bridge?.registerPluginInstance(ComprasPlugin())
    }
}

/// Iniciar sesión con Apple. La parte web está en src/lib/appleNativo.ts.
@objc(AppleLoginPlugin)
class AppleLoginPlugin: CAPPlugin, CAPBridgedPlugin, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    let identifier = "AppleLoginPlugin"
    let jsName = "AppleLogin"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "entrar", returnType: CAPPluginReturnPromise)
    ]
    private var llamada: CAPPluginCall?

    @objc func entrar(_ call: CAPPluginCall) {
        guard let nonce = call.getString("nonce") else {
            call.reject("Falta el nonce")
            return
        }
        DispatchQueue.main.async {
            self.llamada?.reject("Cancelado", "CANCELADO")
            self.llamada = call
            let peticion = ASAuthorizationAppleIDProvider().createRequest()
            peticion.requestedScopes = [.fullName, .email]
            peticion.nonce = nonce
            let control = ASAuthorizationController(authorizationRequests: [peticion])
            control.delegate = self
            control.presentationContextProvider = self
            control.performRequests()
        }
    }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        return bridge?.viewController?.view.window ?? ASPresentationAnchor()
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        defer { llamada = nil }
        guard let credencial = authorization.credential as? ASAuthorizationAppleIDCredential,
              let datos = credencial.identityToken,
              let token = String(data: datos, encoding: .utf8) else {
            llamada?.reject("Apple no ha devuelto la identidad")
            return
        }
        let nombre = [credencial.fullName?.givenName, credencial.fullName?.familyName]
            .compactMap { $0 }.joined(separator: " ")
        // El código sirve para desconectar Apple al borrar la cuenta.
        let codigo = credencial.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? ""
        llamada?.resolve(["token": token, "nombre": nombre, "codigo": codigo, "usuario": credencial.user])
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        let cancelado = (error as? ASAuthorizationError)?.code == .canceled
        llamada?.reject(error.localizedDescription, cancelado ? "CANCELADO" : "ERROR", error)
        llamada = nil
    }
}

/// Compra de los planes con Apple (StoreKit 2). La parte web está en src/lib/comprasApple.ts.
/// Una compra se da por terminada solo cuando el servidor la ha guardado (terminar): si algo
/// falla antes, Apple la vuelve a entregar la próxima vez.
@objc(ComprasPlugin)
class ComprasPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "ComprasPlugin"
    let jsName = "Compras"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "productos", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "comprar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pendientes", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restaurar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "terminar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gestionar", returnType: CAPPluginReturnPromise)
    ]
    private var escucha: Task<Void, Never>?
    /// Los planes que ya ha dado Apple al abrir Mi plan, para no volver a pedirlos al comprar.
    @MainActor private var cargados: [String: Product] = [:]

    override func load() {
        // Compras aprobadas más tarde (p. ej. por el banco o por un familiar) y renovaciones.
        escucha = Task { [weak self] in
            for await resultado in Transaction.updates {
                guard case .verified = resultado else { continue }
                self?.notifyListeners("transaccion", data: Self.datos(resultado), retainUntilConsumed: true)
            }
        }
    }

    deinit { escucha?.cancel() }

    private static func datos(_ r: VerificationResult<Transaction>) -> [String: Any] {
        return ["firma": r.jwsRepresentation, "transaccion": String(r.unsafePayloadValue.id)]
    }

    private static func vigentes() async -> [[String: Any]] {
        var lista: [String: [String: Any]] = [:]
        for await r in Transaction.unfinished {
            if case .verified(let t) = r { lista[String(t.id)] = datos(r) }
        }
        for await r in Transaction.currentEntitlements {
            if case .verified(let t) = r { lista[String(t.id)] = datos(r) }
        }
        return Array(lista.values)
    }

    @objc func productos(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let lista = try await Product.products(for: ids)
                await MainActor.run { for p in lista { self.cargados[p.id] = p } }
                call.resolve(["productos": lista.map { p in
                    ["id": p.id, "precio": p.displayPrice, "nombre": p.displayName]
                }])
            } catch {
                call.reject(error.localizedDescription, "ERROR", error)
            }
        }
    }

    @objc func comprar(_ call: CAPPluginCall) {
        guard let id = call.getString("id"),
              let usuario = call.getString("usuario").flatMap({ UUID(uuidString: $0) }) else {
            call.reject("Faltan datos de la compra")
            return
        }
        Task { @MainActor in
            do {
                var encontrado = self.cargados[id]
                if encontrado == nil { encontrado = try await Product.products(for: [id]).first }
                guard let producto = encontrado else {
                    call.reject("Producto no disponible", "NO_DISPONIBLE")
                    return
                }
                switch try await self.pagar(producto, [.appAccountToken(usuario)]) {
                case .success(let resultado):
                    guard case .verified = resultado else {
                        call.reject("Compra sin verificar", "ERROR")
                        return
                    }
                    var datos = Self.datos(resultado)
                    datos["estado"] = "comprada"
                    call.resolve(datos)
                case .pending:
                    call.resolve(["estado": "pendiente"])
                case .userCancelled:
                    call.resolve(["estado": "cancelada"])
                @unknown default:
                    call.reject("Respuesta desconocida de Apple", "ERROR")
                }
            } catch {
                call.reject(error.localizedDescription, "ERROR", error)
            }
        }
    }

    /// Hay que decirle a Apple en qué pantalla sale su ventana de pago. Es lo que pide
    /// para apps UIKit; la versión 14 no lo hacía y la compra se quedaba esperando (28 dic 2026).
    @MainActor
    private func pagar(_ producto: Product, _ opciones: Set<Product.PurchaseOption>) async throws -> Product.PurchaseResult {
        let pantalla = bridge?.viewController
        if #available(iOS 18.2, *), let pantalla {
            return try await producto.purchase(confirmIn: pantalla, options: opciones)
        }
        if #available(iOS 17.0, *), let escena = pantalla?.view.window?.windowScene {
            return try await producto.purchase(confirmIn: escena, options: opciones)
        }
        return try await producto.purchase(options: opciones)
    }

    /// Compras en vigor o sin cerrar que ya conoce el iPhone. No pide contraseña.
    @objc func pendientes(_ call: CAPPluginCall) {
        Task { call.resolve(["compras": await Self.vigentes()]) }
    }

    /// Solo al pulsar «Restaurar compras»: puede pedir la contraseña de Apple.
    @objc func restaurar(_ call: CAPPluginCall) {
        Task {
            do {
                try await AppStore.sync()
                call.resolve(["compras": await Self.vigentes()])
            } catch StoreKitError.userCancelled {
                call.reject("Cancelado", "CANCELADO")
            } catch {
                call.reject(error.localizedDescription, "ERROR", error)
            }
        }
    }

    @objc func terminar(_ call: CAPPluginCall) {
        let id = call.getString("transaccion")
        Task {
            for await r in Transaction.unfinished where String(r.unsafePayloadValue.id) == id {
                await r.unsafePayloadValue.finish()
            }
            call.resolve()
        }
    }

    @objc func gestionar(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let escena = self.bridge?.viewController?.view.window?.windowScene else {
                call.reject("Sin ventana")
                return
            }
            do {
                try await AppStore.showManageSubscriptions(in: escena)
                call.resolve()
            } catch {
                call.reject(error.localizedDescription, "ERROR", error)
            }
        }
    }
}
