/// Tauri's own build step, which Cargo runs before it compiles the app: it
/// reads tauri.conf.json and prepares what the app is built with (on Windows,
/// the program's icon and details).
fn main() {
    tauri_build::build()
}
