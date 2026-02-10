"use client";

export function GenerationProgress() {
  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <div className="w-full max-w-md h-2 bg-muted rounded-full overflow-hidden">
        <div className="h-full bg-primary rounded-full animate-indeterminate" />
      </div>
      <p className="text-sm text-muted-foreground">
        Generating icons for all platforms...
      </p>
    </div>
  );
}
