import { Outlet } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export default function DashboardLayout() {
  return (
    <SidebarProvider>
     
      <AppSidebar />
      
      {/* Area Contenuto Principale */}
      <SidebarInset>
        
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
          
            <span className="text-sm font-medium text-muted-foreground">Dashboard</span>
          </div>
        </header>

       
        <main className="flex flex-1 flex-col gap-4 p-4 pt-0">
           <div className="mt-4 min-h-[100vh] flex-1 rounded-xl md:min-h-min">
             <Outlet />
           </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}