pub mod zeroize;

use aes_gcm::{
    aead::{Aead, KeyInit},
    Aes256Gcm, Nonce,
};
use argon2::Argon2;
use rand::rngs::OsRng;
use rand::RngCore;
use base64::{Engine as _, engine::general_purpose};

pub fn derive_key(password: &str, salt: &str) -> Result<[u8; 32], String> {
    let mut output_key = [0u8; 32];
    let argon2 = Argon2::default();
    argon2
        .hash_password_into(password.as_bytes(), salt.as_bytes(), &mut output_key)
        .map_err(|e| e.to_string())?;
    Ok(output_key)
}

pub fn encrypt_data(key: &[u8; 32], data: &[u8]) -> Result<(String, String), String> {
    let cipher = Aes256Gcm::new_from_slice(key).map_err(|e| e.to_string())?;
    let mut nonce_bytes = [0u8; 12];
    OsRng.fill_bytes(&mut nonce_bytes);
    let nonce = Nonce::from_slice(&nonce_bytes);

    let ciphertext = cipher
        .encrypt(nonce, data)
        .map_err(|e| e.to_string())?;

    Ok((
        general_purpose::STANDARD.encode(ciphertext),
        general_purpose::STANDARD.encode(nonce_bytes),
    ))
}

pub fn decrypt_data(
    key: &[u8; 32],
    encrypted_content: &str,
    nonce_str: &str,
) -> Result<Vec<u8>, String> {
    let cipher = Aes256Gcm::new_from_slice(key).map_err(|e| e.to_string())?;
    let nonce_bytes = general_purpose::STANDARD
        .decode(nonce_str)
        .map_err(|e| e.to_string())?;
    let ciphertext = general_purpose::STANDARD
        .decode(encrypted_content)
        .map_err(|e| e.to_string())?;
    let nonce = Nonce::from_slice(&nonce_bytes);

    cipher.decrypt(nonce, &*ciphertext).map_err(|e| e.to_string())
}
