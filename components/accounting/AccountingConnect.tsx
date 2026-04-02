import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DisconnectButton } from "./DisconnectButton";

type ProviderInfo = {
  id: "xero" | "myob";
  name: string;
  description: string;
  connectHref: string;
  logoText: string;
};

const PROVIDERS: ProviderInfo[] = [
  {
    id: "xero",
    name: "Xero",
    description: "Sync invoices and contacts to Xero. Supports Australian GST (OUTPUT2 tax type).",
    connectHref: "/api/accounting/xero/connect",
    logoText: "Xero",
  },
  {
    id: "myob",
    name: "MYOB",
    description: "Sync invoices and contacts to MYOB AccountRight. Requires a company file.",
    connectHref: "/api/accounting/myob/connect",
    logoText: "MYOB",
  },
];

export async function AccountingConnect() {
  const [xero, myob] = await Promise.all([
    prisma.accountingConnection.findUnique({ where: { provider: "xero" } }),
    prisma.accountingConnection.findUnique({ where: { provider: "myob" } }),
  ]);

  const status = { xero, myob };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
          Accounting Integration
        </h2>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-gray-500">
          Connect your accounting software to automatically sync invoices and customer contacts.
          GST is synced correctly as 10% inclusive tax.
        </p>

        <div className="space-y-3">
          {PROVIDERS.map((provider) => {
            const conn = status[provider.id];
            const isConnected = conn?.connected ?? false;

            return (
              <div
                key={provider.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-gray-100 text-xs font-bold text-gray-700">
                    {provider.logoText}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{provider.name}</p>
                    <p className="text-xs text-gray-500">{provider.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-4">
                  {isConnected ? (
                    <>
                      <span className="inline-flex items-center gap-1 text-xs text-green-700 font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        Connected
                      </span>
                      <DisconnectButton provider={provider.id} />
                    </>
                  ) : (
                    <a href={provider.connectHref}>
                      <Button variant="secondary" size="sm">
                        Connect
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-gray-400">
          OAuth credentials must be set in environment variables (XERO_CLIENT_ID / MYOB_CLIENT_ID)
          before connecting.
        </p>
      </CardContent>
    </Card>
  );
}
