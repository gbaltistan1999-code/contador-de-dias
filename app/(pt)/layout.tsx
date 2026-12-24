import "@fontsource-variable/saira";
import "../globals.css";
import { PtRootShell, ptRootMetadata, rootViewport } from "@/components/layout/PtRootShell";

export const metadata = ptRootMetadata;
export const viewport = rootViewport;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <PtRootShell>{children}</PtRootShell>;
}
