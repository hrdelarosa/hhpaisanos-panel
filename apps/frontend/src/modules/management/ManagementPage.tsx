import { useEffect, useState } from "react";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  AttentionConceptResponse,
  AttentionModuleResponse,
  ObserverAssignmentResponse,
  ObserverResponse,
  OperationResponse,
  PaginatedResponse,
} from "@hhpaisanos/shared";
import { DataTable, type DataTableColumn } from "@/components/data-table";
import { FormDialog } from "@/components/form-dialog";
import PageHeader from "@/components/page-header";
import { PagePagination } from "@/components/page-pagination";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { usePagination } from "@/hooks/usePagination";
import {
  listAttentionConcepts,
  listAttentionModules,
  listAssignments,
  listObservers,
  listOperations,
} from "./management.api";

export interface FormField {
  key: string;
  label: string;
  type?: "text" | "date" | "number" | "textarea" | "boolean" | "select";
  options?: { value: string; label: string }[];
  optionsKey?:
    | "activeObservers"
    | "activeOperations"
    | "activeModules"
    | "activeAssignments"
    | "activeConcepts";
  required?: boolean;
}

export interface ManagementConfig<T extends { id: string }> {
  title: string;
  description: string;
  singular: string;
  resource: string;
  queryKey: string;
  fields: FormField[];
  columns: {
    key: string;
    label: string;
    render: (item: T, related: RelatedLabels) => React.ReactNode;
  }[];
  list: (params: { page: number; limit: number }) => Promise<PaginatedResponse<T>>;
  save: (input: Record<string, unknown>, id?: string) => Promise<T>;
  extraActions?: (item: T, refresh: () => void) => React.ReactNode;
  hideCreate?: boolean;
}

interface ReportDetailDraft {
  conceptId: string;
  quantity: number;
  description: string | null;
}

interface RelatedLabels {
  observers: Map<string, string>;
  operations: Map<string, string>;
  modules: Map<string, string>;
  assignments: Map<string, string>;
  concepts: Map<string, string>;
  conceptRequiresDescription: Map<string, boolean>;
  activeObservers: Map<string, string>;
  activeOperations: Map<string, string>;
  activeModules: Map<string, string>;
  activeAssignments: Map<string, string>;
  activeConcepts: Map<string, string>;
}

