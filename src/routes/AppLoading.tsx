/**
 * Shown while route loaders run on the very first page load (React Router's
 * HydrateFallback). The bundled catalogue resolves almost instantly, so this is
 * rarely visible; it avoids a blank screen and the router's console warning.
 */
export default function AppLoading() {
  return (
    <div role="status" className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
      Loading Brew &amp; Leaf…
    </div>
  )
}
