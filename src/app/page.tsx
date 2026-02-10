"use client";

import { useState, useCallback } from "react";
import { DropZone } from "@/components/drop-zone";
import { GenerationProgress } from "@/components/generation-progress";
import { IconPreview } from "@/components/icon-preview";
import { Button } from "@/components/ui/button";
import { Download, X } from "lucide-react";

type AppState = "idle" | "selected" | "processing" | "complete" | "error";

export default function Home() {
  const [state, setState] = useState<AppState>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [zipUrl, setZipUrl] = useState<string | null>(null);

  const handleFileAccepted = useCallback((accepted: File) => {
    // Clean up previous zip URL
    setZipUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });

    setFile(accepted);
    setError("");
    setState("selected");

    // Create preview and read dimensions
    const url = URL.createObjectURL(accepted);
    setPreview(url);

    const img = new Image();
    img.onload = () => {
      setDimensions(`${img.width}x${img.height}`);
    };
    img.src = url;
  }, []);

  const handleError = useCallback((message: string) => {
    setError(message);
    setState("error");
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!file) return;
    setState("processing");
    setError("");

    try {
      const formData = new FormData();
      formData.append("icon", file);

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Generation failed.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setZipUrl(url);
      setState("complete");
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }, [file]);

  const handleReset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview);
    if (zipUrl) URL.revokeObjectURL(zipUrl);
    setFile(null);
    setPreview(null);
    setDimensions("");
    setError("");
    setZipUrl(null);
    setState("idle");
  }, [preview, zipUrl]);

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-12 flex flex-col gap-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Icon Generator</h1>
          <p className="text-muted-foreground mt-2">
            Drop a PNG and get all icon sizes for every platform in one ZIP
          </p>
        </div>

        {/* Drop Zone — show when idle or error */}
        {(state === "idle" || state === "error") && (
          <DropZone
            onFileAccepted={handleFileAccepted}
            onError={handleError}
          />
        )}

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* File Preview — show when selected or complete */}
        {(state === "selected" || state === "complete") && preview && (
          <div className="flex items-center gap-4 rounded-xl border p-4">
            <div className="checkerboard rounded-lg overflow-hidden flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Icon preview"
                className="w-20 h-20 object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{file?.name}</p>
              <p className="text-sm text-muted-foreground">{dimensions}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleReset}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Generate Button */}
        {state === "selected" && (
          <Button size="lg" className="w-full" onClick={handleGenerate}>
            Generate Icons
          </Button>
        )}

        {/* Progress */}
        {state === "processing" && <GenerationProgress />}

        {/* Download + Preview */}
        {state === "complete" && zipUrl && (
          <>
            <Button size="lg" className="w-full" asChild>
              <a href={zipUrl} download="icons.zip">
                <Download className="mr-2 h-4 w-4" />
                Download ZIP
              </a>
            </Button>
            <IconPreview />
          </>
        )}
      </main>

      <footer className="text-center text-xs text-muted-foreground py-6">
        All processing happens server-side. Your image is not stored.
      </footer>
    </div>
  );
}
