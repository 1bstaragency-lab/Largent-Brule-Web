import { SITE_CLOSED } from "@/lib/site-status";
import { SiteClosedGate } from "@/components/site-closed";

// While the site is closed, swap the shop for the VIP SMS + email capture.
export default function ClosedLayout({ children }: { children: React.ReactNode }) {
  if (!SITE_CLOSED) return children;
  return <SiteClosedGate>{children}</SiteClosedGate>;
}
