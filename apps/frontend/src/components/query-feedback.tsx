import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function QueryFeedback({
  pending,
  loadingText = "Cargando…",
  error,
  retry,
}: {
  pending: boolean;
  loadingText?: string;
  error: Error | null;
  retry: () => void;
}) {
  if (pending)
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner aria-hidden="true" />
        {loadingText}
      </p>
    );
  if (!error) return null;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="alert" className="text-sm text-destructive">
        {error.message}
      </p>
      <Button variant="outline" onClick={retry}>
        Reintentar
      </Button>
    </div>
  );
}
