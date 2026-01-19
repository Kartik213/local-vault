import { useState } from "react";
import {
  Plus,
  KeyRound,
} from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Separator } from "./ui/separator";

import type { PasswordEntry } from "../services/tauri";
import { PasswordRow } from "./PasswordRow";

interface PasswordManagerProps {
  entries: PasswordEntry[];
  onAdd: (
    website: string,
    username: string,
    password: string,
    notes: string
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  loading: boolean;
}

export function PasswordManager({
  entries,
  onAdd,
  onDelete,
  loading,
}: PasswordManagerProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    website: "",
    username: "",
    password: "",
    notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onAdd(
      form.website,
      form.username,
      form.password,
      form.notes
    );
    setForm({ website: "", username: "", password: "", notes: "" });
    setShowAdd(false);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-blue-500" />
          <h1 className="text-lg font-semibold">Passwords</h1>
        </div>

        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAdd((v) => !v)}
        >
          <Plus className="mr-1 h-4 w-4" />
          {showAdd ? "Cancel" : "Add entry"}
        </Button>
      </div>

      <Separator />

      {/* Add Entry */}
      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border-b bg-muted/40 px-6 py-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Website"
              value={form.website}
              onChange={(e) =>
                setForm({ ...form, website: e.target.value })
              }
              required
            />
            <Input
              placeholder="Username"
              value={form.username}
              onChange={(e) =>
                setForm({ ...form, username: e.target.value })
              }
              required
            />
          </div>

          <Input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
          />

          <Textarea
            placeholder="Notes (optional)"
            rows={2}
            value={form.notes}
            onChange={(e) =>
              setForm({ ...form, notes: e.target.value })
            }
          />

          <div className="flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : "Encrypt & save"}
            </Button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {entries.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No passwords stored yet.
          </div>
        ) : (
          <ul className="divide-y">
            {entries.map((entry) => (
              <PasswordRow
                key={entry.id}
                entry={entry}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
