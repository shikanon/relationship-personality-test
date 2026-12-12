import React, { useRef, useState } from "react";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { systems } from "./quiz.js";
import { cardArt } from "./cardArt.js";

export function Deck() {
  const [index, setIndex] = useState(() =>
    systems.findIndex((s) => s.key === "guard"),
  );
  const pointer = useRef(null);
  const ignoreClick = useRef(false);
  const count = systems.length;
  const shift = (step) => setIndex((n) => (n + step + count) % count);

  function down(e) {
    if (!e.isPrimary || e.button !== 0) return;
    pointer.current = { x: e.clientX, y: e.clientY };
    ignoreClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function up(e) {
    const start = pointer.current;
    if (!start || !e.isPrimary) return;
    pointer.current = null;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
      ignoreClick.current = true;
      shift(dx > 0 ? -1 : 1);
    }
  }
  function key(e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    shift(e.key === "ArrowRight" ? 1 : -1);
  }
  return (
    <section
      className="preview"
      aria-label="十二系卡牌预览"
      aria-roledescription="轮播"
      onKeyDown={key}
    >
      <div
        className="deck"
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={() => {
          pointer.current = null;
        }}
        onClick={(e) => {
          if (ignoreClick.current) return;
          const box = e.currentTarget.getBoundingClientRect();
          shift(e.clientX < box.left + box.width / 2 ? -1 : 1);
        }}
      >
        {systems.map((s, i) => {
          const offset = ((i - index + count + count / 2) % count) - count / 2;
          if (Math.abs(offset) > 2) return null;
          return (
            <img
              key={s.key}
              className="art-card"
              data-offset={offset}
              alt=""
              draggable={false}
              src={cardArt(s.key)}
            />
          );
        })}
      </div>
      <div className="turner">
        <button aria-label="上一张" onClick={() => shift(-1)}>
          <CaretLeft size={22} weight="regular" />
        </button>
        <span aria-live="polite" aria-atomic="true">
          {String(index + 1).padStart(2, "0")} / {count}
          <span className="reader-only">
            {systems[index].name}，{systems[index].tag}
          </span>
        </span>
        <button aria-label="下一张" onClick={() => shift(1)}>
          <CaretRight size={22} weight="regular" />
        </button>
      </div>
    </section>
  );
}
