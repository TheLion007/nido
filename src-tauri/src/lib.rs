mod data;
mod garden;

use tauri_plugin_sql::{Migration, MigrationKind};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![Migration {
        version: 1,
        description: "base",
        sql: include_str!("../migrations/001_init.sql"),
        kind: MigrationKind::Up,
    }, Migration {
        version: 2,
        description: "agenda et quotidien",
        sql: include_str!("../migrations/002_etape2.sql"),
        kind: MigrationKind::Up,
    }, Migration {
        version: 3,
        description: "jardin",
        sql: include_str!("../migrations/003_jardin.sql"),
        kind: MigrationKind::Up,
    }, Migration {
        version: 4,
        description: "un objet par decor",
        sql: include_str!("../migrations/004_un_seul.sql"),
        kind: MigrationKind::Up,
    }, Migration {
        version: 5,
        description: "aide et journal",
        sql: include_str!("../migrations/005_aide.sql"),
        kind: MigrationKind::Up,
    }, Migration {
        version: 6,
        description: "graines",
        sql: include_str!("../migrations/006_graines.sql"),
        kind: MigrationKind::Up,
    }];

    let context = tauri::generate_context!();
    let home = data::Home::of(&context.config().identifier);
    let database = home.url();

    tauri::Builder::default()
        .manage(home)
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations(&database, migrations)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            garden::garden_files,
            garden::garden_image,
            garden::garden_open,
            data::data_folder,
            data::data_usual,
            data::data_url,
            data::data_pick,
            data::data_set_aside,
            data::data_use,
            data::export_save,
            data::import_open,
            data::backup_write
        ])
        .run(context)
        .expect("Nido n'a pas pu démarrer");
}
