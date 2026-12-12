import { cardArt } from "./cardArt.js";
import { systems } from "./quiz.js";

function rgbaOf(hex, a) {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16),
    g = parseInt(h.substring(2, 4), 16),
    b = parseInt(h.substring(4, 6), 16);
  return "rgba(" + r + "," + g + "," + b + "," + a + ")";
}

function roundRectPath(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* 首屏「十二系浓淡谱」：12 根竖柱，柱高=该系浓度，主系高亮并带系名 */
export function drawSpectrum(canvas, ranked) {
  const values = systems.map(
    (s) => ranked.find((row) => row.key === s.key).pct,
  );
  const mainIdx = systems.findIndex((s) => s.key === ranked[0].key);
  const parentW =
    (canvas.parentElement && canvas.parentElement.clientWidth) || 332;
  const cssW = Math.min(332, parentW - 8);
  const H = 142;
  const dpr = Math.max(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = cssW + "px";
  canvas.style.height = H + "px";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, H);

  const n = values.length;
  const padL = 10,
    padR = 10;
  const bottom = 118,
    top = 34;
  const slot = (cssW - padL - padR) / n;
  const maxV = Math.max(60, Math.max.apply(null, values));
  const font =
    '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif';

  // 基线
  ctx.strokeStyle = "rgba(88,66,120,.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL - 4, bottom + 0.5);
  ctx.lineTo(cssW - padR + 4, bottom + 0.5);
  ctx.stroke();

  values.forEach(function (v, i) {
    const s = systems[i];
    const isMain = i === mainIdx;
    const cx = padL + slot * i + slot / 2;

    // 浅色轨道
    ctx.fillStyle = "rgba(138,99,184,.05)";
    roundRectPath(ctx, cx - 5, top - 6, 10, bottom - top + 6, 5);
    ctx.fill();

    const bw = Math.max(8, slot * (isMain ? 0.68 : 0.44));
    const bh = Math.max(6, (v / maxV) * (bottom - top));

    if (isMain) {
      // 主柱柔光
      const glow = ctx.createRadialGradient(
        cx,
        bottom - bh / 2,
        0,
        cx,
        bottom - bh / 2,
        bh / 2 + 22,
      );
      glow.addColorStop(0, rgbaOf(s.color, 0.22));
      glow.addColorStop(1, rgbaOf(s.color, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, bottom - bh / 2, bh / 2 + 22, 0, Math.PI * 2);
      ctx.fill();
    }

    const g = ctx.createLinearGradient(0, bottom - bh, 0, bottom);
    g.addColorStop(0, rgbaOf(s.color, isMain ? 1 : 0.62));
    g.addColorStop(1, rgbaOf(s.color, isMain ? 0.74 : 0.16));
    ctx.fillStyle = g;
    roundRectPath(ctx, cx - bw / 2, bottom - bh, bw, bh, bw / 2);
    ctx.fill();

    if (isMain) {
      ctx.font = "600 12px " + font;
      const nameW = ctx.measureText(s.name).width;
      const lx = Math.min(Math.max(cx, nameW / 2 + 2), cssW - nameW / 2 - 2);
      const ly = Math.max(14, bottom - bh - 19);
      ctx.textAlign = "center";
      ctx.fillStyle = s.color;
      ctx.fillText(s.name, lx, ly);
      ctx.font = "500 10.5px " + font;
      ctx.fillStyle = "rgba(90,72,116,.66)";
      ctx.fillText(v + "%", lx, ly + 14);
    }
  });
}

// 六组相邻的人格维度。页面和导出的卡片使用同一组坐标。
const axes = [
  "gravity",
  "buoyancy",
  "rely",
  "light",
  "guard",
  "aochen",
  "deepsea",
  "wave",
  "moon",
  "sober",
  "mine",
  "yujiao",
];
const font =
  '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif';

function radar(ctx, ranked, poster = false) {
  const data = axes.map((k) => ranked.find((row) => row.key === k));
  const radius = poster ? 180 : 116;
  const angle = (i) => (i / data.length - 0.25) * 2 * Math.PI;
  const point = (i, r) => [Math.cos(angle(i)) * r, Math.sin(angle(i)) * r];
  const polygon = (getRadius) => {
    ctx.beginPath();
    data.forEach((row, i) => {
      const [x, y] = point(i, getRadius(row));
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
  };
  ctx.save();
  ctx.lineWidth = poster ? 1.6 : 1;
  for (let ring = 1; ring <= 4; ring++) {
    polygon(() => (radius * ring) / 4);
    ctx.strokeStyle = rgbaOf("#584278", ring === 4 ? 0.22 : 0.1);
    ctx.stroke();
  }
  ctx.strokeStyle = rgbaOf("#584278", 0.09);
  ctx.beginPath();
  data.forEach((_, i) => {
    ctx.moveTo(0, 0);
    ctx.lineTo(...point(i, radius));
  });
  ctx.stroke();
  const length = (row) => (radius * row.pct) / 100;
  polygon(length);
  ctx.fillStyle = rgbaOf("#8b4a6b", 0.16);
  ctx.fill();
  ctx.strokeStyle = "#8a63b8";
  ctx.lineWidth = poster ? 3 : 1.8;
  ctx.stroke();

  ctx.textBaseline = "middle";
  data.forEach((row, i) => {
    const main = ranked[0].key === row.key;
    ctx.beginPath();
    ctx.arc(...point(i, length(row)), poster ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fillStyle = poster && !main ? "#8a63b8" : row.color;
    ctx.fill();
    const [x, y] = point(i, radius + (poster ? 48 : 28));
    ctx.textAlign =
      poster && Math.abs(x) > 1 ? (x > 0 ? "left" : "right") : "center";
    ctx.font = (poster ? (main ? "900 31px " : "600 26px ") : "11px ") + font;
    ctx.fillStyle = poster && !main ? "#6e6380" : row.color;
    ctx.fillText(row.name, x, y);
  });
  if (!poster) {
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = rgbaOf("#786096", 0.32);
    ctx.lineWidth = 1;
    for (let i = 0; i < data.length; i += 2) {
      ctx.beginPath();
      ctx.arc(0, 0, radius + 44, angle(i), angle(i + 1));
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawRadar(canvas, ranked) {
  const dpr = Math.max(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = Math.round(340 * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, canvas.width / 2, canvas.height / 2);
  radar(ctx, ranked);
}

export async function posterImage(ranked) {
  const [main, second, third] = ranked;
  const canvas = document.createElement("canvas");
  const w = (canvas.width = 1080);
  const h = (canvas.height = 1440);
  const ctx = canvas.getContext("2d");
  function paint(fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);
  }
  paint("#f0e8f9");
  const glow = ctx.createRadialGradient(w / 2, 375, 60, w / 2, 375, 760);
  glow.addColorStop(0, "#ffffffc7");
  glow.addColorStop(1, "#ffffff00");
  paint(glow);
  const shade = ctx.createLinearGradient(0, h * 0.62, 0, h);
  shade.addColorStop(0, "#d6c4e800");
  shade.addColorStop(1, "#c8b0e08c");
  paint(shade);

  function label(text, y, size, color, weight = 600, gap = 0) {
    ctx.textAlign = "center";
    ctx.font = weight + " " + size + "px " + font;
    ctx.letterSpacing = gap + "px";
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, y, w - 88);
  }
  const image = new Image();
  image.src = cardArt(main.key);
  await image.decode();
  label("情感人设 · 十二系", 92, 38, "#633b74", 600, 8);
  ctx.save();
  ctx.shadowColor = "#4c245343";
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 22;
  ctx.fillStyle = "#fff8f3";
  roundRectPath(ctx, 270, 145, 540, 849, 38);
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRectPath(ctx, 270, 145, 540, 849, 38);
  ctx.clip();
  ctx.drawImage(image, 270, 145, 540, 849);
  ctx.restore();
  ctx.save();
  ctx.translate(790, 1202);
  ctx.scale(0.74, 0.74);
  radar(ctx, ranked, true);
  ctx.restore();
  ctx.textAlign = "left";
  ctx.fillStyle = main.color;
  ctx.letterSpacing = "0px";
  ctx.font = "700 55px " + font;
  ctx.fillText(main.name + "  " + main.pct + "%", 96, 1135);
  ctx.fillStyle = "#695173";
  ctx.font = "500 34px " + font;
  ctx.fillText(
    "辅人格一    " + second.name + "  " + second.pct + "%",
    96,
    1230,
  );
  ctx.fillText("辅人格二    " + third.name + "  " + third.pct + "%", 96, 1300);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("无法生成 PNG"));
    }, "image/png");
  });
}
