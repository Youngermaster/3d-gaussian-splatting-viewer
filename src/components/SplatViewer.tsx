import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SparkRenderer, SplatMesh } from "@sparkjsdev/spark";

type Props = {
  url: string;
  onProgress?: (value: number | null) => void;
};

async function fetchWithProgress(
  url: string,
  signal: AbortSignal,
  onProgress: (loaded: number, total: number | null) => void,
): Promise<Uint8Array> {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) {
    throw new Error(`Failed to load splat: ${response.status}`);
  }

  const totalHeader = response.headers.get("Content-Length");
  const total = totalHeader ? Number(totalHeader) : null;

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.byteLength;
      onProgress(received, total);
    }
  }

  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export default function SplatViewer({ url, onProgress }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const abort = new AbortController();
    let disposed = false;

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance",
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      1,
      0.01,
      500,
    );
    camera.position.set(0, 0, 3);

    const spark = new SparkRenderer({ renderer });
    scene.add(spark);

    const resize = () => {
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    };

    resize();
    container.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.tabIndex = 0;

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 0.9;
    controls.panSpeed = 0.8;
    controls.minDistance = 0.4;
    controls.maxDistance = 20;
    controls.target.set(0, 0, 0);

    const keys = new Set<string>();
    const onKey = (down: boolean) => (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = event.key.toLowerCase();
      if (["w", "a", "s", "d", "q", "e", "shift"].includes(k)) {
        if (down) keys.add(k);
        else keys.delete(k);
        if (down) event.preventDefault();
      }
    };
    const onDown = onKey(true);
    const onUp = onKey(false);
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);

    const tmpForward = new THREE.Vector3();
    const tmpRight = new THREE.Vector3();
    const tmpUp = new THREE.Vector3(0, 1, 0);
    const tmpMove = new THREE.Vector3();
    const clock = new THREE.Clock();

    const applyWasd = (dt: number) => {
      if (!keys.size) return;
      const speed = (keys.has("shift") ? 4.5 : 1.6) * dt;
      tmpForward
        .subVectors(controls.target, camera.position)
        .setY(0)
        .normalize();
      tmpRight.crossVectors(tmpForward, tmpUp).normalize();
      tmpMove.set(0, 0, 0);
      if (keys.has("w")) tmpMove.add(tmpForward);
      if (keys.has("s")) tmpMove.sub(tmpForward);
      if (keys.has("d")) tmpMove.add(tmpRight);
      if (keys.has("a")) tmpMove.sub(tmpRight);
      if (keys.has("e")) tmpMove.add(tmpUp);
      if (keys.has("q")) tmpMove.sub(tmpUp);
      if (tmpMove.lengthSq() === 0) return;
      tmpMove.normalize().multiplyScalar(speed);
      camera.position.add(tmpMove);
      controls.target.add(tmpMove);
    };

    let mesh: SplatMesh | null = null;
    let rafId = 0;

    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.1);
      applyWasd(dt);
      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const frameCameraToMesh = (m: SplatMesh) => {
      const box = m.getBoundingBox(true);
      if (!box.isEmpty()) {
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const radius = Math.max(size.x, size.y, size.z) * 0.5 || 1;
        const fov = THREE.MathUtils.degToRad(camera.fov);
        const distance = (radius / Math.sin(fov / 2)) * 1.4;
        m.position.sub(center);
        controls.target.set(0, 0, 0);
        camera.position.set(0, radius * 0.4, distance);
        controls.update();
      }
    };

    (async () => {
      try {
        const bytes = await fetchWithProgress(url, abort.signal, (loaded, total) => {
          if (disposed) return;
          const ratio = total ? loaded / total : null;
          setProgress(ratio);
          onProgress?.(ratio);
        });
        if (disposed) return;

        mesh = new SplatMesh({ fileBytes: bytes, fileName: "Chair.spz" });
        await mesh.initialized;
        if (disposed) {
          mesh.dispose();
          mesh = null;
          return;
        }

        scene.add(mesh);
        frameCameraToMesh(mesh);
        setReady(true);
        onProgress?.(1);
        clock.start();
        animate();
      } catch (err) {
        if (disposed || (err instanceof DOMException && err.name === "AbortError")) return;
        console.error(err);
        setError(err instanceof Error ? err.message : "Failed to load splat");
      }
    })();

    return () => {
      disposed = true;
      abort.abort();
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      resizeObserver.disconnect();
      controls.dispose();
      if (mesh) {
        scene.remove(mesh);
        mesh.dispose();
      }
      scene.remove(spark);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [url, onProgress]);

  return (
    <>
      <div
        ref={containerRef}
        style={{ position: "absolute", inset: 0 }}
        aria-label="3D model viewer"
      />
      <div className="hud">
        <span className="chip">
          <kbd>drag</kbd> orbit
        </span>
        <span className="chip">
          <kbd>scroll</kbd> zoom
        </span>
        <span className="chip">
          <kbd>W</kbd>
          <kbd>A</kbd>
          <kbd>S</kbd>
          <kbd>D</kbd> move
        </span>
        <span className="chip">
          <kbd>Q</kbd>
          <kbd>E</kbd> down/up
        </span>
        <span className="chip">
          <kbd>shift</kbd> sprint
        </span>
      </div>
      {!ready && !error && (
        <div className="viewer-placeholder">
          <div className="spinner" aria-hidden />
          <h3>Loading capture</h3>
          <p>
            {progress !== null && progress < 1
              ? "Streaming the Gaussian splats…"
              : "Decoding splats — first render in a moment."}
          </p>
          {progress !== null && (
            <div
              className="progress"
              role="progressbar"
              aria-valuenow={Math.round(progress * 100)}
            >
              <div style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
          )}
        </div>
      )}
      {error && (
        <div className="viewer-placeholder">
          <h3>Could not load the model</h3>
          <p>{error}</p>
        </div>
      )}
    </>
  );
}
