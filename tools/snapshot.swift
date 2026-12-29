// Renders HTML files with WebKit (the Apple Mail engine) to PNG.
// Usage: swift snapshot.swift <html-dir> <png-dir>
import Cocoa
import WebKit

let args = CommandLine.arguments
guard args.count == 3 else { print("usage: snapshot.swift <html-dir> <png-dir>"); exit(1) }
let htmlDir = URL(fileURLWithPath: args[1]), pngDir = URL(fileURLWithPath: args[2])
let sizes: [(String, CGFloat)] = [("desktop", 900), ("mobile", 390)]
let files = try! FileManager.default.contentsOfDirectory(atPath: htmlDir.path).filter { $0.hasSuffix(".html") }.sorted()

_ = NSApplication.shared
func snapshot(file: String, label: String, width: CGFloat) {
    let web = WKWebView(frame: NSRect(x: 0, y: 0, width: width, height: 10))
    let win = NSWindow(contentRect: web.frame, styleMask: [.borderless], backing: .buffered, defer: false)
    win.contentView = web
    var done = false
    final class Nav: NSObject, WKNavigationDelegate {
        let cb: () -> Void
        init(_ cb: @escaping () -> Void) { self.cb = cb }
        func webView(_ w: WKWebView, didFinish n: WKNavigation!) { cb() }
    }
    let nav = Nav {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
            web.evaluateJavaScript("document.documentElement.scrollHeight") { h, _ in
                let height = CGFloat((h as? NSNumber)?.doubleValue ?? 10)
                web.frame = NSRect(x: 0, y: 0, width: width, height: height)
                let cfg = WKSnapshotConfiguration()
                cfg.rect = CGRect(x: 0, y: 0, width: width, height: height)
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
                    web.takeSnapshot(with: cfg) { img, err in
                        if let img = img, let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
                           let png = rep.representation(using: .png, properties: [:]) {
                            let name = file.replacingOccurrences(of: ".html", with: "-\(label).png")
                            try! png.write(to: pngDir.appendingPathComponent(name))
                            print("wrote \(name)")
                        } else { print("FAILED \(file) \(label): \(String(describing: err))") }
                        done = true
                    }
                }
            }
        }
    }
    web.navigationDelegate = nav
    web.loadFileURL(htmlDir.appendingPathComponent(file), allowingReadAccessTo: htmlDir)
    while !done { RunLoop.main.run(mode: .default, before: Date(timeIntervalSinceNow: 0.05)) }
}
try? FileManager.default.createDirectory(at: pngDir, withIntermediateDirectories: true)
for f in files { for (l, w) in sizes { snapshot(file: f, label: l, width: w) } }
