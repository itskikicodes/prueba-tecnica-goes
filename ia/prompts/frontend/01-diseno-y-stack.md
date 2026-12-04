# Orquestación · Diseño y stack del Front

## Prompt

> Para el front ya tengo el diseño en un artifact; si le hace falta algún módulo, me dices y se lo agregamos manteniendo el estilo. Mis requerimientos: shadcn como librería de diseño, zod para la validación de tipos con TypeScript, react-hook-form para los formularios, nuqs para el estado en la URL de los filtros, zustand para el estado global. Para el inicio de sesión, Next suele usar librerías; discrimina cuál sea mejor.
>
> Para la arquitectura: me gusta mantener mis services de consumo de endpoints por entidad. ¿Interfaces? Tengo duda, ya que vamos a usar zod. Me gusta que mis proyectos estén muy bien componetizados: si vamos a tener algo como un modal o un botón con estilos específicos, quiero que lo componeticemos.

*(Resumido del mensaje original, que traía los requerimientos en una lista.)*

## Qué propuso la IA

- Revisó el diseño contra las historias: cubría todas las pantallas, pero tenía una pantalla de "Carga inicial" con un botón para ejecutarla.
- Sin librería de autenticación: la API ya autentica y emite el token, y Auth.js agregaría una segunda sesión en cookies (el enunciado pide `localStorage`).
- Schemas de zod como única fuente de tipos (`z.infer`), sin interfaces aparte.
- `components/` para lo reutilizable y `features/` por entidad, más TanStack Query.

## Qué decidí

- **Quité la pantalla de carga inicial** de mi diseño: la carga es un comando, y un botón necesitaría un endpoint público que reescribe la base.
- Acepté sin librería de login, zod sin interfaces, la arquitectura y TanStack Query.
- Agregué búsqueda por nombre, filtros por categoría y subcategoría, y paginación.
- **Rechacé un login simulado** que la sesión de frontend propuso para la fase de diseño (comparaba las credenciales en el código del Front): pedí el login real desde el inicio.
