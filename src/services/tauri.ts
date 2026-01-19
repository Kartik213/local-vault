import { invoke } from "@tauri-apps/api/core";

export interface PasswordEntry {
  id: string;
  website: string;
  username: string;
  password: string;
  notes: string;
}

export interface Secret {
  id: string;
  label: string;
  content: string;
}

export const tauriService = {
  async vaultExists(): Promise<boolean> {
    return await invoke("vault_exists");
  },
  async initVault(password: string): Promise<void> {
    await invoke("init_vault", { password });
  },
  async unlockVault(password: string): Promise<void> {
    await invoke("unlock_vault", { password });
  },
  async lockVault(): Promise<void> {
    await invoke("lock_vault");
  },
  async isVaultUnlocked(): Promise<boolean> {
    return await invoke("is_vault_unlocked");
  },
  async listSecrets(): Promise<Secret[]> {
    return await invoke("get_secrets");
  },
  async addSecret(label: string, secret: string): Promise<void> {
    await invoke("add_secret", { label, secret });
  },
  async deleteSecret(id: string): Promise<void> {
    await invoke("delete_secret", { id });
  },
  async listPasswordEntries(): Promise<PasswordEntry[]> {
    return await invoke("list_password_entries");
  },
  async addPasswordEntry(website: string, username: string, password_raw: string, notes: string): Promise<void> {
    await invoke("add_password_entry", { website, username, password: password_raw, notes });
  },
  async deletePasswordEntry(id: string): Promise<void> {
    await invoke("delete_password_entry", { id });
  },
  async clearClipboardAfter(delayMs: number): Promise<void> {
    await invoke("clear_clipboard_after", { delayMs });
  }
};
