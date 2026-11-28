import { Link, useLocation } from "wouter";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getBreadcrumbEntries, type BreadcrumbEntry } from "@/lib/site-header-breadcrumb.utils";

export function SiteHeaderBreadcrumb() {
  const [location] = useLocation();
  const entries = getBreadcrumbEntries(location);

  return (
    <Breadcrumb aria-label="Ubicación actual" className="min-w-0">
      <BreadcrumbList>
        {entries.map((entry, index) => (
          <BreadcrumbEntryView
            key={`${entry.label}-${index}`}
            entry={entry}
            isCurrent={index === entries.length - 1}
            hasSeparator={index > 0}
          />
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function BreadcrumbEntryView({
  entry,
  isCurrent,
  hasSeparator,
}: {
  entry: BreadcrumbEntry;
  isCurrent: boolean;
  hasSeparator: boolean;
}) {
  return (
    <>
      {hasSeparator && <BreadcrumbSeparator />}
      <BreadcrumbItem>
        {isCurrent || !entry.href ? (
          <BreadcrumbPage>{entry.label}</BreadcrumbPage>
        ) : (
          <BreadcrumbLink render={<Link href={entry.href} />}>{entry.label}</BreadcrumbLink>
        )}
      </BreadcrumbItem>
    </>
  );
}
