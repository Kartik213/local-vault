import { useState, useEffect, useCallback } from "react";
import { tauriService, Secret } from "../services/tauri";
import { PasswordEntry } from "../services/tauri";

export type VaultTab = "secrets" | "passwords" | "files";

export const useVault = () => {
  const [exists, setExists] = useState<boolean | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const s = await tauriService.listSecrets();
      const p = await tauriService.listPasswordEntries();
      setSecrets(s);
      setPasswords(p);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const checkVault = useCallback(async () => {
    try {
      const ex = await tauriService.vaultExists();
      setExists(ex);
      const un = await tauriService.isVaultUnlocked();
      setUnlocked(un);
      if (un) {
        await fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  }, [fetchData]);

  useEffect(() => {
    checkVault();
    const interval = setInterval(async () => {
      const un = await tauriService.isVaultUnlocked();
      if (un !== unlocked) {
        setUnlocked(un);
        if (un) fetchData();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [unlocked, checkVault, fetchData]);

  const initVault = async (password: string) => {
    setLoading(true);
    setError(null);
    try {
      await tauriService.initVault(password);
      setExists(true);
      setUnlocked(true);
    } catch (e: any) {
      setError(e.toString());
    } finally {
      setLoading(false);
    }
  };

  const unlockVault = async (password: string) => {
    setLoading(true);
    setError(null);
    try {
      await tauriService.unlockVault(password);
      setUnlocked(true);
      await fetchData();
    } catch (e: any) {
      setError("Incorrect password");
    } finally {
      setLoading(false);
    }
  };

  const lockVault = async () => {
    await tauriService.lockVault();
    setUnlocked(false);
    setSecrets([]);
    setPasswords([]);
  };

  const addSecret = async (label: string, content: string) => {
    setLoading(true);
    try {
      await tauriService.addSecret(label, content);
      await fetchData();
    } catch (e: any) {
      setError(e.toString());
    } finally {
      setLoading(false);
    }
  };

  const deleteSecret = async (id: string) => {
    await tauriService.deleteSecret(id);
    await fetchData();
  };

  const addPassword = async (website: string, username: string, password_raw: string, notes: string) => {
    setLoading(true);
    try {
      await tauriService.addPasswordEntry(website, username, password_raw, notes);
      await fetchData();
    } catch (e: any) {
      setError(e.toString());
    } finally {
      setLoading(false);
    }
  };

  const deletePassword = async (id: string) => {
    await tauriService.deletePasswordEntry(id);
    await fetchData();
  };

  return {
    exists,
    unlocked,
    loading,
    error,
    secrets,
    passwords,
    initVault,
    unlockVault,
    lockVault,
    addSecret,
    deleteSecret,
    addPassword,
    deletePassword
  };
};
