import { redirect } from "next/navigation";
import { HomepageLive } from "@/components/homepage-live";
import { SITE_CLOSED } from "@/lib/site-status";

// Former "Browse Anyway" sneak-peek route. While the site is closed until
// the capsule releases there is no browsing, so send visitors back to the
// VIP gate.
export default function PreviewPage() {
  if (SITE_CLOSED) redirect("/");
  return <HomepageLive minimal />;
}
