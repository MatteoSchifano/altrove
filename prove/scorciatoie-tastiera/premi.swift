// Preme i tasti della tastiera attiva su questo Mac, dentro una finestra
// WebKit propria e invisibile. I caratteri li decide macOS con il layout in
// uso.
//
// ATTENZIONE: quando la pagina non usa una combinazione con ⌘, WebKit la
// passa ai menu, compreso quello di sistema. ⇧⌘Q e ⌥⇧⌘Q chiedono il logout
// del Mac, la seconda senza conferma. Due difese:
//   1. `vietata` non preme mai Q insieme a ⌘, in nessuna disposizione;
//   2. `SoloFinestra` scarta i tasti che WebKit rimanda all'app.
// Con --elenco il programma scrive cosa premerebbe, e non preme niente.
import AppKit
import Carbon
import WebKit

let tasti: [(Int, String)] = [
  (50, "IntlBackslash/Backquote"), (10, "tasto ISO"),
  (18, "1"), (19, "2"), (20, "3"), (21, "4"), (23, "5"), (22, "6"), (26, "7"), (28, "8"), (25, "9"), (29, "0"), (27, "Minus"), (24, "Equal"),
  (12, "Q"), (13, "W"), (14, "E"), (15, "R"), (17, "T"), (16, "Y"), (32, "U"), (34, "I"), (31, "O"), (35, "P"), (33, "BracketLeft"), (30, "BracketRight"),
  (0, "A"), (1, "S"), (2, "D"), (3, "F"), (5, "G"), (4, "H"), (38, "J"), (40, "K"), (37, "L"), (41, "Semicolon"), (39, "Quote"), (42, "Backslash"),
  (6, "Z"), (7, "X"), (8, "C"), (9, "V"), (11, "B"), (45, "N"), (46, "M"), (43, "Comma"), (47, "Period"), (44, "Slash"),
  (75, "tastierino /"), (67, "tastierino *"), (78, "tastierino -"), (69, "tastierino +"), (65, "tastierino ,"), (81, "tastierino ="),
  (82, "tastierino 0"), (83, "tastierino 1"), (84, "tastierino 2"), (85, "tastierino 3"), (86, "tastierino 4"), (87, "tastierino 5"), (88, "tastierino 6"), (89, "tastierino 7"), (91, "tastierino 8"), (92, "tastierino 9"),
]

class SoloFinestra: NSApplication {
  var scartati = 0
  override func sendEvent(_ e: NSEvent) {
    if e.type == .keyDown || e.type == .keyUp { scartati += 1; return }
    super.sendEvent(e)
  }
}

func evento(_ codice: Int, _ flags: CGEventFlags) -> NSEvent {
  let e = CGEvent(keyboardEventSource: nil, virtualKey: CGKeyCode(codice), keyDown: true)!
  e.flags = flags
  return NSEvent(cgEvent: e)!
}

/// Q si riconosce dal segno, perché su altre tastiere sta altrove, e dal
/// tasto, per le disposizioni non latine.
func vietata(_ codice: Int, _ flags: CGEventFlags) -> Bool {
  guard flags.contains(.maskCommand) else { return false }
  if codice == 12 { return true }
  let segni = [flags, [], .maskShift, .maskCommand].flatMap { f -> [String?] in
    let ev = evento(codice, f)
    return [ev.characters, ev.charactersIgnoringModifiers]
  }
  return segni.contains { $0?.lowercased() == "q" }
}

/// Tutte le combinazioni che si possono premere, in ordine.
func combinazioni() -> [(Int, String, CGEventFlags, String)] {
  var tutte: [(Int, String, CGEventFlags, String)] = []
  for (codice, nome) in tasti {
    for cmd in [false, true] { for opt in [false, true] { for sh in [false, true] {
      var f: CGEventFlags = []
      var m = ""
      if opt { f.insert(.maskAlternate); m += "⌥" }
      if sh { f.insert(.maskShift); m += "⇧" }
      if cmd { f.insert(.maskCommand); m += "⌘" }
      if !vietata(codice, f) { tutte.append((codice, nome, f, m)) }
    } } }
  }
  return tutte
}

