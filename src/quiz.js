import questions from "./data/questions.json" with { type: "json" };
import systems from "./data/systems.json" with { type: "json" };

export { questions, systems };
export const systemByKey = Object.fromEntries(systems.map((s) => [s.key, s]));
export const title = "情感人设 · 十二系";

// 每题可同时给多个系加分。每一系的满分等于逐题取最高可得分，再求和。
const maximum = Object.fromEntries(
  systems.map(({ key }) => [
    key,
    questions.reduce(
      (sum, q) => sum + Math.max(...q.options.map((o) => o.scores[key] ?? 0)),
      0,
    ),
  ]),
);

// 存原始选项下标，界面上的 A/B/C/D 不参与计分。
export function newSession(random = Math.random) {
  return {
    answers: [],
    orders: questions.map((q) => {
      const order = q.options.map((_, i) => i);
      for (let i = order.length - 1; i > 0; --i) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      return order;
    }),
  };
}

export function score(answers) {
  if (answers.length !== questions.length) throw new Error("请完成所有题目");
  const selected = questions.map(
    ({ options }, i) => options[answers[i]].scores,
  );
  // 排名用未取整的校准分，最后才将它映射到 1–100 的展示区间。
  return systems
    .map((system) => {
      const { key, weight } = system;
      const raw = selected.reduce((sum, points) => sum + (points[key] ?? 0), 0);
      const value = (raw / maximum[key]) * 100 * weight;
      const pct = Math.max(1, Math.min(100, Math.round(value * 1.65)));
      return { ...system, raw, value, pct };
    })
    .sort((a, b) => b.value - a.value);
}

export function shareText([main, second, third]) {
  return [
    `我在「情感人设·十二系」测出来是【${main.name}】${main.pct}%`,
    main.tag,
    `辅人格：${second.name} ${second.pct}% · ${third.name} ${third.pct}%`,
  ].join("\n");
}
