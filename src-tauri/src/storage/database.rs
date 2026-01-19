use crate::state::vault_state::VaultMetadata;
use std::fs;
use std::path::PathBuf;
use tauri::AppHandle;
use tauri::Manager;

pub fn get_vault_path(app_handle: &AppHandle) -> Result<PathBuf, String> {
    let mut path = app_handle
        .path()
        .app_data_dir()
        .map_err(|e| e.to_string())?;

    if !path.exists() {
        fs::create_dir_all(&path).map_err(|e| e.to_string())?;
    }

    path.push("vault.json");
    Ok(path)
}

pub fn load_vault(app_handle: &AppHandle) -> Result<VaultMetadata, String> {
    let path = get_vault_path(app_handle)?;
    let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
    let metadata: VaultMetadata = serde_json::from_str(&content).map_err(|e| e.to_string())?;
    Ok(metadata)
}

pub fn save_vault(app_handle: &AppHandle, metadata: &VaultMetadata) -> Result<(), String> {
    let path = get_vault_path(app_handle)?;
    let json = serde_json::to_string(metadata).map_err(|e| e.to_string())?;
    fs::write(path, json).map_err(|e| e.to_string())?;
    Ok(())
}
