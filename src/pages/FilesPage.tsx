import { FileCode } from "lucide-react";

export function FilesPage() {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 border-b px-6 py-4">
        <FileCode className="h-5 w-5 text-blue-500" />
        <h1 className="text-lg font-semibold">Secure Files</h1>
      </div>

      {/* Empty / Placeholder State */}
      <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
        <FileCode className="h-10 w-10 text-muted-foreground" />

        <p className="text-sm font-medium">
          File encryption coming soon
        </p>

        <p className="max-w-sm text-xs text-muted-foreground">
          You’ll be able to add documents, images, and other files to your vault.
          Files will be encrypted locally and stored securely.
        </p>
      </div>
    </div>
  );
}
