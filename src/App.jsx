import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { newSession, questions, systems, title } from "./quiz.js";
import { loadSession, saveSession } from "./session.js";
import { Brand } from "./Brand.jsx";
import { Report } from "./Report.jsx";

const total = questions.length;

function Home({ done, start, resume, reset }) {
  return (
    <main className="page" id="page-home">
      <div className="wrap">
        <Brand />
        <h1 className="home-title">你属于哪一系的情感人设？</h1>
        <p className="home-sub">
          {total} 道题 · 约 5 分钟 · {systems.length} 系人格坐标
        </p>
        <div className="systems-grid">
          {systems.map(({ key, color, name }) => (
            <div
              key={key}
              className="sys-card"
              style={{
                "--c": color,
                "--cbg": color + "1c",
                "--cbd": color + "4d",
              }}
            >
              <span className="sys-dot" />
              <span className="sys-name">{name}</span>
            </div>
          ))}
        </div>
        {done ? (
          <div className="resume">
            <p className="resume-text">
              上次答到第 {done + 1} 题，还剩 {total - done} 题
            </p>
            <div className="resume-actions">
              <button className="btn-start" onClick={resume}>
                继续作答
              </button>
              <button className="btn-ghost" onClick={reset}>
                重新开始
              </button>
            </div>
          </div>
        ) : (
          <button className="btn-start" onClick={start}>
            开 始 测 试
          </button>
        )}
      </div>
    </main>
  );
}

function Loading({ report }) {
  return (
    <main className="page">
      <div className="loading-wrap" role="status">
        <div className={report ? "compass spin" : "compass"} aria-hidden="true">
          {systems.map(({ key, color }, i) => (
            <i key={key} style={{ "--i": i, "--c": color }} />
          ))}
        </div>
        <p className="loading-text">
          {report ? "正在打捞你的情感引力场…" : "正在校准你的十二系情感频谱…"}
        </p>
      </div>
    </main>
  );
}

function Quiz({ session, onAnswer, onFinish, saved }) {
  const [current, setCurrent] = useState(session.answers.length);
  const [locked, setLocked] = useState(false);
  const page = useRef(null);
  const heading = useRef(null);
  const timer = useRef(null);
  const question = questions[current];
  const order = session.orders[current];
  useLayoutEffect(() => {
    page.current.scrollTop = 0;
    heading.current.focus({ preventScroll: true });
  }, [current]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function choose(option) {
    if (timer.current !== null) return;
    setLocked(true);
    const answers = [...session.answers];
    answers[current] = option;
    onAnswer({ ...session, answers });
    timer.current = setTimeout(() => {
      timer.current = null;
      if (current + 1 === total) onFinish();
      else {
        setCurrent(current + 1);
        setLocked(false);
      }
    }, 230);
  }

  function previous() {
    if (current && !locked) setCurrent(current - 1);
  }

  function keyboard(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || locked) return;
    const index = "abcd".indexOf(e.key.toLowerCase());
    const slot = index < 0 ? "1234".indexOf(e.key) : index;
    if (slot >= 0 && slot < order.length) choose(order[slot]);
    else if (e.key === "ArrowLeft") previous();
    else return;
    e.preventDefault();
  }

  return (
    <main ref={page} className="page" id="page-quiz" onKeyDown={keyboard}>
      <header className="quiz-header">
        <div className="quiz-header-inner">
          <div className="quiz-top">
            <span className="quiz-brand">{title}</span>
            <span className="quiz-count">
              {current + 1} / {total}
            </span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="答题进度"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={current + 1}
          >
            <div
              className="progress-fill"
              style={{ width: ((current + 1) / total) * 100 + "%" }}
            />
          </div>
        </div>
      </header>
      <section className="q-body" key={question.id}>
        <div className="q-index">
          QUESTION {String(current + 1).padStart(2, "0")}
        </div>
        <h1 className="q-text" ref={heading} tabIndex={-1}>
          {question.text}
        </h1>
        <div className="options">
          {order.map((o, i) => {
            const letter = String.fromCharCode(65 + i);
            const chosen = session.answers[current] === o;
            return (
              <button
                key={o}
                className={chosen ? "opt chosen" : "opt"}
                style={{ animationDelay: i * 0.04 + "s" }}
                aria-pressed={chosen}
                aria-keyshortcuts={letter + " " + (i + 1)}
                onClick={() => choose(o)}
              >
                <span className="opt-letter">{letter}</span>
                <span className="opt-text">{question.options[o].text}</span>
              </button>
            );
          })}
        </div>
      </section>
      <footer className="quiz-footer">
        <button
          className="btn-ghost"
          onClick={previous}
          aria-keyshortcuts="ArrowLeft"
          disabled={current === 0}
        >
          上一题
        </button>
        {!saved && (
          <p className="storage-note" role="status">
            浏览器无法保存进度，请在此页面完成测试。
          </p>
        )}
      </footer>
    </main>
  );
}

export function App() {
  const [session, setSession] = useState(loadSession);
  const [saved, setSaved] = useState(true);
  const [screen, setScreen] = useState(
    session?.answers.length === total ? "report" : "home",
  );

  useEffect(() => {
    if (screen !== "starting" && screen !== "computing") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const delay = screen === "starting" ? 1200 : 2400;
    const id = setTimeout(
      () => setScreen(screen === "starting" ? "quiz" : "report"),
      reduced ? 150 : delay,
    );
    return () => clearTimeout(id);
  }, [screen]);

  function update(next) {
    setSaved(saveSession(next));
    setSession(next);
  }

  function reset() {
    update(null);
    setScreen("home");
  }

  if (screen === "quiz")
    return (
      <Quiz
        session={session}
        saved={saved}
        onAnswer={update}
        onFinish={() => setScreen("computing")}
      />
    );
  if (screen === "report")
    return <Report answers={session.answers} onRestart={reset} saved={saved} />;
  if (screen === "home")
    return (
      <Home
        done={session?.answers.length}
        resume={() => setScreen("quiz")}
        reset={reset}
        start={() => {
          update(null);
          setSession(newSession());
          setScreen("starting");
        }}
      />
    );
  return <Loading report={screen === "computing"} />;
}
