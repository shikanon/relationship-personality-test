import { questions } from "./quiz.js";

const key = "emotion-12:session:v1";
const HOUR = 3_600_000;

function isValid(session) {
  const { answers, orders, updated } = session;
  if (
    !Array.isArray(answers) ||
    answers.length < 1 ||
    answers.length > questions.length
  )
    return false;
  if (!Array.isArray(orders) || orders.length !== questions.length)
    return false;
  return (
    Number.isFinite(updated) &&
    orders.every((order, i) => {
      const count = questions[i].options.length;
      const index = (n) => Number.isInteger(n) && n >= 0 && n < count;
      return (
        Array.isArray(order) &&
        order.length === count &&
        new Set(order).size === count &&
        order.every(index) &&
        (i >= answers.length || index(answers[i]))
      );
    })
  );
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (saved && isValid(saved)) {
      const ttl =
        saved.answers.length === questions.length ? HOUR : 7 * 24 * HOUR;
      const age = Date.now() - saved.updated;
      if (age >= 0 && age <= ttl) return saved;
    }
  } catch {
    // 损坏的记录或浏览器禁用存储时，仍能从首页进入新测试。
  }
  saveSession(null);
  return null;
}

export function saveSession(session) {
  try {
    if (session)
      localStorage.setItem(
        key,
        JSON.stringify({ ...session, updated: Date.now() }),
      );
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
