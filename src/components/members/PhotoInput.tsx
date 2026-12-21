"use client";

import { Camera, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import MemberAvatar from "@/components/members/MemberAvatar";
import { Button } from "@/components/ui/Button";

const MAX_SIDE = 480;

async function compress(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.82));
  if (!blob) throw new Error("compress failed");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export default function PhotoInput({ name, currentUrl }: { name: string; currentUrl?: string | null }) {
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
      const small = await compress(f);
      const dt = new DataTransfer();
      dt.items.add(small);
      if (fileRef.current) fileRef.current.files = dt.files;
      setPreview(URL.createObjectURL(small));
      setRemoved(false);
    } catch {
      setError("Could not read this image. Try another photo.");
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
      <MemberAvatar name="?" url={shown} className="size-20 text-2xl" />
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => pickRef.current?.click()}>
            <Camera className="size-4" /> {shown ? "Change photo" : "Add photo"}
          </Button>
          {shown && (
            <Button type="button" variant="ghost" onClick={clear}>
              <Trash2 className="size-4" /> Remove
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Optional. Photo is resized automatically.</p>
        {error && <p className="text-xs text-danger">{error}</p>}
      </div>
      {/* Hidden: picker (camera/gallery) and the compressed file that gets submitted */}
      <input ref={pickRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
      <input ref={fileRef} type="file" name={name} className="hidden" />
      {removed && !preview && <input type="hidden" name="remove_photo" value="1" />}
    </div>
  );
}
