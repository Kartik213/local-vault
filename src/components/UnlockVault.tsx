import { useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { PasswordInput } from "./ui/passwordInput";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

interface UnlockVaultProps {
  onUnlock: (password: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export const UnlockVault = ({ onUnlock, loading, error }: UnlockVaultProps) => {
  const [password, setPassword] = useState("");

  return (
    <div className="flex flex-col items-center gap-3">
      <Lock className="h-8 w-8 text-muted-foreground" />

      <h1 className="text-xl font-semibold">Vault locked</h1>
      <p className="text-sm text-muted-foreground text-center">
        Enter your master password to unlock.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onUnlock(password);
        }}
        className="mt-4 w-full space-y-4"
      >
        <PasswordInput
          placeholder="Master password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />

        {error && (
          <p className="text-sm text-red-500 text-center">{error}</p>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Spinner /> : "Unlock vault"}
        </Button>
      </form>
    </div>
  );
};
