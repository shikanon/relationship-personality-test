import React from "react";
import { title } from "./quiz.js";

export function Brand() {
  return (
    <>
      <div className="brand">
        <span className="brand-text">{title}</span>
      </div>
      <div className="brand-line" />
    </>
  );
}
