/** Panel decorativo del login; se oculta en pantallas angostas. */
export function LoginCover() {
  return (
    <div className="relative hidden flex-1 basis-1/2 flex-col justify-end gap-4 overflow-hidden bg-primary p-12 text-white min-[900px]:flex">
      <div
        aria-hidden="true"
        className="absolute top-16 right-16 flex h-56 gap-2.5 opacity-20"
      >
        {[6, 14, 4, 10, 4, 18, 6, 4, 12].map((width, i) => (
          <span key={i} className="bg-white" style={{ width }} />
        ))}
      </div>
      <span className="h-1 w-12 rounded-sm bg-sidebar-primary" />
      <h2 className="max-w-[480px] text-[32px] leading-tight font-semibold tracking-tight">
        Productos ordenados por categoría, subcategoría y código UPC.
      </h2>
      <p className="max-w-[460px] text-[15px] leading-relaxed text-white/80">
        Consulta el catálogo y, si tu rol lo permite, registra y actualiza
        productos.
      </p>
    </div>
  );
}
