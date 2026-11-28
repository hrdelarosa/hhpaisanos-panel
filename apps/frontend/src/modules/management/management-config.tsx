import type {
  AttentionConceptResponse,
  AttentionModuleResponse,
  AttentionReportResponse,
  ObserverAssignmentResponse,
  ObserverResponse,
  OperationResponse,
} from "@hhpaisanos/shared";
import { formatDate, formatOperationalDate } from "@/lib/formatters";
import {
  changeOperationStatus,
  listAttentionConcepts,
  listAttentionModules,
  listAssignments,
  listObservers,
  listOperations,
  listReports,
  saveAttentionConcept,
  saveAttentionModule,
  saveAssignment,
  saveObserver,
  saveOperation,
  saveReport,
} from "./management.api";
import type { ManagementConfig } from "./ManagementPage";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ReportDeleteAction } from "./ReportDeleteAction";

export const operationsConfig: ManagementConfig<OperationResponse> = {
  title: "Operativos",
  description: "Administra las temporadas y periodos operativos.",
  singular: "operativo",
  resource: "operation",
  queryKey: "operations",
  list: listOperations,
  save: saveOperation,
  fields: [
    {
      key: "season",
      label: "Temporada",
      type: "select",
      required: true,
      options: [
        { value: "easter", label: "Semana Santa" },
        { value: "summer", label: "Verano" },
        { value: "winter", label: "Invierno" },
      ],
    },
    { key: "year", label: "Año", type: "number", required: true },
    { key: "startDate", label: "Fecha de inicio", type: "date", required: true },
    { key: "endDate", label: "Fecha de cierre", type: "date", required: true },
  ],
  columns: [
    {
      key: "season",
      label: "Temporada",
      render: (r) => ({ easter: "Semana Santa", summer: "Verano", winter: "Invierno" })[r.season],
    },
    { key: "year", label: "Año", render: (r) => r.year },
    {
      key: "dates",
      label: "Periodo",
      render: (r) => `${formatOperationalDate(r.startDate)} – ${formatOperationalDate(r.endDate)}`,
    },
    {
      key: "status",
      label: "Estado",
      render: (r) => ({ draft: "Borrador", active: "Activo", closed: "Cerrado" })[r.status],
    },
  ],
  extraActions: (item, refresh) =>
    item.status === "closed" ? null : (
      <Button
        size="sm"
        variant="ghost"
        onClick={() =>
          void changeOperationStatus(item.id, item.status === "active" ? "close" : "open")
            .then(() => {
              toast.success("Estado actualizado");
              refresh();
            })
            .catch((e) => toast.error(e.message))
        }
      >
        {item.status === "active" ? "Cerrar" : "Abrir"}
      </Button>
    ),
};

export const modulesConfig: ManagementConfig<AttentionModuleResponse> = {
  title: "Módulos de atención",
  description: "Administra los puntos de atención del programa.",
  singular: "módulo",
  resource: "attention-module",
  queryKey: "attention-modules",
  list: listAttentionModules,
  save: saveAttentionModule,
  fields: [
    { key: "name", label: "Nombre", required: true },
    { key: "municipality", label: "Municipio", required: true },
    { key: "location", label: "Ubicación" },
    { key: "isActive", label: "Estado", type: "boolean" },
  ],
  columns: [
    { key: "name", label: "Módulo", render: (r) => r.name },
    { key: "municipality", label: "Municipio", render: (r) => r.municipality },
    { key: "location", label: "Ubicación", render: (r) => r.location || "—" },
    { key: "active", label: "Estado", render: (r) => (r.isActive ? "Activo" : "Inactivo") },
  ],
};

export const conceptsConfig: ManagementConfig<AttentionConceptResponse> = {
  title: "Conceptos de atención",
  description: "Configura los conceptos que se registran en los reportes.",
  singular: "concepto",
  resource: "attention-concept",
  queryKey: "attention-concepts",
  list: listAttentionConcepts,
  save: saveAttentionConcept,
  fields: [
    { key: "code", label: "Código", required: true },
    { key: "name", label: "Nombre", required: true },
    { key: "description", label: "Descripción", type: "textarea" },
    { key: "displayOrder", label: "Orden", type: "number", required: true },
    { key: "requiresDescription", label: "Requiere descripción", type: "boolean" },
    { key: "isActive", label: "Activo", type: "boolean" },
  ],
  columns: [
    { key: "code", label: "Código", render: (r) => r.code },
    { key: "name", label: "Nombre", render: (r) => r.name },
    { key: "order", label: "Orden", render: (r) => r.displayOrder },
    {
      key: "description",
      label: "Descripción requerida",
      render: (r) => (r.requiresDescription ? "Sí" : "No"),
    },
    { key: "active", label: "Estado", render: (r) => (r.isActive ? "Activo" : "Inactivo") },
  ],
};

