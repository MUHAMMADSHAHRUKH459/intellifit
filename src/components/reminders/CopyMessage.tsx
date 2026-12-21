"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export default function CopyMessage({ text }: { text: string }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      window.prompt("Copy this message:", text);
    }
  }

  return (
    <Button variant="ghost" size="icon" onClick={copy} aria-label="Copy message" title="Copy message">
      {done ? <Check className="size-4" /> : <Copy className="size-4" />}
    </Button>
  );
}
