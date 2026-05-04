"use client";

import { BuilderProvider } from "@/lib/store/builder-store";
import { exampleSeed } from "@/lib/seed";
import { BuilderShell } from "@/components/builder/builder-shell";

export default function CanvasPage() {
  return (
    <BuilderProvider scope="canvas" initial={exampleSeed()}>
      <BuilderShell />
    </BuilderProvider>
  );
}
