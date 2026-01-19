import { useVault } from "./hooks/useVault";
import { UnlockPage } from "./pages/UnlockPage";
import { SecretsPage } from "./pages/SecretsPage";
import { PasswordsPage } from "./pages/PasswordsPage";
import { FilesPage } from "./pages/FilesPage";
import "./App.css";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs"
import { Button } from "./components/ui/button";
import { Lock } from "lucide-react";

function App() {
  const {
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
    deletePassword,
  } = useVault();
  
  console.log("[App] Secrets state:", secrets);

  if (exists === null) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="spinner mx-auto mb-4" />
          <p>Loading secure environment...</p>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <UnlockPage
        exists={exists}
        loading={loading}
        error={error}
        onInit={initVault}
        onUnlock={unlockVault}
      />
    );
  }

  return (
    <div className="h-screen w-screen bg-background">
      <Tabs defaultValue="secrets" className="flex h-full flex-col">
        {/* Top Bar */}
        <header className="flex items-center justify-between border-b px-6 py-3">
          <TabsList>
            <TabsTrigger value="secrets">Secrets</TabsTrigger>
            <TabsTrigger value="passwords">Passwords</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
          </TabsList>

          <Button
            variant="ghost"
            size="icon"
            onClick={lockVault}
            aria-label="Lock vault"
          >
            <Lock className="h-4 w-4" />
          </Button>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-hidden">
          <TabsContent value="secrets" className="h-full">
            <SecretsPage
              secrets={secrets}
              onAdd={addSecret}
              onDelete={deleteSecret}
              onLock={lockVault}
              loading={loading}
            />
          </TabsContent>

          <TabsContent value="passwords" className="h-full">
            <PasswordsPage
              entries={passwords}
              onAdd={addPassword}
              onDelete={deletePassword}
              loading={loading}
            />
          </TabsContent>

          <TabsContent value="files" className="h-full">
            <FilesPage />
          </TabsContent>
        </main>
      </Tabs>
    </div>
  );
}

export default App;