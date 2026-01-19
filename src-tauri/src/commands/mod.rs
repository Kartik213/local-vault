pub mod passwords;
pub mod clipboard;

use crate::crypto;
use crate::state::vault_state::{Secret, VaultMetadata, VaultState, EncryptedSecret};
use argon2::{
    password_hash::{rand_core::OsRng, SaltString, PasswordHasher},
    Argon2, PasswordHash, PasswordVerifier,
};
use std::sync::Mutex;
use std::time::Instant;
use tauri::{AppHandle, State};
use uuid::Uuid;

use crate::crypto::zeroize;
use crate::storage::database;

#[tauri::command]
pub fn vault_exists(app_handle: AppHandle) -> bool {
    let path = match database::get_vault_path(&app_handle) {
        Ok(p) => p,
        Err(_) => return false,
    };
    path.exists()
}

#[tauri::command]
pub async fn init_vault(app_handle: AppHandle, password: String) -> Result<(), String> {
    let path = database::get_vault_path(&app_handle)?;
    if path.exists() {
        return Err("Vault already exists".to_string());
    }

    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();
    let verifier_hash = argon2
        .hash_password(password.as_bytes(), &salt)
        .map_err(|e| e.to_string())?
        .to_string();

    let metadata = VaultMetadata {
        salt: salt.as_str().to_string(),
        verifier: verifier_hash,
        version: 1,
        secrets: Vec::new(),
        passwords: Vec::new(),
    };

    database::save_vault(&app_handle, &metadata)?;

    Ok(())
}

#[tauri::command]
pub async fn unlock_vault(
    app_handle: AppHandle,
    state: State<'_, Mutex<VaultState>>,
    password: String,
) -> Result<(), String> {
    let path = database::get_vault_path(&app_handle)?;
    let metadata = database::load_vault(&app_handle).map_err(|_| {
        format!(
            "Vault schema mismatch. Please delete the vault file at: {:?} to reset.",
            path
        )
    })?;

    let parsed_hash = PasswordHash::new(&metadata.verifier).map_err(|e| e.to_string())?;

    Argon2::default()
        .verify_password(password.as_bytes(), &parsed_hash)
        .map_err(|_| "Invalid password".to_string())?;

    let key = crypto::derive_key(&password, &metadata.salt)?;

    let mut vault = state.lock().unwrap();
    vault.derived_key = Some(key);
    vault.last_access = Some(Instant::now());

    Ok(())
}

#[tauri::command]
pub fn lock_vault(state: State<'_, Mutex<VaultState>>) {
    let mut vault = state.lock().unwrap();
    vault.lock();
}

#[tauri::command]
pub fn is_vault_unlocked(state: State<'_, Mutex<VaultState>>) -> bool {
    let vault = state.lock().unwrap();
    vault.is_unlocked()
}

#[tauri::command]
pub async fn add_secret(
    app_handle: AppHandle,
    state: State<'_, Mutex<VaultState>>,
    label: String,
    secret_content: String,
) -> Result<(), String> {
    let key = {
        let mut vault = state.lock().unwrap();
        vault.get_key()?
    };

    let mut metadata = database::load_vault(&app_handle)?;

    let (encrypted_content, nonce) = crypto::encrypt_data(&key, secret_content.as_bytes())?;

    // Zeroize secret_content immediately
    let mut secret_content = secret_content;
    zeroize::zeroize_string(&mut secret_content);

    let encrypted_secret = EncryptedSecret {
        id: Uuid::new_v4().to_string(),
        label,
        encrypted_content,
        nonce,
    };

    metadata.secrets.push(encrypted_secret);
    database::save_vault(&app_handle, &metadata)?;

    Ok(())
}

#[tauri::command]
pub async fn get_secrets(
    app_handle: AppHandle,
    state: State<'_, Mutex<VaultState>>,
) -> Result<Vec<Secret>, String> {
    let key = {
        let mut vault = state.lock().unwrap();
        vault.get_key()?
    };

    let metadata = database::load_vault(&app_handle)?;

    let mut decrypted_secrets = Vec::new();

    for enc in metadata.secrets {
        let plaintext = crypto::decrypt_data(&key, &enc.encrypted_content, &enc.nonce)?;

        decrypted_secrets.push(Secret {
            id: enc.id,
            label: enc.label,
            content: String::from_utf8(plaintext).map_err(|e| e.to_string())?,
        });
    }

    Ok(decrypted_secrets)
}

#[tauri::command]
pub async fn delete_secret(
    app_handle: AppHandle,
    state: State<'_, Mutex<VaultState>>,
    id: String,
) -> Result<(), String> {
    {
        let mut vault = state.lock().unwrap();
        vault.get_key()?;
    }

    let mut metadata = database::load_vault(&app_handle)?;
    metadata.secrets.retain(|s| s.id != id);
    database::save_vault(&app_handle, &metadata)?;

    Ok(())
}
