import { SecretsManager } from "../components/SecretsManager";
import { Secret } from "../services/tauri";

interface SecretsPageProps {
  secrets: Secret[];
  onAdd: (label: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onLock: () => Promise<void>;
  loading: boolean;
}

export const SecretsPage = (props: SecretsPageProps) => {
  console.log("[SecretsPage] Received props:", props);
  return <SecretsManager {...props} />;
};
