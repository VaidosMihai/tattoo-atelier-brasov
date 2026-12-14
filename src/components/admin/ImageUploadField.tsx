"use client";

import { Loader2, Upload } from "lucide-react";
import { useId, useState } from "react";
import { apiRequest } from "@/lib/api-client";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  id?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  id,
}: ImageUploadFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const res = await apiRequest<{ urlPath: string }>(
        "/api/admin/upload-public",
        {
          method: "POST",
          body: formData,
        }
      );
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onChange(res.data.urlPath);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className="block text-xs uppercase tracking-[0.18em] text-metallic-300"
      >
        {label}
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/demo/... sau /api/uploads/public/..."
          className="flex-1 border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100 focus:border-metallic-400 focus:outline-none"
        />
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-metallic-600 bg-obsidian-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-metallic-200 transition focus-within:border-metallic-300 focus-within:ring-1 focus-within:ring-metallic-300 hover:border-metallic-300">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          <span>{uploading ? "Se încarcă..." : "Încarcă imagine"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label={`Încarcă ${label}`}
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="sr-only"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}

      {value && (
        <div className="mt-2 flex items-center gap-3">
          <img
            src={value}
            alt={label}
            className="h-16 w-16 border border-metallic-800 object-cover"
          />
          <span className="break-all text-xs text-metallic-400">{value}</span>
        </div>
      )}
    </div>
  );
}
