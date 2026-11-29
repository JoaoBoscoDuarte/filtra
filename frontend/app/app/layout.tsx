import { AppSidebar } from "@/components/app/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { WorkspaceProvider } from "@/lib/workspace";

export const metadata = { title: "Aplicação · filtra" };

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <WorkspaceProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="min-w-0">{children}</SidebarInset>
      </SidebarProvider>
    </WorkspaceProvider>
  );
}
