import { useEffect, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  Clipboard,
  Trash2,
} from "lucide-react";

import { Button } from "./ui/button";
import { tauriService } from "../services/tauri";
import type { PasswordEntry } from "../services/tauri";

interface Props {
  entry: PasswordEntry;
  onDelete: (id: string) => Promise<void>;
}

export function PasswordRow({ entry, onDelete }: Props) {
  const [revealed, setRevealed] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  function revealTemporarily() {
    setRevealed(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(
      () => setRevealed(false),
      5000
    );
  }

  async function copyPassword() {
    await navigator.clipboard.writeText(entry.password);
    await tauriService.clearClipboardAfter(10_000);
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <li className="flex items-center justify-between px-6 py-3 hover:bg-muted/40">
      <div className="min-w-0">
        <div className="font-medium">{entry.website}</div>
        <div className="text-xs text-muted-foreground">
          @{entry.username}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <code className="mr-2 text-xs text-muted-foreground">
          {revealed ? entry.password : "••••••••••••"}
        </code>

        <Button
          size="icon"
          variant="ghost"
          onClick={revealTemporarily}
          aria-label="Reveal password"
        >
          {revealed ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={copyPassword}
          aria-label="Copy password"
        >
          <Clipboard className="h-4 w-4" />
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={() => onDelete(entry.id)}
          aria-label="Delete entry"
        >
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      </div>
    </li>
  );
}
