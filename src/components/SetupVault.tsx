import { useState } from "react";
import { Shield } from "lucide-react";
import { PasswordInput } from "./ui/passwordInput";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

interface SetupVaultProps {
  onInit: (password: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export const SetupVault = ({ onInit, loading, error }: SetupVaultProps) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const isInvalid = password.length < 8 || password !== confirmPassword;

  return (
    <div className="flex flex-col items-center gap-3">
      <Shield className="h-8 w-8 text-muted-foreground" />

      <h1 className="text-xl font-semibold">Set up your vault</h1>
      <p className="text-sm text-muted-foreground text-center">
        Create a master password to secure your data.
      </p>

      <form onSubmit={(e) => {
        e.preventDefault();
        onInit(password);
      }} className="mt-4 w-full space-y-4">

        <PasswordInput
          placeholder="New master password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />

        <PasswordInput
          placeholder="Confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <p className="text-xs text-muted-foreground">
          Minimum 8 characters
        </p>

        {error && (
          <p className="text-sm text-red-500 text-center">{error}</p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={loading || isInvalid}
        >
          {loading ? <Spinner /> : "Create vault"}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Stored locally on this device
        </p>
      </form>
    </div>
  );
};
