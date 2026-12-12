import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { score, systems, systemByKey } from "./quiz.js";
import { drawRadar, drawSpectrum } from "./charts.js";
import { cardArt } from "./cardArt.js";
import { Brand } from "./Brand.jsx";
import { ResultActions } from "./ResultActions.jsx";

function Chart({ ranked, spectrum = false }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!spectrum) {
      drawRadar(canvas, ranked);
      return;
    }
    const paint = () => drawSpectrum(canvas, ranked);
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(canvas.parentElement);
    return () => observer.disconnect();
  }, [ranked, spectrum]);
  return (
    <canvas
      ref={ref}
      className={spectrum ? "spectrum" : "radar"}
      role="img"
      aria-label={
        spectrum
          ? "十二系浓淡谱，详细数据见各系浓度"
          : "十二系雷达图，详细数据见各系浓度"
      }
    />
  );
}

function Counter({ target }) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 1100));
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [target]);
  return (
    <div className="result-pct">
      {value}
      <span>%</span>
    </div>
  );
}

function Hero({ ranked, onDetail }) {
  const [main, second, third] = ranked;
  const low = ranked.at(-1);
  const heading = useRef(null);
  useEffect(() => {
    heading.current.focus({ preventScroll: true });
  }, []);
  return (
    <header className="result-hero">
      <div className="hero-bg" aria-hidden="true">
        {[main, second, third, low].map(({ key, color }, i) => (
          <div
            key={key}
            className="blob"
            style={{
              background: color,
              width: 240 + i * 18,
              height: 240 + i * 18,
              left: 10 + i * 24 + "%",
              top: 8 + (i % 2) * 38 + "%",
              animationDelay: i * 1.4 + "s",
              animationDuration: 12 + i * 2 + "s",
            }}
          />
        ))}
      </div>
      <div className="hero-inner">
        <Brand />
        <p className="result-label">你 的 结 果</p>
        <img className="result-art" src={cardArt(main.key)} alt="" />
        <h1
          className="result-main"
          ref={heading}
          tabIndex={-1}
          style={{ color: main.color }}
        >
          {main.name}
        </h1>
        <p className="result-tag">{main.tag}</p>
        <p className="result-tie">
          {main.pct - second.pct < 2 &&
            `「${main.name}」与「${second.name}」几乎并列，主系按差值取了前者`}
        </p>
        <div className="hero-spectrum-wrap">
          <Chart ranked={ranked} spectrum />
          <p className="spectrum-caption">
            十二系浓淡谱 · 最高「{main.name}」{main.pct}%，最低「{low.name}」
            {low.pct}%
          </p>
        </div>
        <Counter target={main.pct} />
        <div className="pct-caption">该 系 浓 度</div>
        <button className="scroll-hint" onClick={onDetail}>
          下滑看完整解读 ↓
        </button>
      </div>
    </header>
  );
}

function Section({ name, children }) {
  return (
    <section className="section">
      <h2 className="sec-title">{name}</h2>
      {children}
    </section>
  );
}

function Analysis({ row, role }) {
  return (
    <article className="ana-block" style={{ "--c": row.color }}>
      <div className="ana-head">
        <span className="ana-dot" />
        <h3 className="ana-name">{row.name}</h3>
        <span className="ana-badge">浓度 {row.pct}%</span>
        {role && <span className="ana-role">{role}</span>}
      </div>
      <p className="ana-text">{row.analysis}</p>
    </article>
  );
}

function Pair({ match, best }) {
  const partner = systemByKey[match.key];
  return (
    <article className={best ? "pair-card best" : "pair-card worst"}>
      <span className="pair-badge">{best ? "最 省 力" : "最 费 劲"}</span>
      <h3 className="pair-name" style={{ color: partner.color }}>
        {partner.name}
      </h3>
      <p className="pair-pct">{best ? "相处时内耗最少" : "相处时最容易内耗"}</p>
      <p className="pair-slogan">{match.note}</p>
    </article>
  );
}

function ReportText({ ranked }) {
  const [main] = ranked;
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <Section name="人 格 解 析">
        {ranked.slice(0, 3).map((row, i) => (
          <Analysis
            row={row}
            key={row.key}
            role={["主 导", "次 高", "第 三"][i]}
          />
        ))}
        <details
          className="ana-fold"
          onToggle={(e) => setExpanded(e.currentTarget.open)}
        >
          <summary>{expanded ? "收起" : "展开"}其余 9 系的解析</summary>
          {ranked.slice(3).map((row) => (
            <Analysis row={row} key={row.key} />
          ))}
        </details>
      </Section>
      <section className="section">
        <details className="gloss-fold">
          <summary>十 二 系 名 词 解 释</summary>
          {systems.map((s) => (
            <article key={s.key} className="gloss" style={{ "--c": s.color }}>
              <h4>{s.name}</h4>
              <p>{s.definition}</p>
            </article>
          ))}
        </details>
      </section>
      <Section name="配 对 参 考">
        <div className="pair-grid">
          <Pair match={main.best} best />
          <Pair match={main.worst} />
        </div>
        <p className="pair-note">
          配对只描述相处时「省力还是费劲」的倾向，没有数值依据，也不代表谁好谁坏。
        </p>
      </Section>
      <Section name="你 的 优 势 与 盲 点">
        <div className="sw-grid">
          <article className="sw-card strong">
            <h4>优 势</h4>
            <ul>
              {main.strengths.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </article>
          <article className="sw-card blind">
            <h4>盲 点</h4>
            <ul>
              {main.blindSpots.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </article>
        </div>
      </Section>
      <Section name="综 合 解 析">
        <p className="overall-text">{main.summary}</p>
      </Section>
    </>
  );
}

export function Report({ answers, onRestart, saved }) {
  const ranked = useMemo(() => score(answers), [answers]);
  const detail = useRef(null);
  function showDetail() {
    detail.current.focus({ preventScroll: true });
    detail.current.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <main className="page" id="page-result">
      <Hero ranked={ranked} onDetail={showDetail} />
      <div ref={detail} tabIndex={-1} className="detail">
        <Section name="十 二 系 分 布">
          <div className="radar-wrap">
            <Chart ranked={ranked} />
          </div>
          <div className="sub-grid">
            {ranked.slice(1, 3).map((row, i) => (
              <article
                key={row.key}
                className="sub-card"
                style={{ "--c": row.color }}
              >
                <p className="sub-label">辅 人 格 {i === 0 ? "一" : "二"}</p>
                <h3 className="sub-name">{row.name}</h3>
                <p className="sub-pct">浓度 {row.pct}%</p>
              </article>
            ))}
          </div>
        </Section>
        <Section name="各 系 浓 度">
          {ranked.map((row, i) => (
            <div key={row.key} className="score-row">
              <div className="score-top">
                <span className="n">
                  {i === 0 ? "● " : ""}
                  {row.name}
                </span>
                <span className="v">{row.pct}%</span>
              </div>
              <div className="score-track">
                <div
                  className="score-fill"
                  style={{
                    background: row.color,
                    width: row.pct + "%",
                    animationDelay: 80 + 55 * i + "ms",
                  }}
                />
              </div>
            </div>
          ))}
        </Section>
        <ReportText ranked={ranked} />
        <ResultActions ranked={ranked} onRestart={onRestart} saved={saved} />
      </div>
    </main>
  );
}
