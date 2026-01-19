mod state;
mod crypto;
mod storage;
mod commands;

use std::sync::Mutex;
use crate::state::vault_state::VaultState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(Mutex::new(VaultState::new()))
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            commands::vault_exists,
            commands::init_vault,
            commands::unlock_vault,
            commands::lock_vault,
            commands::is_vault_unlocked,
            commands::add_secret,
            commands::get_secrets,
            commands::delete_secret,
            commands::passwords::add_password_entry,
            commands::passwords::list_password_entries,
            commands::passwords::delete_password_entry,
            commands::clipboard::clear_clipboard_after,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
