import { Sidebar } from "@/components/layout/Sidebar";
import { prisma } from "@/lib/prisma";
import { CompanionProvider } from "@/components/companion/CompanionProvider";
import { CompanionWidget } from "@/components/companion/CompanionWidget";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const settings = await prisma.workshopSettings.findUnique({ where: { id: "default" } });

  return (
    <CompanionProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar workshopName={settings?.businessName ?? "My Workshop"} />
        <div className="flex-1 flex flex-col overflow-hidden pt-14 lg:pt-0">
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
        </div>
      </div>
      <CompanionWidget />
    </CompanionProvider>
  );
}
