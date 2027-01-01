//! Les données : où elles sont rangées, les copies, et le lien vers les nouvelles versions.
//! Rien n'est jamais effacé ici : un fichier gênant est seulement renommé.
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;

const DB: &str = "nido.db";
const CHOICE: &str = "dossier.txt";
const RELEASES: &str = "https://github.com/TheLion007/nido/releases";

/// Le dossier habituel de Nido (%APPDATA%\<identifiant>), connu avant même le lancement.
pub struct Home(pub PathBuf);

impl Home {
    pub fn of(identifier: &str) -> Home {
        Home(PathBuf::from(std::env::var_os("APPDATA").unwrap_or_default()).join(identifier))
    }

    /// Le dossier choisi dans les Paramètres, s'il y en a un.
    fn chosen(&self) -> Option<PathBuf> {
        let text = fs::read_to_string(self.0.join(CHOICE)).ok()?;
        let path = PathBuf::from(text.trim());
        path.is_absolute().then_some(path)
    }

    pub fn folder(&self) -> PathBuf {
        self.chosen().unwrap_or_else(|| self.0.clone())
    }

    /// L'adresse de la base telle que le greffon SQL l'attend.
    pub fn url(&self) -> String {
        match self.chosen() {
            Some(dir) => format!("sqlite:{}", dir.join(DB).display()),
            None => format!("sqlite:{DB}"),
        }
    }
}

fn stamp() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs())
}

#[derive(serde::Serialize)]
pub struct Folder {
    path: String,
    usual: bool,
    has_data: bool,
}

fn describe(home: &Home, dir: &Path) -> Folder {
    Folder { path: dir.display().to_string(), usual: dir == home.0, has_data: dir.join(DB).is_file() }
}

#[tauri::command]
pub fn data_folder(home: tauri::State<Home>) -> Folder {
    describe(&home, &home.folder())
}

#[tauri::command]
pub fn data_usual(home: tauri::State<Home>) -> Folder {
    describe(&home, &home.0)
}

/// L'adresse à ouvrir. Si le dossier choisi a disparu (clé USB retirée…), on le dit
/// au lieu d'ouvrir un jardin vide à sa place.
#[tauri::command]
pub fn data_url(home: tauri::State<Home>) -> Result<String, String> {
    match home.chosen() {
        Some(dir) if !dir.join(DB).is_file() => Err(format!("dossier introuvable : {}", dir.display())),
        _ => Ok(home.url()),
    }
}

#[tauri::command]
pub async fn data_pick(app: AppHandle, home: tauri::State<'_, Home>) -> Result<Option<Folder>, String> {
    let Some(picked) = app.dialog().file().set_title("Où ranger les données de Nido ?").blocking_pick_folder() else {
        return Ok(None);
    };
    let dir = picked.into_path().map_err(|e| e.to_string())?;
    Ok(Some(describe(&home, &dir)))
}

/// Met de côté la base déjà présente dans un dossier, pour y écrire la copie actuelle.
#[tauri::command]
pub fn data_set_aside(folder: String, home: tauri::State<Home>) -> Result<String, String> {
    let dir = PathBuf::from(&folder);
    if dir == home.folder() {
        return Err("ce dossier est déjà utilisé".into());
    }
    let when = stamp();
    for suffix in ["", "-wal", "-shm"] {
        let from = dir.join(format!("{DB}{suffix}"));
        if from.is_file() {
            fs::rename(&from, dir.join(format!("nido-mis-de-cote-{when}.db{suffix}"))).map_err(|e| e.to_string())?;
        }
    }
    Ok(dir.join(DB).display().to_string())
}

/// Retient le dossier, puis relance Nido pour ouvrir la base qui s'y trouve.
#[tauri::command]
pub fn data_use(app: AppHandle, folder: String, home: tauri::State<Home>) -> Result<(), String> {
    let dir = PathBuf::from(&folder);
    let choice = home.0.join(CHOICE);
    if dir == home.0 {
        if choice.exists() {
            fs::rename(&choice, home.0.join("dossier-precedent.txt")).map_err(|e| e.to_string())?;
        }
    } else {
        if !dir.is_absolute() || !dir.join(DB).is_file() {
            return Err("aucune donnée dans ce dossier".into());
        }
        fs::create_dir_all(&home.0).map_err(|e| e.to_string())?;
        fs::write(choice, folder).map_err(|e| e.to_string())?;
    }
    app.restart()
}

#[tauri::command]
pub async fn export_save(app: AppHandle, name: String, contents: String) -> Result<Option<String>, String> {
    let Some(picked) = app
        .dialog()
        .file()
        .set_title("Enregistrer tes données")
        .set_file_name(name)
        .add_filter("Données Nido", &["json"])
        .blocking_save_file()
    else {
        return Ok(None);
    };
    let path = picked.into_path().map_err(|e| e.to_string())?;
    fs::write(&path, contents).map_err(|e| e.to_string())?;
    Ok(Some(path.display().to_string()))
}

#[tauri::command]
pub async fn import_open(app: AppHandle) -> Result<Option<String>, String> {
    let Some(picked) = app.dialog().file().set_title("Reprendre des données").add_filter("Données Nido", &["json"]).blocking_pick_file()
    else {
        return Ok(None);
    };
    let path = picked.into_path().map_err(|e| e.to_string())?;
    fs::read_to_string(path).map(Some).map_err(|e| e.to_string())
}

/// Copie de secours écrite avant de remplacer les données.
#[tauri::command]
pub fn backup_write(contents: String, home: tauri::State<Home>) -> Result<String, String> {
    let dir = home.folder().join("sauvegardes");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let path = dir.join(format!("avant-import-{}.json", stamp()));
    fs::write(&path, contents).map_err(|e| e.to_string())?;
    Ok(path.display().to_string())
}

/// Ouvre la page des versions dans ton navigateur. Aucune autre adresse n'est acceptée.
#[tauri::command]
pub fn open_releases() -> Result<(), String> {
    std::process::Command::new("explorer").arg(RELEASES).spawn().map_err(|e| e.to_string())?;
    Ok(())
}
