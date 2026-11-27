import type { NewAttentionConceptRow } from '../../schema';

type AttentionConceptSeed = Pick<
  NewAttentionConceptRow,
  'code' | 'name' | 'displayOrder' | 'requiresDescription'
>;

export const attentionConceptsData = [
  {
    code: 'VEHICLE_PROCEDURES',
    name: 'Trámites vehiculares',
    displayOrder: 1,
    requiresDescription: false,
  },
  {
    code: 'CUSTOMS_AND_TAX_ALLOWANCE',
    name: 'Aduanas y franquicia fiscal',
    displayOrder: 2,
    requiresDescription: false,
  },
  {
    code: 'ENTRY_REQUIREMENTS',
    name: 'Documentación y requisitos de ingreso',
    displayOrder: 3,
    requiresDescription: false,
  },
  {
    code: 'SECURITY_AND_COMPLAINTS',
    name: 'Seguridad, quejas y denuncias',
    displayOrder: 4,
    requiresDescription: false,
  },
  {
    code: 'ROUTE_ASSISTANCE',
    name: 'Asistencia y apoyo en ruta',
    displayOrder: 5,
    requiresDescription: false,
  },
  {
    code: 'GENERAL_INFORMATION',
    name: 'Orientación e información institucional general',
    displayOrder: 6,
    requiresDescription: false,
  },
  {
    code: 'SOCIAL_PROGRAMS',
    name: 'Programas sociales',
    displayOrder: 7,
    requiresDescription: false,
  },
  {
    code: 'TOURISM',
    name: 'Turismo',
    displayOrder: 8,
    requiresDescription: false,
  },
  {
    code: 'OTHER',
    name: 'Otro',
    displayOrder: 9,
    requiresDescription: true,
  },
] satisfies AttentionConceptSeed[];