class App: NSObject, NSApplicationDelegate, WKNavigationDelegate {
  var web: WKWebView!
  var finestra: NSWindow!
  func applicationDidFinishLaunching(_ n: Notification) {
    finestra = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 300, height: 200), styleMask: [.borderless], backing: .buffered, defer: false)
    web = WKWebView(frame: finestra.contentView!.bounds)
    web.navigationDelegate = self
    finestra.contentView!.addSubview(web)
    finestra.makeFirstResponder(web)
    let html = try! String(contentsOfFile: CommandLine.arguments[1], encoding: .utf8)
    web.loadHTMLString(html, baseURL: nil)
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { Task { @MainActor in await self.prova() } }

  func js(_ s: String) async -> String { ((try? await web.evaluateJavaScript(s)) as? String) ?? "null" }

  func premi(_ codice: Int, _ flags: CGEventFlags) async -> String {
    precondition(!vietata(codice, flags), "Q con ⌘ non si preme: chiede il logout")
    let ev = evento(codice, flags)
    if flags.contains(.maskCommand) { _ = web.performKeyEquivalent(with: ev) } else { web.keyDown(with: ev) }
    for _ in 0..<40 {
      try? await Task.sleep(nanoseconds: 5_000_000)
      let r = await js("leggi()")
      if r != "null" { return r }
    }
    return "null"
  }

  func prova() async {
    let src = TISCopyCurrentKeyboardLayoutInputSource().takeRetainedValue()
    func prop(_ k: CFString) -> String { Unmanaged<CFString>.fromOpaque(TISGetInputSourceProperty(src, k)).takeUnretainedValue() as String }
    let ua = await js("navigator.userAgent")
    print("{\"layout\":\"\(prop(kTISPropertyInputSourceID))\",\"nome\":\"\(prop(kTISPropertyLocalizedName))\",\"ua\":\"\(ua)\",\"etichette\":\(await js("JSON.stringify(etichette)"))}")
    for (codice, nome, f, m) in combinazioni() {
      let r = await premi(codice, f)
      print("{\"tasto\":\"\(nome)\",\"mod\":\"\(m)\",\"evento\":\(r)}")
    }
    // La strada normale: scorciatoie registrate, e contate se partono.
    func conta(_ nome: String, _ tasto: Int, _ f: CGEventFlags) async {
      _ = await js("registrate.length = 0; 'ok'")
      _ = await premi(tasto, f)
      print("{\"registrata\":\"\(nome)\",\"parte\":\(await js("JSON.stringify(registrate)"))}")
    }
    _ = await js("registra('Mod+K'); registra('Mod+/'); 'ok'")
    await conta("⌘K, premendo ⌘K", 40, [.maskCommand])
    await conta("⌘/, premendo ⌘⇧7", 26, [.maskCommand, .maskShift])
    _ = await js("registraConAlternativa(); 'ok'")
    await conta("⌘/ con alternativa ⌘⇧7, premendo ⌘⇧7", 26, [.maskCommand, .maskShift])
    // Che cosa parte se l'app usa anche ⌘7?
    _ = await js("registra('Mod+7'); 'ok'")
    await conta("⌘7 e ⌘/ con alternativa ⌘⇧7, premendo ⌘⇧7", 26, [.maskCommand, .maskShift])
    await conta("⌘7 e ⌘/ con alternativa ⌘⇧7, premendo ⌘7", 26, [.maskCommand])
    _ = await js("getHotkeyManager().destroy?.(); registra('Mod+7'); registra('Mod+/'); 'ok'")
    await conta("⌘7 e ⌘/ senza alternativa, premendo ⌘⇧7", 26, [.maskCommand, .maskShift])
    _ = await js("registraConAlternativa(); 'ok'")
    await conta("⌘7 registrata prima, poi ⌘/ con alternativa, premendo ⌘⇧7", 26, [.maskCommand, .maskShift])
    exit(0)
  }
}
if CommandLine.arguments.contains("--elenco") {
  for (codice, nome, _, m) in combinazioni() { print("\(codice)\t\(m)\t\(nome)") }
  exit(0)
}
let app = SoloFinestra.shared
let d = App()
app.delegate = d
app.setActivationPolicy(.prohibited)
app.run()