function EditDialog<T extends { id: string }>({
  config,
  item,
  related,
  onOpenChange,
}: {
  config: ManagementConfig<T>;
  item?: T;
  related: RelatedLabels;
  onOpenChange: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const initialDetails =
    item && "details" in item && Array.isArray(item.details)
      ? (item.details as ReportDetailDraft[])
      : [{ conceptId: "", quantity: 1, description: "" }];
  const [detailCount, setDetailCount] = useState(initialDetails.length);
  function changeOpen(next: boolean) {
    setOpen(next);
    onOpenChange(next);
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const input: Record<string, unknown> = {};
    for (const field of config.fields) {
      const value = form.get(field.key);
      if (field.key === "details" && config.queryKey === "attention-reports") {
        const concepts = form.getAll("conceptId");
        const quantities = form.getAll("quantity");
        const descriptions = form.getAll("detailDescription");
        input.details = concepts.flatMap((conceptId, index) =>
          conceptId
            ? [
                {
                  conceptId,
                  quantity: Number(quantities[index]),
                  description: descriptions[index] || null,
                },
              ]
            : [],
        );
      } else if (field.type === "boolean") input[field.key] = value === "on";
      else if (field.type === "number") input[field.key] = value ? Number(value) : undefined;
      else input[field.key] = value === "" ? null : value;
    }
    if (Array.isArray(input.details)) {
      const details = input.details as ReportDetailDraft[];
      if (new Set(details.map((detail) => detail.conceptId)).size !== details.length) {
        setError(new Error("Cada concepto solo puede aparecer una vez en el reporte."));
        setPending(false);
        return;
      }
      const invalid = details.find(
        (detail) =>
          related.conceptRequiresDescription.get(String(detail.conceptId)) &&
          !detail.description?.trim(),
      );
      if (invalid) {
        setError(
          new Error(
            `El concepto “${related.concepts.get(String(invalid.conceptId))}” requiere una descripción.`,
          ),
        );
        setPending(false);
        return;
      }
    }
    try {
      await config.save(input, item?.id);
      toast.success(`${config.singular} ${item ? "actualizado" : "creado"}`);
      changeOpen(false);
    } catch (cause) {
      const caught = cause instanceof Error ? cause : new Error("No se pudo guardar.");
      setError(caught);
      toast.error(caught.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <FormDialog
      mode={item ? "edit" : "create"}
      module={config.singular}
      description={`${item ? "Actualice" : "Complete"} la información de ${config.singular}.`}
      open={open}
      onOpenChange={changeOpen}
      onSubmit={submit}
      isPending={pending}
      error={error}
    >
      {config.fields.map((field) => {
        const initial = item ? (item as Record<string, unknown>)[field.key] : undefined;
        return (
          <Field key={field.key}>
            {field.type !== "boolean" && (
              <FieldLabel htmlFor={`${config.resource}-${field.key}`}>{field.label}</FieldLabel>
            )}
            {field.type === "boolean" ? (
              <label className="flex items-center gap-2 text-sm">
                <input
                  id={`${config.resource}-${field.key}`}
                  name={field.key}
                  type="checkbox"
                  defaultChecked={Boolean(initial ?? true)}
                />{" "}
                {field.label}
              </label>
            ) : field.type === "textarea" ? (
              <Textarea
                id={`${config.resource}-${field.key}`}
                name={field.key}
                defaultValue={String(initial ?? "")}
                required={field.required}
              />
            ) : field.key === "details" ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: detailCount }, (_, index) => (
                  <div
                    key={index}
                    className="grid items-start gap-3 rounded-md border p-3 sm:grid-cols-2"
                    data-report-detail
                  >
                    <select
                      name="conceptId"
                      aria-label={`Concepto ${index + 1}`}
                      defaultValue={initialDetails[index]?.conceptId ?? ""}
                      className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                      required
                    >
                      <option value="">Seleccionar concepto…</option>
                      {[
                        ...related.activeConcepts,
                        ...initialDetails
                          .filter((d) => d.conceptId && !related.activeConcepts.has(d.conceptId))
                          .map(
                            (d) =>
                              [d.conceptId, related.concepts.get(d.conceptId) ?? d.conceptId] as [
                                string,
                                string,
                              ],
                          ),
                      ].map(([id, label]) => (
                        <option key={id} value={id}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <Input
                      name="quantity"
                      type="number"
                      min={1}
                      defaultValue={initialDetails[index]?.quantity ?? 1}
                      required
                      aria-label={`Cantidad del concepto ${index + 1}`}
                    />
                    <Textarea
                      name="detailDescription"
                      defaultValue={initialDetails[index]?.description ?? ""}
                      placeholder="Descripción (si el concepto la requiere)"
                    />
                    {detailCount > 1 && index === detailCount - 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDetailCount((count) => count - 1)}
                      >
                        Quitar último concepto
                      </Button>
                    )}
                  </div>
                ))}
                {detailCount < 100 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDetailCount((count) => count + 1)}
                  >
                    Agregar concepto
                  </Button>
                )}
              </div>
            ) : field.type === "select" ? (
              <select
                id={`${config.resource}-${field.key}`}
                name={field.key}
                defaultValue={String(initial ?? "")}
                required={field.required}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Seleccionar…</option>
                {(field.optionsKey
                  ? [...related[field.optionsKey]].map(([value, label]) => ({ value, label }))
                  : (field.options ?? [])
                ).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                id={`${config.resource}-${field.key}`}
                name={field.key}
                type={field.type ?? "text"}
                defaultValue={initial == null ? "" : String(initial)}
                required={field.required}
              />
            )}
          </Field>
        );
      })}
    </FormDialog>
  );
}

