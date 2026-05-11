import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { heroImage, lifestyle, product } from "./lib/product";

const SplatViewer = lazy(() => import("./components/SplatViewer"));

const SPZ_URL = `${import.meta.env.BASE_URL}Chair.spz`;

function ViewerFallback() {
  return (
    <div className="viewer-placeholder">
      <div className="spinner" aria-hidden />
      <h3>Preparing 3D scene</h3>
      <p>Loading renderer.</p>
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
    <>
      <header className="nav">
        <div className="nav-inner">
          <div className="brand">Atelier</div>
          <nav className="nav-links" aria-label="Primary">
            <a href="#viewer">In 3D</a>
            <a href="#design">Design</a>
            <a href="#buy">Buy</a>
          </nav>
        </div>
      </header>

      <section className="hero">
        <p className="eyebrow">New · Aalto Collection</p>
        <h1 className="display">{product.name}.</h1>
        <h3 className="subtitle">{product.tagline}</h3>
        <div className="ctas">
          <a className="btn btn-primary" href="#buy">
            Buy from ${product.price.toLocaleString()}
          </a>
          <a className="btn btn-link" href="#viewer">
            See it in 3D
          </a>
        </div>
        <div className="hero-image section-wide" style={{ margin: "56px auto 0" }}>
          <img src={heroImage.src} alt={heroImage.alt} loading="eager" />
        </div>
      </section>

      <section className="section viewer-section" id="viewer">
        <div className="section-wide">
          <div className="viewer-header">
            <p className="eyebrow">Inspect</p>
            <h2 className="title">Every grain. Every stitch.</h2>
            <p className="lead">
              Captured with Gaussian Splatting. Drag to orbit, scroll to zoom,
              walk around it with <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd>{" "}
              <kbd>D</kbd>.
            </p>
          </div>

          <div className="viewer-frame" ref={viewerSlotRef}>
            {shouldLoad ? (
              <Suspense fallback={<ViewerFallback />}>
                <SplatViewer url={SPZ_URL} />
              </Suspense>
            ) : (
              <div className="viewer-placeholder">
                <h3>Ready when you are</h3>
                <p>
                  Scroll further to load the 5.3 MB capture, or tap below.
                </p>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => setShouldLoad(true)}
                >
                  Load 3D model
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section" id="design">
        <div className="section-narrow" style={{ textAlign: "center" }}>
          <p className="eyebrow">Design</p>
          <h2 className="title">Built to be kept.</h2>
          <p className="lead">{product.description}</p>
        </div>

        <div className="section-wide" style={{ marginTop: 56 }}>
          <div className="lifestyle">
            {lifestyle.map((img) => (
              <div key={img.src} className="tile">
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="section-narrow" style={{ marginTop: 80 }}>
          <ul className="specs">
            {product.specs.map(([k, v]) => (
              <li key={k}>
                <span className="key">{k}</span>
                <span className="val">{v}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="buy" style={{ paddingTop: 32, textAlign: "center" }}>
        <h2 className="title">${product.price.toLocaleString()}</h2>
        <p className="lead" style={{ marginBottom: 28 }}>
          Free delivery. 100-day returns.
        </p>
        <div className="ctas" style={{ display: "flex", justifyContent: "center", gap: 28 }}>
          <button className="btn btn-primary" type="button">
            Add to bag
          </button>
          <a className="btn btn-link" href="#viewer">
            View in 3D
          </a>
        </div>
      </section>

      <footer>
        <div className="inner">
          <span>© Atelier — sample storefront.</span>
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
        </div>
      </footer>
    </>
  );
}
