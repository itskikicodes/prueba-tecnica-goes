export class AccessTokenDto {
  /**
   * JWT HS256 con `sub` (id), `username` y `role`; vence en 1 hora. Se envía en `Authorization: Bearer <token>`.
   * @example "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   */
  accessToken: string;
}
