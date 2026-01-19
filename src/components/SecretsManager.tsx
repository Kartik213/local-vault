import { useState } from "react";
import { Plus, Trash2, ShieldCheck } from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Separator } from "./ui/separator";

import type { Secret } from "../services/tauri";

interface SecretsManagerProps {
  secrets: Secret[];
  onAdd: (label: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  loading: boolean;
}

export function SecretsManager({
  secrets,
  onAdd,
  onDelete,
  loading,
}: SecretsManagerProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState("");
  const [content, setContent] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await onAdd(label, content);
    setLabel("");
    setContent("");
    setShowAdd(false);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-blue-500" />
          <h1 className="text-lg font-semibold">Secure Secrets</h1>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowAdd((v) => !v)}
        >
          <Plus className="mr-1 h-4 w-4" />
          {showAdd ? "Cancel" : "Add Secret"}
        </Button>
      </div>

      <Separator />

      {/* Add Secret Form */}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="space-y-4 border-b border-border bg-muted/40 px-6 py-4"
        >
          <Input
            placeholder="Secret label (e.g. API Key, Wallet Seed)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
          />

          <Textarea
            placeholder="Paste secret content…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            required
          />

          <div className="flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? "Encrypting…" : "Encrypt & Store"}
            </Button>
          </div>
        </form>
      )}

      {/* Secrets List */}
      <div className="flex-1 overflow-y-auto">
        {secrets.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No secrets stored yet.
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {secrets.map((secret) => (
              <li
                key={secret.id}
                className="flex items-center justify-between px-6 py-3 hover:bg-muted/40"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="font-medium">
                    {secret.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Encrypted secret
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(secret.id)}
                  aria-label="Delete secret"
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground hover:text-red-500" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