export function ManagementPage<T extends { id: string }>({
  config,
}: {
  config: ManagementConfig<T>;
}) {
  const [dialogItem, setDialogItem] = useState<T | null | undefined>(undefined);
  const queryClient = useQueryClient();
  const needsRelated =
    config.queryKey === "observer-assignments" || config.queryKey === "attention-reports";
  const relatedQueries = useQueries({
    queries: [
      {
        queryKey: ["lookup", "observers"],
        queryFn: () => listObservers({ page: 1, limit: 100 }),
        enabled: needsRelated,
      },
      {
        queryKey: ["lookup", "operations"],
        queryFn: () => listOperations({ page: 1, limit: 100 }),
        enabled: needsRelated,
      },
      {
        queryKey: ["lookup", "modules"],
        queryFn: () => listAttentionModules({ page: 1, limit: 100 }),
        enabled: needsRelated,
      },
      {
        queryKey: ["lookup", "assignments"],
        queryFn: () => listAssignments({ page: 1, limit: 100 }),
        enabled: config.queryKey === "attention-reports",
      },
      {
        queryKey: ["lookup", "concepts"],
        queryFn: () => listAttentionConcepts({ page: 1, limit: 100 }),
        enabled: config.queryKey === "attention-reports",
      },
    ],
  });
  const observers = (relatedQueries[0].data?.items ?? []) as ObserverResponse[];
  const operations = (relatedQueries[1].data?.items ?? []) as OperationResponse[];
  const modules = (relatedQueries[2].data?.items ?? []) as AttentionModuleResponse[];
  const assignments = (relatedQueries[3].data?.items ?? []) as ObserverAssignmentResponse[];
  const concepts = (relatedQueries[4].data?.items ?? []) as AttentionConceptResponse[];
  const related: RelatedLabels = {
    observers: new Map(observers.map((o) => [o.id, `${o.firstName} ${o.paternalLastName}`])),
    operations: new Map(operations.map((o) => [o.id, `${o.season} ${o.year}`])),
    modules: new Map(modules.map((m) => [m.id, `${m.name} · ${m.municipality}`])),
    assignments: new Map(
      assignments.map((a) => [
        a.id,
        `${observers.find((o) => o.id === a.observerId)?.firstName ?? "Observador"} · ${operations.find((o) => o.id === a.operationId)?.year ?? "Operativo"} · ${modules.find((m) => m.id === a.moduleId)?.name ?? "Módulo"}`,
      ]),
    ),
    concepts: new Map(concepts.map((c) => [c.id, `${c.code} · ${c.name}`])),
    conceptRequiresDescription: new Map(concepts.map((c) => [c.id, c.requiresDescription])),
    activeObservers: new Map(
      observers
        .filter((o) => o.isActive)
        .map((o) => [o.id, `${o.firstName} ${o.paternalLastName}`]),
    ),
    activeOperations: new Map(
      operations.filter((o) => o.status === "active").map((o) => [o.id, `${o.season} ${o.year}`]),
    ),
    activeModules: new Map(
      modules.filter((m) => m.isActive).map((m) => [m.id, `${m.name} · ${m.municipality}`]),
    ),
    activeAssignments: new Map(
      assignments
        .filter(
          (a) =>
            operations.some((o) => o.id === a.operationId && o.status === "active") &&
            observers.some((o) => o.id === a.observerId && o.isActive) &&
            modules.some((m) => m.id === a.moduleId && m.isActive),
        )
        .map((a) => [
          a.id,
          `${observers.find((o) => o.id === a.observerId)?.firstName ?? "Observador"} · ${operations.find((o) => o.id === a.operationId)?.year ?? "Operativo"} · ${modules.find((m) => m.id === a.moduleId)?.name ?? "Módulo"}`,
        ]),
    ),
    activeConcepts: new Map(
      concepts.filter((c) => c.isActive).map((c) => [c.id, `${c.code} · ${c.name}`]),
    ),
  };
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const pagination = usePagination({
    page,
    limit,
    pageSizes: [10, 20, 25, 30],
    onChange: (change) => {
      if (change.page) setPage(change.page);
      if (change.limit) setLimit(change.limit);
    },
  });
  const query = useQuery({
    queryKey: [config.queryKey, pagination.page, pagination.limit],
    queryFn: () => config.list({ page: pagination.page, limit: pagination.limit }),
  });
  const meta = query.data?.meta;
  useEffect(() => {
    if (meta?.totalPages && pagination.page > meta.totalPages) setPage(meta.totalPages);
  }, [meta?.totalPages, pagination.page]);
  const columns: DataTableColumn<T>[] = config.columns.map((c) => ({
    key: c.key,
    header: c.label,
    render: (item) => c.render(item, related),
  }));
  const refresh = () => void queryClient.invalidateQueries({ queryKey: [config.queryKey] });
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader title={config.title} description={config.description} />
        {!config.hideCreate && (
          <Button onClick={() => setDialogItem(null)}>Crear {config.singular}</Button>
        )}
      </div>
      <DataTable
        ariaLabel={config.title}
        columns={columns}
        data={query.data?.items}
        isPending={query.isPending}
        isError={query.isError}
        isSuccess={query.isSuccess}
        onRetry={() => void query.refetch()}
        getRowKey={(item) => item.id}
        emptyMessage={`No hay ${config.title.toLowerCase()} registrados.`}
        renderActions={(item) => (
          <div className="flex items-center gap-1">
            {config.extraActions?.(item, refresh)}
            <Button size="sm" variant="outline" onClick={() => setDialogItem(item)}>
              Editar
            </Button>
          </div>
        )}
      />
      <PagePagination
        text={config.title.toLowerCase()}
        meta={meta}
        limit={pagination.limit}
        pageSizes={[10, 20, 25, 30]}
        onValueChange={(value) => pagination.setPageSize(value)}
        onPreviousClick={() => meta && pagination.goToPreviousPage(meta)}
        onNextClick={() => meta && pagination.goToNextPage(meta)}
      />
      {dialogItem !== undefined && (
        <EditDialog
          key={dialogItem?.id ?? "new"}
          config={config}
          item={dialogItem ?? undefined}
          related={related}
          onOpenChange={(open) => {
            if (!open) {
              setDialogItem(undefined);
              refresh();
            }
          }}
        />
      )}
    </>
  );
}
