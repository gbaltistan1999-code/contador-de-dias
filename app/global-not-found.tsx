import "@fontsource-variable/saira";
import "./globals.css";
import type { Metadata } from "next";
import { PtRootShell, ptRootMetadata, rootViewport } from "@/components/layout/PtRootShell";
import NotFound, { metadata as notFoundMetadata } from "./(pt)/not-found";

/** 404 global (URLs que não existem). Com dois layouts raiz (pt e es), o Next usa este arquivo; o conteúdo é o 404 em português. */
export const metadata: Metadata = { ...ptRootMetadata, ...notFoundMetadata };
export const viewport = rootViewport;

export default function GlobalNotFound() {
  return (
    <PtRootShell>
      <NotFound />
    </PtRootShell>
  );
}
