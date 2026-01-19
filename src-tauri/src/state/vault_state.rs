use serde::{Deserialize, Serialize};
use std::time::Instant;
use std::time::Duration;

use zeroize::Zeroize;

pub const TIMEOUT_DURATION: Duration = Duration::from_secs(15 * 60); // 15 minutes

#[derive(Serialize, Deserialize, Clone)]
pub struct EncryptedSecret {
    pub id: String,
    pub label: String,
    pub encrypted_content: String,
    pub nonce: String,
}

#[derive(Serialize, Deserialize, Clone, Zeroize)]
#[zeroize(drop)]
pub struct Secret {
    pub id: String,
    pub label: String,
    pub content: String,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct EncryptedPasswordEntry {
    pub id: String,
    pub website: String,
    pub username: String,
    pub encrypted_password: String,
    pub encrypted_notes: String,
    pub nonce: String,
}

#[derive(Serialize, Deserialize, Clone, Zeroize)]
#[zeroize(drop)]
pub struct PasswordEntry {
    pub id: String,
    pub website: String,
    pub username: String,
    pub password: String,
    pub notes: String,
}

#[derive(Serialize, Deserialize)]
pub struct VaultMetadata {
    pub salt: String,
    pub verifier: String,
    pub version: u32,
    #[serde(default)]
    pub secrets: Vec<EncryptedSecret>,
    #[serde(default)]
    pub passwords: Vec<EncryptedPasswordEntry>,
}

#[derive(Zeroize)]
#[zeroize(drop)]
pub struct VaultState {
    pub derived_key: Option<[u8; 32]>,
    #[zeroize(skip)]
    pub last_access: Option<Instant>,
}

impl VaultState {
    pub fn new() -> Self {
        Self {
            derived_key: None,
            last_access: None,
        }
    }

    pub fn lock(&mut self) {
        self.zeroize();
        self.last_access = None;
    }

    pub fn is_unlocked(&self) -> bool {
        if let (Some(_), Some(last)) = (&self.derived_key, self.last_access) {
            last.elapsed() < TIMEOUT_DURATION
        } else {
            false
        }
    }

    pub fn refresh(&mut self) {
        if self.derived_key.is_some() {
            self.last_access = Some(Instant::now());
        }
    }

    pub fn get_key(&mut self) -> Result<[u8; 32], String> {
        if self.is_unlocked() {
            self.refresh();
            Ok(self.derived_key.unwrap())
        } else {
            Err("Vault is locked".to_string())
        }
    }
}
