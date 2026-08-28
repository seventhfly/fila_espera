export interface Professional {
  id: string;
  nombre: string;
  rol: string;
  short: string;
  funcion: string;
  icon: string;
  office: string;
}

export const ICON_CHOICES = [
  "hands",
  "registry",
  "mind",
  "scale",
  "home",
  "elder",
  "access",
  "coins",
  "woman",
  "spark",
] as const;

export const DEFAULT_PROFESSIONALS: Professional[] = [
  {
    id: "asistente-social",
    nombre: "Carolina Rojas Miranda",
    rol: "Trabajadora Social",
    short: "Social",
    funcion: "Evaluación socioeconómica, visitas domiciliarias y ayudas sociales",
    icon: "hands",
    office: "Oficina 1",
  },
  {
    id: "rsh",
    nombre: "Pedro Álvarez Cortés",
    rol: "Registro Social de Hogares",
    short: "RSH",
    funcion: "Inscripción, actualización de datos y certificados del RSH",
    icon: "registry",
    office: "Oficina 2",
  },
  {
    id: "psicologa",
    nombre: "Daniela Fuentes Peralta",
    rol: "Psicóloga",
    short: "Psicología",
    funcion: "Apoyo emocional, contención y derivación a salud mental",
    icon: "mind",
    office: "Oficina 3",
  },
  {
    id: "juridico",
    nombre: "Rodrigo Salinas Vega",
    rol: "Asesor Jurídico",
    short: "Jurídico",
    funcion: "Orientación legal en familia, arriendos, pensiones y herencias",
    icon: "scale",
    office: "Oficina 4",
  },
  {
    id: "vivienda",
    nombre: "Marta Godoy Ledesma",
    rol: "Encargada de Vivienda",
    short: "Vivienda",
    funcion: "Subsidios habitacionales, comités y regularización de terrenos",
    icon: "home",
    office: "Oficina 5",
  },
  {
    id: "adulto-mayor",
    nombre: "Teresa Aguirre Soto",
    rol: "Enc. Adulto Mayor",
    short: "Adulto Mayor",
    funcion: "Programas SENAMA, pensiones, cuidados y clubes de encuentro",
    icon: "elder",
    office: "Oficina 6",
  },
  {
    id: "discapacidad",
    nombre: "Jorge Pizarro Huerta",
    rol: "Enc. de Discapacidad",
    short: "Discapacidad",
    funcion: "Registro nacional, credencial y postulación a ayudas técnicas",
    icon: "access",
    office: "Oficina 7",
  },
  {
    id: "subsidios",
    nombre: "Camila Órdenes Riquelme",
    rol: "Subsidios y Bonos",
    short: "Subsidios",
    funcion: "Subsidio familiar, descuento de agua y luz, bonos del Estado",
    icon: "coins",
    office: "Oficina 8",
  },
  {
    id: "mujer",
    nombre: "Valeria Campusano Tapia",
    rol: "Oficina de la Mujer",
    short: "Mujer",
    funcion: "Prevención y orientación ante violencia de género, red de apoyo",
    icon: "woman",
    office: "Oficina 9",
  },
  {
    id: "juventud",
    nombre: "Diego Cortés Narváez",
    rol: "Enc. de Juventud",
    short: "Juventud",
    funcion: "Becas, talleres, voluntariado y participación juvenil",
    icon: "spark",
    office: "Oficina 10",
  },
];

export const DELETED_PRO: Professional = {
  id: "eliminado",
  nombre: "—",
  rol: "Puesto no disponible",
  short: "—",
  funcion: "Este puesto fue eliminado del sistema",
  icon: "spark",
  office: "—",
};

export const proFrom = (list: Professional[], id: string): Professional =>
  list.find((p) => p.id === id) ?? DELETED_PRO;

export const pad3 = (n: number): string => String(n).padStart(3, "0");
