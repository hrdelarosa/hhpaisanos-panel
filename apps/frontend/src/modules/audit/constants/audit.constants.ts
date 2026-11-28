import { AUDIT_ACTIONS, AUDIT_ENTITY_TYPES } from "@hhpaisanos/shared";

export const auditActionLabels: Record<string, string> = {
  LOGIN: "Inicio de sesión correcto",
  LOGIN_FAILED: "Inicio de sesión fallido",
  LOGOUT: "Cierre de sesión",
  LOGOUT_ALL: "Cierre de todas las sesiones",
  SESSION_REVOKED: "Sesión revocada",
  PASSWORD_CHANGED: "Cambio de contraseña",
  USER_CREATED: "Usuario creado",
  USER_UPDATED: "Usuario actualizado",
  USER_ACTIVATED: "Usuario activado",
  USER_DEACTIVATED: "Usuario desactivado",
  OPERATION_CREATED: "Operativo creado",
  OPERATION_UPDATED: "Operativo actualizado",
  OPERATION_OPENED: "Operativo abierto",
  OPERATION_CLOSED: "Operativo cerrado",
  MODULE_CREATED: "Módulo creado",
  MODULE_UPDATED: "Módulo actualizado",
  OBSERVER_CREATED: "Observador creado",
  OBSERVER_UPDATED: "Observador actualizado",
  ASSIGNMENT_CREATED: "Asignación creada",
  ASSIGNMENT_UPDATED: "Asignación actualizada",
  CONCEPT_CREATED: "Concepto creado",
  CONCEPT_UPDATED: "Concepto actualizado",
  REPORT_CREATED: "Reporte creado",
  REPORT_UPDATED: "Reporte actualizado",
  REPORT_DELETED: "Reporte eliminado",
};

export const auditEntityLabels: Record<string, string> = {
  AUTH: "Autenticación",
  SESSION: "Sesión",
  USER: "Usuario",
  OPERATION: "Operativo",
  ATTENTION_MODULE: "Módulo de atención",
  OBSERVER: "Observador",
  OBSERVER_ASSIGNMENT: "Asignación de observador",
  ATTENTION_CONCEPT: "Concepto de atención",
  ATTENTION_REPORT: "Reporte de atención",
};

export const auditActionItems = [
  { value: "", label: "Todas las acciones" },
  ...AUDIT_ACTIONS.map((value) => ({
    value,
    label: auditActionLabels[value] ?? value,
  })),
];

export const auditEntityItems = [
  { value: "", label: "Todas las entidades" },
  ...AUDIT_ENTITY_TYPES.map((value) => ({
    value,
    label: auditEntityLabels[value] ?? value,
  })),
];

export const auditPageSizes = [10, 20, 25, 30] as const;
