/**
 * Horarios de reserva. Esta misma logica esta copiada en la web (dichoso/src/horarios.ts):
 * si se cambia aqui, hay que cambiarla alli tambien para que web y panel muestren lo mismo.
 */

export type Tramo = { group: string; slots: string[] };

const COMIDA_Y_CENA: Tramo[] = [
  { group: "Mañana", slots: ["12:00", "12:30", "13:00", "13:30", "14:00"] },
  { group: "Noche", slots: ["20:00", "20:30", "21:00", "21:30", "22:00"] },
];

/** Comida normal y cena desde las 20:30 (sin la de las 20:00): lunes 7 y martes 8 de diciembre de 2026. */
const COMIDA_Y_CENA_DESDE_2030: Tramo[] = [
  COMIDA_Y_CENA[0],
  { group: "Noche", slots: ["20:30", "21:00", "21:30", "22:00"] },
];

const MEDIODIA: Tramo[] =[{ group: "Mediodía", slots: ["13:00", "13:30", "14:00", "14:30", "15:00", "15:30"] }];

export type Cambio = {
  /** Tramos de ese dia; null = cerrado. */
  tramos: Tramo[] | null;
  /** Texto para el cliente cuando el dia esta cerrado. */
  aviso?: string;
};

/**
 * Cambios puntuales sobre el horario normal (fecha AAAA-MM-DD).
 * Normal: lunes y martes cerrado; miercoles a sabado comida y cena; domingo solo mediodia.
 * Las fechas pasadas pueden dejarse: no afectan a nada.
 */
export const CAMBIOS_DE_HORARIO: Record<string, Cambio> = {
  // Semana del festivo de la Inmaculada (2026): abierto lunes y martes, cerrado miercoles y jueves.
  "2026-12-07": { tramos: COMIDA_Y_CENA_DESDE_2030 },
  "2026-12-08": { tramos: COMIDA_Y_CENA_DESDE_2030 },
  "2026-12-09": { tramos: null, aviso: "Cerrado por festivo. Volvemos a abrir el viernes 11 de diciembre." },
  "2026-12-10": { tramos: null, aviso: "Cerrado por festivo. Volvemos a abrir el viernes 11 de diciembre." },
};

/** Horas reservables de un dia (lista vacia = cerrado). */
export function horarioDelDia(d: string): Tramo[] {
  if (!d) return [];
  const cambio = CAMBIOS_DE_HORARIO[d];
  if (cambio) return cambio.tramos ?? [];
  const day = new Date(d + "T12:00:00").getDay();
  if (day === 2) return [];
  if (day === 0) return MEDIODIA;
  if (day >= 3 && day <= 6) return COMIDA_Y_CENA;
  return [];
}

/** Aviso largo si el dia esta cerrado por un cambio puntual; null si no. */
export function avisoCierreExcepcional(d: string): string | null {
  const cambio = CAMBIOS_DE_HORARIO[d];
  return cambio && cambio.tramos === null ? cambio.aviso ?? "Cerrado este dia." : null;
}

/** Etiqueta corta para un dia sin horas. */
export function etiquetaCierre(d: string): string {
  if (avisoCierreExcepcional(d)) return "Cerrado por festivo";
  return new Date(d + "T12:00:00").getDay() === 2 ? "Martes cerrado" : "Cerrado — No hay servicio este día";
}
