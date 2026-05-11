# SPZ Viewer — Gaussian Splatting Product Page

A small Vite + React + TypeScript storefront that demonstrates an interactive 3D
Gaussian Splatting viewer for Niantic's SPZ format. The page renders product
photography immediately and **lazy-loads** the 5.3 MB `Chair.spz` only when the
viewer scrolls into view (or the user clicks "Load now").

## Stack

- **Vite + React 19 + TypeScript** — minimal SPA shell.
- **[Spark](https://sparkjs.dev/)** (`@sparkjsdev/spark`) — Niantic's official
  THREE.js renderer for Gaussian splats. Native SPZ support.
- **three.js OrbitControls** — drag-to-orbit / scroll-to-zoom.
- Manual **WASD / QE** key handling layered on top so the camera can walk
  around the piece.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run preview
```

## Architecture notes

### Lazy loading, three layers

1. **Code-split the viewer** — `App.tsx` imports `SplatViewer` via
   `React.lazy`. The `three` and `@sparkjsdev/spark` chunks are declared in
   `vite.config.ts` `manualChunks`, so they only ship to the client when the
   viewer mounts. (Check `npm run build` output — `three-*.js` and
   `spark-*.js` are separate files.)
2. **Defer mount until visible** — an `IntersectionObserver` watches the
   viewer slot with a 200 px root margin. The expensive SPZ asset only starts
   downloading when the user is about to see it. There is also an explicit
   "Load now" button.
3. **Stream the asset with progress** — `fetchWithProgress` in
   `src/components/SplatViewer.tsx` reads the response body via
   `ReadableStream`, accumulates a `Uint8Array`, and reports a 0..1 progress
   ratio while bytes arrive. Once complete, the bytes are handed to
   `SplatMesh({ fileBytes, fileName: "Chair.spz" })` — no second download.

### Interaction

- Mouse / trackpad: drag = orbit, scroll = zoom, right-drag = pan (OrbitControls).
- Keyboard:
  - `W` `A` `S` `D` — move forward / left / back / right relative to the
    current view direction. Both `camera.position` and `controls.target`
    translate together so OrbitControls keeps orbiting around what's in front
    of you.
  - `Q` / `E` — descend / ascend.
  - `Shift` — sprint (≈3× speed).

### Camera framing

After the splat mesh finishes decoding, `frameCameraToMesh` calls
`mesh.getBoundingBox(true)`, recenters the mesh at the origin, and places the
camera at a distance derived from `radius / sin(fov / 2)`. Drop in any SPZ —
chair, car, room — and the framing adapts.

### Cleanup

The viewer's `useEffect` returns a cleanup that aborts the in-flight `fetch`,
cancels the `requestAnimationFrame` loop, detaches keyboard / resize
listeners, disposes the `SplatMesh`, `OrbitControls`, and `WebGLRenderer`, and
detaches the canvas from the DOM. This matters under React StrictMode (which
double-mounts in development) and when navigating away from the viewer.

## Swapping the model

Drop your own SPZ into `public/` and change `SPZ_URL` in `src/App.tsx`. Spark
also accepts `.ply`, `.splat`, `.ksplat`, and `.sog` — just update `fileName`
so Spark picks the right decoder.

## File layout

```
public/
  Chair.spz              # source asset, served verbatim
src/
  App.tsx                # product page shell + lazy viewer mount
  components/
    SplatViewer.tsx      # three.js scene, Spark, OrbitControls, WASD
  lib/
    product.ts           # product copy + Unsplash gallery URLs
  styles.css
  main.tsx
  vite-env.d.ts
vite.config.ts           # manualChunks for three + spark
```

## Credits

- Renderer: [Spark](https://sparkjs.dev/) by Niantic Labs (the team behind the
  SPZ format).
- Gallery photography: [Unsplash](https://unsplash.com/).
