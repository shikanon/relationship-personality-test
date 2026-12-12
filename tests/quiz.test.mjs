import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  newSession,
  score,
  shareText,
  questions,
  systems,
  systemByKey,
} from "../src/quiz.js";
import { loadSession, saveSession } from "../src/session.js";

// 通过实际题文匹配原站的一次完整答题。这里的数字为数据文件中的下标。
const reference = [
  1, 3, 1, 1, 0, 0, 3, 1, 1, 0, 1, 0, 0, 2, 1, 0, 0, 2, 1, 2, 3, 3, 1, 0, 3, 1,
  1, 3, 2, 1, 1, 3, 3, 2, 1, 2, 1, 1, 3, 2, 1, 3, 1, 2, 3, 0, 3, 1,
];

test("题库完整，每个选项的计分目标都有效", () => {
  assert.equal(questions.length, 48);
  assert.equal(new Set(questions.map((q) => q.id)).size, 48);
  assert.equal(new Set(systems.map((s) => s.key)).size, 12);
  for (const q of questions) {
    assert.ok(q.text);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map((o) => o.text)).size, 4);
    for (const o of q.options) {
      assert.ok(o.text && Object.keys(o.scores).length);
      for (const [key, value] of Object.entries(o.scores)) {
        assert.ok(systemByKey[key] && Number.isFinite(value) && value > 0);
      }
    }
  }
});

test("参考样本的十二系排序、浓度与复制文案不变", () => {
  const result = score(reference);
  assert.deepEqual(
    result.map((s) => [s.key, s.pct]),
    [
      ["guard", 86],
      ["moon", 60],
      ["light", 56],
      ["gravity", 52],
      ["buoyancy", 49],
      ["mine", 39],
      ["sober", 35],
      ["wave", 31],
      ["aochen", 31],
      ["deepsea", 29],
      ["yujiao", 29],
      ["rely", 28],
    ],
  );
  assert.equal(
    shareText(result),
    "我在「情感人设·十二系」测出来是【守护系】86%\n把喜欢，做成具体的事。\n辅人格：月光系 60% · 轻浮系 56%",
  );
  assert.throws(() => score(reference.slice(1)), /完成所有题目/);
});

test("十二系都能成为主系，且解析、配对及展示分完整", () => {
  for (const s of systems) {
    const answer = questions.map((q) => {
      const scores = q.options.map((o) => o.scores[s.key] ?? 0);
      return scores.indexOf(Math.max(...scores));
    });
    const result = score(answer);
    assert.equal(result[0].key, s.key);
    assert.equal(result[0].pct, 100);
    assert.ok(
      result.every(
        (r) => Number.isInteger(r.pct) && r.pct <= 100 && r.pct >= 1,
      ),
    );
    assert.ok(
      s.analysis &&
        s.definition &&
        s.summary &&
        s.tag &&
        s.strengths.length &&
        s.blindSpots.length,
    );
    for (const pair of [s.best, s.worst])
      assert.ok(systemByKey[pair.key] && pair.note);
  }
});

test("选项洗牌不改变同一份答案的分数", () => {
  const normal = newSession(() => 0.99);
  const shuffled = newSession(() => 0.1);
  assert.notDeepEqual(shuffled.orders, normal.orders);
  for (const order of shuffled.orders)
    assert.deepEqual([...order].sort(), [0, 1, 2, 3]);
  const choices = shuffled.orders.map((order, i) =>
    order.indexOf(reference[i]),
  );
  const answers = choices.map((slot, i) => shuffled.orders[i][slot]);
  assert.deepEqual(score(answers), score(reference));
});

function memory(t) {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const store = {
    raw: null,
    getItem() {
      return this.raw;
    },
    setItem(_, raw) {
      this.raw = raw;
    },
    removeItem() {
      this.raw = null;
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: store,
  });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  });
  return store;
}

test("进度保留七天，报告保留一小时，重测清除本地记录", (t) => {
  const store = memory(t);
  const session = newSession();
  for (const [n, hours] of [
    [2, 168],
    [48, 1],
  ]) {
    session.answers = reference.slice(0, n);
    assert.equal(saveSession(session), true);
    assert.deepEqual(loadSession().orders, session.orders);
    assert.deepEqual(loadSession().answers, session.answers);
    store.raw = JSON.stringify({
      ...session,
      updated: Date.now() - hours * 3600000 - 1,
    });
    assert.equal(loadSession(), null);
    assert.equal(store.raw, null);
  }
  saveSession(session);
  saveSession(null);
  assert.equal(loadSession(), null);
});

test("损坏、越界和不允许存储时安全退回首页", (t) => {
  const store = memory(t);
  const bad = { ...newSession(), answers: [4], updated: Date.now() };
  store.raw = JSON.stringify(bad);
  assert.equal(loadSession(), null);
  bad.answers = [0];
  bad.orders[0] = [1, 1, 2, 3];
  store.raw = JSON.stringify(bad);
  assert.equal(loadSession(), null);
  store.raw = "{";
  assert.equal(loadSession(), null);
  store.getItem =
    store.setItem =
    store.removeItem =
      () => {
        throw Error("禁用存储");
      };
  assert.equal(loadSession(), null);
  assert.equal(saveSession(newSession()), false);
});

test("离线 HTML 内联脚本和样式，无托管页、外部资源及访问参数", async () => {
  const html = await readFile(
    new URL("../情感人设-十二系.html", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(
    html,
    /<script[^>]*\ssrc=|<link\b[^>]*href=|html2web|\?password=|<iframe\b/i,
  );
  assert.match(html, /<style>/);
  assert.match(html, /<script type="module">/);
  assert.match(html, /你属于哪一系的情感人设/);
});
