use crate::crypto;
use crate::state::vault_state::{EncryptedPasswordEntry, PasswordEntry, VaultState};
use crate::storage::database;
use std::sync::Mutex;
use tauri::{AppHandle, State};
use uuid::Uuid;

#[tauri::command]
pub async fn add_password_entry(
    app_handle: AppHandle,
    state: State<'_, Mutex<VaultState>>,
    website: String,
    username: String,
    password: String,
    notes: String,
) -> Result<(), String> {
    let key = {
        let mut vault = state.lock().unwrap();
        vault.get_key()?
    };

    let mut metadata = database::load_vault(&app_handle)?;

    // Encrypt password and notes
    // We'll encrypt the password and notes as a JSON block or individually. 
    // For simplicity and matching current AES implementation, let's encrypt individually or pack them.
    // Let's pack them into a small struct/string to use one nonce per entry, or multiple nonces.
    // Individually is safer but let's just use one nonce for the entire entry's sensitive parts for efficiency.
    
    let sensitive_data = serde_json::json!({
        "password": password,
        "notes": notes
    }).to_string();

    let (encrypted_data, nonce) = crypto::encrypt_data(&key, sensitive_data.as_bytes())?;

    let entry = EncryptedPasswordEntry {
        id: Uuid::new_v4().to_string(),
        website,
        username,
        encrypted_password: encrypted_data,
        encrypted_notes: String::new(), // using one field for both in this implementation choice
        nonce,
    };

    metadata.passwords.push(entry);
    database::save_vault(&app_handle, &metadata)?;

    Ok(())
}

#[tauri::command]
pub async fn list_password_entries(
    app_handle: AppHandle,
    state: State<'_, Mutex<VaultState>>,
) -> Result<Vec<PasswordEntry>, String> {
    let key = {
        let mut vault = state.lock().unwrap();
        vault.get_key()?
    };

    let metadata = database::load_vault(&app_handle)?;
    let mut entries = Vec::new();

    for enc in metadata.passwords {
        let plaintext_bytes = crypto::decrypt_data(&key, &enc.encrypted_password, &enc.nonce)?;
        let plaintext: serde_json::Value = serde_json::from_slice(&plaintext_bytes).map_err(|e| e.to_string())?;

        entries.push(PasswordEntry {
            id: enc.id,
            website: enc.website,
            username: enc.username,
            password: plaintext["password"].as_str().unwrap_or("").to_string(),
            notes: plaintext["notes"].as_str().unwrap_or("").to_string(),
        });
    }

    Ok(entries)
}

#[tauri::command]
pub async fn delete_password_entry(
    app_handle: AppHandle,
    state: State<'_, Mutex<VaultState>>,
    id: String,
) -> Result<(), String> {
    {
        let mut vault = state.lock().unwrap();
        vault.get_key()?;
    }

    let mut metadata = database::load_vault(&app_handle)?;
    metadata.passwords.retain(|p| p.id != id);
    database::save_vault(&app_handle, &metadata)?;

    Ok(())
}
