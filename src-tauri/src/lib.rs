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
    }];

    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:nido.db", migrations)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            garden::garden_files,
            garden::garden_image,
            garden::garden_open
        ])
        .run(tauri::generate_context!())
        .expect("Nido n'a pas pu démarrer");
}
