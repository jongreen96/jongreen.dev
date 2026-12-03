import { lazy, StrictMode, Suspense, useEffect } from "react";
import { preload } from "react-dom";
import { createRoot } from "react-dom/client";
import { previewImage, samples } from "./samples/catalogue";
import "./index.css";

const pages = {
  "gate-end": lazy(() => import("./samples/garage")),
  "half-eight": lazy(() => import("./samples/cafe")),
  "fallow-form": lazy(() => import("./samples/shop")),
  "folio-supply": lazy(() => import("./samples/stockroom")),
};
const [, section, slug] = window.location.pathname.split("/");
const sample = section === "samples" && samples.find((item) => item.id === slug);
const Page = sample ? pages[sample.id] : lazy(() => import("./App"));

if (sample) {
  document.body.classList.add("sample-site", sample.id);
  document.title = sample.name + " | Design sample by Jon Green";
} else {
  for (const item of samples) preload(previewImage(item), { as: "image" });
}

function SitePage() {
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView();
  }, []);

  return <Page />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={null}><SitePage /></Suspense>
  </StrictMode>,
);
