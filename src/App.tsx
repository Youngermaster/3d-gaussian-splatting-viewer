import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { gallery, product } from "./lib/product";

const SplatViewer = lazy(() => import("./components/SplatViewer"));

const SPZ_URL = `${import.meta.env.BASE_URL}Chair.spz`;

function ViewerFallback() {
  return (
    <div className="viewer-placeholder">
      <div className="spinner" aria-hidden />
      <h3>Preparing 3D scene</h3>
      <p>Loading renderer — this happens once per visit.</p>
    </div>
  );
}

export default function App() {
  const viewerSlotRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;
    const target = viewerSlotRef.current;
    if (!target) return;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div className="app">
      <header className="nav">
        <div className="brand">
          <div className="brand-mark" aria-hidden />
          <span>Atelier&nbsp;3D</span>
        </div>
        <nav className="nav-links" aria-label="Primary">
          <a href="#shop">Shop</a>
          <a href="#story">Story</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <section className="product">
        <div className="gallery" aria-label="Product photography">
          {gallery.map((img) => (
            <div
              key={img.src}
              className={`tile${img.feature ? " feature" : ""}`}
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>

        <div className="details">
          <div className="eyebrow">{product.eyebrow}</div>
          <h1>{product.name}</h1>
          <div className="tagline">{product.tagline}</div>
          <div className="price">
            <strong>${product.price.toLocaleString()}</strong>
            <s>${product.compareAt.toLocaleString()}</s>
          </div>
          <p>{product.description}</p>
          <ul className="specs">
            {product.specs.map(([k, v]) => (
              <li key={k}>
                <span>{k}</span>
                <span>{v}</span>
              </li>
            ))}
          </ul>
          <div className="cta">
            <button className="btn btn-primary" type="button">
              Add to bag
            </button>
            <button className="btn btn-ghost" type="button">
              Save for later
            </button>
          </div>
        </div>
      </section>

      <section className="viewer-section" id="viewer">
        <div className="viewer-header">
          <div>
            <h2>Inspect in 3D</h2>
            <p>
              Real geometry, captured with Gaussian Splatting (SPZ). Drag to
              orbit, scroll to zoom, and use <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd> to walk around the piece.
            </p>
          </div>
        </div>

        <div className="viewer-frame" ref={viewerSlotRef}>
          {shouldLoad ? (
            <Suspense fallback={<ViewerFallback />}>
              <SplatViewer url={SPZ_URL} />
            </Suspense>
          ) : (
            <div className="viewer-placeholder">
              <h3>3D viewer ready</h3>
              <p>
                Scroll a little further and the 5.3 MB capture starts loading
                automatically.
              </p>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => setShouldLoad(true)}
              >
                Load now
              </button>
            </div>
          )}
        </div>
      </section>

      <footer>
        <span>© Atelier 3D — sample storefront</span>
        <span>
          Rendered with{" "}
          <a
            href="https://sparkjs.dev/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Spark
          </a>{" "}
          · Three.js
        </span>
      </footer>
    </div>
  );
}
