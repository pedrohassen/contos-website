// Sem segredo configurado, ninguém passa.
export const isCron = (headers: Headers, secret: string | undefined) =>
  Boolean(secret) && headers.get('Authorization') === `Bearer ${secret}`
