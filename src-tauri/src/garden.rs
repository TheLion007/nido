//! Dossier d'images du jardin : ce qu'on y dépose apparaît dans Nido.
use std::fs;
use std::path::{Component, Path, PathBuf};
use tauri::{AppHandle, Manager};

const FORMATS: [&str; 4] = ["png", "jpg", "jpeg", "webp"];

fn root(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?.join("jardin");
    fs::create_dir_all(dir.join("decors").join("ete").join("objets")).map_err(|e| e.to_string())?;
    Ok(dir)
}

/// Chemins relatifs (avec des « / ») de toutes les images sous `decors/`, avec leur date de modification.
#[tauri::command]
pub fn garden_files(app: AppHandle) -> Result<Vec<(String, u64)>, String> {
    let root = root(&app)?;
    let mut found = Vec::new();
    walk(&root.join("decors"), &root, 0, &mut found);
    found.sort();
    Ok(found)
}

fn walk(dir: &Path, root: &Path, depth: u8, found: &mut Vec<(String, u64)>) {
    let Ok(entries) = fs::read_dir(dir) else { return };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
            if depth < 2 {
                walk(&path, root, depth + 1, found);
            }
        } else if path
            .extension()
            .and_then(|e| e.to_str())
            .is_some_and(|e| FORMATS.contains(&e.to_lowercase().as_str()))
        {
            if let Ok(relative) = path.strip_prefix(root) {
                let modified = entry
                    .metadata()
                    .and_then(|m| m.modified())
                    .ok()
                    .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                    .map_or(0, |d| d.as_secs());
                found.push((relative.to_string_lossy().replace('\\', "/"), modified));
            }
        }
    }
}

#[tauri::command]
pub fn garden_image(app: AppHandle, path: String) -> Result<tauri::ipc::Response, String> {
    // Jamais en dehors du dossier du jardin.
    if !Path::new(&path).components().all(|c| matches!(c, Component::Normal(_))) {
        return Err("chemin refusé".into());
    }
    let bytes = fs::read(root(&app)?.join(path)).map_err(|e| e.to_string())?;
    Ok(tauri::ipc::Response::new(bytes))
}

#[tauri::command]
pub fn garden_open(app: AppHandle) -> Result<(), String> {
    let dir = root(&app)?;
    std::process::Command::new("explorer").arg(dir).spawn().map_err(|e| e.to_string())?;
    Ok(())
}
