// Pas de console en plus de la fenêtre dans la version installée.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    nido_lib::run()
}
