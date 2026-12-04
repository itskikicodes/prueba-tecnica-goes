import {
  accessTokenSchema,
  type AccessToken,
  type LoginInput,
} from "@/schemas/auth.schema";
import { apiRequest } from "@/services/api-client";

export const authService = {
  /** `POST /auth/login`. 401 si el usuario o la contraseña no coinciden. */
  login(input: LoginInput): Promise<AccessToken> {
    return apiRequest("/auth/login", {
      method: "POST",
      body: input,
      schema: accessTokenSchema,
      auth: false,
    });
  },
};
