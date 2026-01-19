import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { GlassCard } from "../components/GlassCard";
import { SetupVault } from "../components/SetupVault";
import { UnlockVault } from "../components/UnlockVault";
import { SecretsManager } from "../components/SecretsManager";

interface Secret {
  id: string;
  label: string;
  content: string;
}

import { PasswordManager, PasswordEntry } from "../components/PasswordManager";

export const VaultPage = () => {
  const [exists, setExists] = useState<boolean | null>(null);
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [activeTab, setActiveTab] = useState<"secrets" | "passwords">("secrets");

  useEffect(() => {
    checkVault();
    const interval = setInterval(checkUnlockStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadData();
    } else {
      setSecrets([]);
      setPasswords([]);
    }
  }, [unlocked]);

  const checkVault = async () => {
    try {
      const result = await invoke<boolean>("vault_exists");
      setExists(result);
      if (result) await checkUnlockStatus();
    } catch (e) {
      setExists(false);
    }
  };

  const checkUnlockStatus = async () => {
    try {
      const isUnlocked = await invoke<boolean>("is_vault_unlocked");
      setUnlocked(isUnlocked);
    } catch (e) {}
  };

  const loadData = async () => {
    try {
      const [sData, pData] = await Promise.all([
        invoke<Secret[]>("get_secrets"),
        invoke<PasswordEntry[]>("list_password_entries")
      ]);
      setSecrets(sData);
      setPasswords(pData);
    } catch (e) {
      console.error(e);
    }
  };

  const handleInit = async (password: string) => {
    setLoading(true);
    setError(null);
    try {
      await invoke("init_vault", { password });
      setExists(true);
    } catch (e) {
      setError(e as string);
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async (password: string) => {
    setLoading(true);
    setError(null);
    try {
      await invoke("unlock_vault", { password });
      setUnlocked(true);
    } catch (e) {
      setError(e as string);
    } finally {
      setLoading(false);
    }
  };

  const handleLock = async () => {
    try {
      await invoke("lock_vault");
      setUnlocked(false);
    } catch (e) {}
  };

  const handleAddSecret = async (label: string, secretContent: string) => {
    setLoading(true);
    try {
      await invoke("add_secret", { label, secretContent });
      const data = await invoke<Secret[]>("get_secrets");
      setSecrets(data);
    } catch (e) {
      setError(e as string);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSecret = async (id: string) => {
    try {
      await invoke("delete_secret", { id });
      const data = await invoke<Secret[]>("get_secrets");
      setSecrets(data);
    } catch (e) {}
  };

  const handleAddPassword = async (website: string, username: string, password: string, notes: string) => {
    setLoading(true);
    try {
      await invoke("add_password_entry", { website, username, password, notes });
      const data = await invoke<PasswordEntry[]>("list_password_entries");
      setPasswords(data);
    } catch (e) {
      setError(e as string);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePassword = async (id: string) => {
    try {
      await invoke("delete_password_entry", { id });
      const data = await invoke<PasswordEntry[]>("list_password_entries");
      setPasswords(data);
    } catch (e) {}
  };

  if (exists === null) {
    return <div className="loading-container">Loading secure environment...</div>;
  }

  return (
    <main className="container">
      <GlassCard isWide={unlocked}>
        {!exists ? (
          <SetupVault onInit={handleInit} loading={loading} error={error} />
        ) : unlocked ? (
          <>
            <div className="tab-navigation">
              <button 
                className={`tab-button ${activeTab === "secrets" ? "active" : ""}`}
                onClick={() => setActiveTab("secrets")}
              >
                Secrets
              </button>
              <button 
                className={`tab-button ${activeTab === "passwords" ? "active" : ""}`}
                onClick={() => setActiveTab("passwords")}
              >
                Passwords
              </button>
              <button onClick={handleLock} className="lock-tag-nav">Lock</button>
            </div>

            {activeTab === "secrets" ? (
              <SecretsManager 
                secrets={secrets} 
                onAdd={handleAddSecret} 
                onDelete={handleDeleteSecret} 
                onLock={handleLock}
                loading={loading}
              />
            ) : (
              <PasswordManager
                entries={passwords}
                onAdd={handleAddPassword}
                onDelete={handleDeletePassword}
                loading={loading}
              />
            )}
          </>
        ) : (
          <UnlockVault onUnlock={handleUnlock} loading={loading} error={error} />
        )}
      </GlassCard>
    </main>
  );
};