export const observersConfig: ManagementConfig<ObserverResponse> = {
  title: "Observadores",
  description: "Administra el padrón de observadores.",
  singular: "observador",
  resource: "observer",
  queryKey: "observers",
  list: listObservers,
  save: saveObserver,
  fields: [
    { key: "firstName", label: "Nombre(s)", required: true },
    { key: "paternalLastName", label: "Apellido paterno", required: true },
    { key: "maternalLastName", label: "Apellido materno" },
    { key: "isActive", label: "Activo", type: "boolean" },
  ],
  columns: [
    {
      key: "name",
      label: "Nombre",
      render: (r) =>
        [r.firstName, r.paternalLastName, r.maternalLastName].filter(Boolean).join(" "),
    },
    { key: "active", label: "Estado", render: (r) => (r.isActive ? "Activo" : "Inactivo") },
    { key: "created", label: "Registro", render: (r) => formatDate(r.createdAt) },
  ],
};

export const assignmentsConfig: ManagementConfig<ObserverAssignmentResponse> = {
  title: "Asignaciones",
  description: "Vincula observadores con operativos y módulos.",
  singular: "asignación",
  resource: "assignment",
  queryKey: "observer-assignments",
  list: listAssignments,
  save: saveAssignment,
  fields: [
    {
      key: "observerId",
      label: "Observador",
      type: "select",
      optionsKey: "activeObservers",
      required: true,
    },
    {
      key: "operationId",
      label: "Operativo",
      type: "select",
      optionsKey: "activeOperations",
      required: true,
    },
    {
      key: "moduleId",
      label: "Módulo",
      type: "select",
      optionsKey: "activeModules",
      required: true,
    },
    { key: "startDate", label: "Inicio", type: "date", required: true },
    { key: "endDate", label: "Fin", type: "date" },
  ],
  columns: [
    {
      key: "observer",
      label: "Observador",
      render: (r, l) => l.observers.get(r.observerId) ?? "No disponible",
    },
    {
      key: "operation",
      label: "Operativo",
      render: (r, l) => l.operations.get(r.operationId) ?? "No disponible",
    },
    {
      key: "module",
      label: "Módulo",
      render: (r, l) => l.modules.get(r.moduleId) ?? "No disponible",
    },
    {
      key: "dates",
      label: "Periodo",
      render: (r) =>
        `${formatOperationalDate(r.startDate)} – ${r.endDate ? formatOperationalDate(r.endDate) : "Actual"}`,
    },
  ],
};

export const reportsConfig: ManagementConfig<AttentionReportResponse> = {
  title: "Reportes de atención",
  description: "Consulta los reportes capturados por asignación.",
  singular: "reporte",
  resource: "report",
  queryKey: "attention-reports",
  list: listReports,
  save: saveReport,
  fields: [
    {
      key: "assignmentId",
      label: "Asignación",
      type: "select",
      optionsKey: "activeAssignments",
      required: true,
    },
    { key: "reportDate", label: "Fecha del reporte", type: "date", required: true },
    { key: "notes", label: "Notas", type: "textarea" },
    {
      key: "details",
      label: "Conceptos y cantidades",
      type: "select",
      optionsKey: "activeConcepts",
      required: true,
    },
  ],
  columns: [
    { key: "date", label: "Fecha", render: (r) => formatOperationalDate(r.reportDate) },
    {
      key: "assignment",
      label: "Asignación",
      render: (r, l) => l.assignments.get(r.assignmentId) ?? "No disponible",
    },
    {
      key: "details",
      label: "Conceptos",
      render: (r, l) =>
        r.details
          .map((d) => `${l.concepts.get(d.conceptId) ?? "Concepto"} × ${d.quantity}`)
          .join(", "),
    },
    { key: "notes", label: "Notas", render: (r) => r.notes || "—" },
    { key: "created", label: "Capturado", render: (r) => formatDate(r.createdAt) },
  ],
  extraActions: (item, refresh) => <ReportDeleteAction id={item.id} refresh={refresh} />,
};
