# Orquestación · Requisitos de seguridad del enunciado

## Prompts

> Es momento de tomar consideraciones, porque hay varias cosas de las que me he dado cuenta que no me suenan, como métodos GET para endpoints que no deberían, así que vamos a ir haciendo esa depuración.
>
> El usuario y la contraseña definitivamente no pueden ir en la URL: ese fue uno de los principios que me enseñaron en ciberseguridad. El login no va a decir eso; la mejor práctica creo que es colocar "credenciales incorrectas". Y los CORS no pueden ir a cualquier origen. Estos sí me parece que son datos que no se deben omitir, porque desafían los principios de un programador.

> Lo del login, nunca lo he hecho así, quisiera que me guíes y me expliques cómo se hace, porque en el trabajo lo hago con Keycloak, y quiero saber explícitamente qué se va haciendo porque luego en la prueba técnica puede que me pidan modificar cosas.

*(Fragmentos del texto original, con la ortografía corregida.)*

## Qué propuso la IA

Explicó el flujo de un login con JWT (firma con un secreto, guard de token, guard de roles) comparándolo con Keycloak, y planteó cada requisito riesgoso del enunciado con sus opciones.

## Qué decidí

| El enunciado pide | Decidí |
|---|---|
| Credenciales en la URL (`GET /auth/login?...`) | `POST` con las credenciales en el body |
| Decir si el usuario no existe o la contraseña está mal | "Credenciales incorrectas" en ambos casos |
| CORS abierto | Solo el origen del Front |
| El Front envía el secreto del JWT | El secreto vive solo en la API |
| Token sin expiración | Expira en 1 hora |
| Token en el body al crear, editar y eliminar | Siempre en el header `Authorization` |
| Eliminar con `GET /products/:id/delete` | `DELETE /products/:id` |
| Permisos por método HTTP | Permisos por ruta con `@Roles()` |
