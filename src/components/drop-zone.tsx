"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload } from "lucide-react";

interface DropZoneProps {
  onFileAccepted: (file: File) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

export function DropZone({ onFileAccepted, onError, disabled }: DropZoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: unknown[]) => {
      if (rejectedFiles.length > 0) {
        onError("Please drop a valid PNG file.");
        return;
      }
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      if (file.type !== "image/png") {
        onError("Only PNG files are accepted.");
        return;
      }

      onFileAccepted(file);
    },
    [onFileAccepted, onError]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/png": [".png"] },
    maxFiles: 1,
    disabled,
    multiple: false,
  });

  return (
    <div
      {...getRootProps()}
      className={`
        flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12
        transition-colors cursor-pointer
        ${isDragActive
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/25 hover:border-muted-foreground/50"
        }
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
      `}
    >
      <input {...getInputProps()} />
      <Upload className="h-10 w-10 text-muted-foreground" />
      <div className="text-center">
        <p className="text-lg font-medium">
          {isDragActive ? "Drop your PNG here" : "Drop your PNG here"}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          or click to browse. Square PNG, at least 1024x1024 (2048x2048 recommended)
        </p>
      </div>
    </div>
  );
}
