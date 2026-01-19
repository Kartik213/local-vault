import { PasswordManager } from "../components/PasswordManager";
import type { PasswordEntry } from "../services/tauri";

interface PasswordsPageProps {
  entries: PasswordEntry[];
  onAdd: (website: string, username: string, password: string, notes: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  loading: boolean;
}

export const PasswordsPage = (props: PasswordsPageProps) => {
  return <PasswordManager {...props} />;
};
