// 生产构建只有一个入口。把脚本和样式内联后，离线文件可直接用 file:// 打开。
import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../dist/client/", import.meta.url);
let html = await readFile(new URL("index.html", root), "utf8");
const script = html.match(/<script[^>]* src="([^"]+)"[^>]*><\/script>/);
const style = html.match(/<link rel="stylesheet"[^>]* href="([^"]+)"[^>]*>/);
if (!script || !style || html.includes('rel="modulepreload"'))
  throw Error("离线打包需要一个独立入口");
const asset = async (path) =>
  readFile(new URL(path.replace(/^\//, ""), root), "utf8");
const js = await asset(script[1]);
const css = await asset(style[1]);
html = html
  .replace(style[0], () => `<style>${css}</style>`)
  .replace(script[0], "")
  .replace(
    "</body>",
    () =>
      `<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>\n</body>`,
  );
await writeFile(new URL("../情感人设-十二系.html", import.meta.url), html);
console.log("已打包独立文件 情感人设-十二系.html");
await writeFile(new URL("../docs/index.html", import.meta.url), html);
