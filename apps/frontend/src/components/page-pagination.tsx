import { Button } from "@/components/ui/button";

export function PagePagination({
  page,
  limit,
  total,
  changePage,
}: {
  page: number;
  limit: number;
  total: number;
  changePage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <p>
        {total} registros · Página {page} de {pages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => changePage(Math.min(page - 1, pages))}
        >
          Anterior
        </Button>
        <Button variant="outline" disabled={page >= pages} onClick={() => changePage(page + 1)}>
          Siguiente
        </Button>
      </div>
    </nav>
  );
}
