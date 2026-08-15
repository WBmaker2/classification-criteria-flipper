import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ClassificationApp } from "../app/components/ClassificationApp";
import "../app/styles/tokens.css";
import "../app/styles/base.css";
import "../app/styles/learning.css";
import "../app/styles/responsive.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Pages root element is missing");
}

createRoot(root).render(
  <StrictMode>
    <ClassificationApp />
  </StrictMode>,
);
