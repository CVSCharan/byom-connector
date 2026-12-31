import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export default function DocsLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
