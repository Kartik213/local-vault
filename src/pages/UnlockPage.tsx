import { SetupVault } from "../components/SetupVault";
import { UnlockVault } from "../components/UnlockVault";

interface UnlockPageProps {
  exists: boolean;
  loading: boolean;
  error: string | null;
  onUnlock: (password: string) => Promise<void>;
  onInit: (password: string) => Promise<void>;
}

export const UnlockPage = ({
  exists,
  loading,
  error,
  onInit,
  onUnlock,
}: UnlockPageProps) => {
  return (
    <div className="h-screen w-screen flex items-start justify-center bg-background pt-[18vh]">
      <div className="w-full max-w-sm px-6">
        {!exists ? (
          <SetupVault onInit={onInit} loading={loading} error={error} />
        ) : (
          <UnlockVault onUnlock={onUnlock} loading={loading} error={error} />
        )}
      </div>
    </div>
  );
};
