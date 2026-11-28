export const routes = {
  home: "/",
  dashboard: "/dashboard",
  account: "/account",
  users: {
    root: "/users",
  },
  operations: '/operations',
  attentionModules: '/attention-modules',
  attentionConcepts: '/attention-concepts',
  observers: '/observers',
  observerAssignments: '/observer-assignments',
  attentionReports: '/attention-reports',
  reports: "/reports",
  administration: {
    root: "/administration",
    users: "/administration/users",
  },
  audit: "/audit",
  auditDetailPattern: "/audit/:id",
  auth: {
    login: "/login",
  },
  notFound: "/404",
} as const;
