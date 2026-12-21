"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

const MAX_SIDE = 512;

/** Resizes the picked image to a small PNG (keeps transparency). */
async function toSmallPng(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("convert failed");
  return new File([blob], "logo.png", { type: "image/png" });
}

export default function LogoInput({ currentUrl }: { currentUrl?: string | null }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const pickRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError(null);
    try {
      const png = await toSmallPng(f);
      const dt = new DataTransfer();
      dt.items.add(png);
      if (fileRef.current) fileRef.current.files = dt.files;
      setPreview(URL.createObjectURL(png));
      setRemoved(false);
    } catch {
      setError("Could not read this image. Try a PNG or JPG file.");
    } finally {
      e.target.value = "";
    }
  }

  function clear() {
    if (fileRef.current) fileRef.current.value = "";
    setPreview(null);
    setRemoved(true);
  }

  const shown = preview ?? (removed ? null : (currentUrl ?? null));

  return (
    <div className="flex items-center gap-4">
      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-white p-1.5">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="Gym logo" className="size-full object-contain" />
        ) : (
          <ImagePlus className="size-7 text-muted-foreground" />
        )}
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => pickRef.current?.click()}>
            {shown ? "Change logo" : "Upload logo"}
          </Button>
          {shown && (
            <Button type="button" variant="ghost" onClick={clear}>
              <Trash2 className="size-4" /> Remove
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Optional. Shown in the app and on receipts. PNG or JPG.</p>
        {error && <p className="text-xs text-danger">{error}</p>}
      </div>
      <input ref={pickRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
      <input ref={fileRef} type="file" name="logo" className="hidden" />
      {removed && !preview && <input type="hidden" name="remove_logo" value="1" />}
    </div>
  );
}
