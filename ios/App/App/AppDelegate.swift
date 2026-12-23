import UIKit
import Capacitor
import AuthenticationServices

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
