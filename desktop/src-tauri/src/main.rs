// Lettersphere - desktop app (Windows, macOS, Linux).
//
// The window shows the same index.html, js/ and css/ as the website, with the
// levels, word lists and definitions inside the app, so it plays offline from
// the first launch (desktop/prepare.mjs copies them in). The leaderboard,
// events and cloud save are the website's own (lettersphere.net), called from
// the page like the Android app does.
//
// The page can't do three things by itself in a desktop window, so this does
// them (desktop/shim.js connects js/native.js to these commands):
//
//   open_url        - opens a link in the normal web browser
//   save_text_file  - "Export backup": asks where to save, and writes the file
//   set_fullscreen  - F11 (the page listens for the key)

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;

/// Only web and email links are opened: never a file or another program.
fn check_url(url: &str) -> Result<url::Url, String> {
    let u = url::Url::parse(url).map_err(|e| format!("Bad link: {e}"))?;
    match u.scheme() {
        "http" | "https" | "mailto" => Ok(u),
        s => Err(format!("This kind of link isn't opened: {s}")),
    }
}

/// A safe file name to suggest: no folders, nothing Windows refuses, never empty.
fn clean_name(name: &str) -> String {
    let s: String = name
        .chars()
        .filter(|c| !c.is_control())
        .map(|c| if "/\\:*?\"<>|".contains(c) { '-' } else { c })
        .take(120)
        .collect();
    let s = s.trim().trim_matches('.').trim().to_string();
    if s.is_empty() {
        return "lettersphere-backup.json".into();
    }
    let stem = s.split('.').next().unwrap_or("").trim().to_ascii_uppercase();
    let reserved = ["CON", "PRN", "AUX", "NUL"].contains(&stem.as_str())
        || ((stem.starts_with("COM") || stem.starts_with("LPT"))
            && stem.len() == 4
            && stem.as_bytes()[3].is_ascii_digit());
    if reserved {
        format!("lettersphere {s}")
    } else {
        s
    }
}

/// Opens a link in the system's web browser (or email program) instead of in the game's window.
#[tauri::command]
fn open_url(app: tauri::AppHandle, url: String) -> Result<(), String> {
    let url = check_url(&url)?;
    app.opener()
        .open_url(url.as_str(), None::<&str>)
        .map_err(|e| e.to_string())
}

/// "Export backup": asks where to save, then writes the text there.
/// Returns false if the player closed the dialog without choosing.
#[tauri::command]
async fn save_text_file(app: tauri::AppHandle, name: String, contents: String) -> Result<bool, String> {
    // (a backup is a few hundred KB at most; this is only a guard)
    if contents.len() > 32 * 1024 * 1024 {
        return Err("The file is too big to save".into());
    }
    let mut dialog = app.dialog().file().set_file_name(clean_name(&name));
    if let Ok(dir) = app.path().document_dir() {
        if dir.is_dir() {
            dialog = dialog.set_directory(dir);
        }
    }
    if name.to_ascii_lowercase().ends_with(".json") {
        dialog = dialog.add_filter("Lettersphere backup", &["json"]);
    }
    let Some(picked) = dialog.blocking_save_file() else {
        return Ok(false);
    };
    let path = picked.into_path().map_err(|e| e.to_string())?;
    std::fs::write(&path, contents).map_err(|e| format!("Couldn't save the file: {e}"))?;
    Ok(true)
}

/// Full screen on or off (F11). Returns the new state.
#[tauri::command]
fn set_fullscreen(window: tauri::WebviewWindow, on: Option<bool>) -> Result<bool, String> {
    let now = window.is_fullscreen().map_err(|e| e.to_string())?;
    let want = on.unwrap_or(!now);
    if want != now {
        window.set_fullscreen(want).map_err(|e| e.to_string())?;
    }
    Ok(want)
}

/// Start the app: the two plugins (opening links, the save dialog), the three
/// commands the page can call, then the window set out in tauri.conf.json.
/// Returns when the window is closed.
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![open_url, save_text_file, set_fullscreen])
        .run(tauri::generate_context!())
        .expect("error while running Lettersphere");
}

#[cfg(test)]
mod tests {
    use super::{check_url, clean_name};

    /// check_url lets web and email links through, and nothing else: no files,
    /// no scripts, nothing that isn't a link.
    #[test]
    fn links() {
        assert!(check_url("https://lettersphere.net/privacy/").is_ok());
        assert!(check_url("mailto:Lettersphere@moist.biz").is_ok());
        assert!(check_url("file:///etc/passwd").is_err());
        assert!(check_url("javascript:alert(1)").is_err());
        assert!(check_url("not a link").is_err());
    }

    /// clean_name: an ordinary name is kept; folders and the characters Windows
    /// refuses become dashes; an empty name gets the default; a name Windows
    /// reserves (CON, COM1...) is changed.
    #[test]
    fn names() {
        assert_eq!(clean_name("lettersphere-backup-2026-12-20.json"), "lettersphere-backup-2026-12-20.json");
        assert_eq!(clean_name("../../evil.json"), "-..-evil.json");
        assert_eq!(clean_name("a/b\\c:d.json"), "a-b-c-d.json");
        assert_eq!(clean_name("  ..  "), "lettersphere-backup.json");
        assert_eq!(clean_name("con.json"), "lettersphere con.json");
        assert_eq!(clean_name("COM1"), "lettersphere COM1");
    }
}
