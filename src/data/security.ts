const ATTEMPT_WINDOW_MINUTES = 15;

export const attemptLimits = {
  loginByIp: { max: 30, windowMinutes: ATTEMPT_WINDOW_MINUTES },
  loginByUser: { max: 20, windowMinutes: ATTEMPT_WINDOW_MINUTES },
  // Holgado: varios clientes pueden compartir la IP del wifi del local o de su operador.
  cardByIp: { max: 40, windowMinutes: ATTEMPT_WINDOW_MINUTES },
  cardByPhone: { max: 10, windowMinutes: ATTEMPT_WINDOW_MINUTES },
} as const;

export type AttemptScope = keyof typeof attemptLimits;

export const TOO_MANY_ATTEMPTS_MESSAGE = `Demasiados intentos. Espera ${ATTEMPT_WINDOW_MINUTES} minutos y prueba de nuevo.`;

export const USERNAME_MAX_LENGTH = 50;
export const PASSWORD_MAX_LENGTH = 200;
