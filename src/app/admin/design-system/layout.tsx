import { PreviewShell } from "@/design-system/docs/preview-shell";

export default function DesignSystemLayout({ children }: LayoutProps<"/admin/design-system">) {
  return <PreviewShell>{children}</PreviewShell>;
}
