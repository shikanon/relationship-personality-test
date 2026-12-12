import React, { useEffect, useRef, useState } from "react";
import { posterImage } from "./charts.js";
import { shareText } from "./quiz.js";

function ResultImage({ image, filename, mobile, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="shot-mask"
      aria-labelledby="poster-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="shot-box">
        <p className="shot-title" id="poster-title">
          结果图已生成
        </p>
        <img src={image} alt="结果图" width="1080" height="1440" />
        <p className="shot-tip">
          {mobile ? "长按图片保存到相册，或" : "已请求保存，也可"}
          <a download={filename} href={image}>
            点击下载
          </a>
        </p>
        <button className="shot-close" onClick={onClose}>
          关 闭
        </button>
      </div>
    </dialog>
  );
}

export function ResultActions({ ranked, onRestart, saved }) {
  const [generating, setGenerating] = useState(false);
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const timeout = useRef();
  const mobile =
    window.matchMedia("(pointer: coarse)").matches ||
    /Mobi|iPhone|iPad|Android/i.test(navigator.userAgent);
  const filename = `情感人设_${ranked[0].name}.png`;
  const text = shareText(ranked);
  useEffect(() => () => clearTimeout(timeout.current), []);

  useEffect(() => {
    if (!image) return;
    return () => URL.revokeObjectURL(image);
  }, [image]);

  async function exportImage() {
    if (generating) return;
    setGenerating(true);
    setError("");
    try {
      const src = URL.createObjectURL(await posterImage(ranked));
      setImage(src);
      if (!mobile) {
        const link = document.createElement("a");
        link.href = src;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch {
      setError("生成图片失败，请重试或复制下方结果文案。");
    } finally {
      setGenerating(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setManual(false);
      setCopied(true);
      clearTimeout(timeout.current);
      timeout.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setManual(true);
    }
  }
  return (
    <footer className="result-actions">
      <button className="btn-shot" disabled={generating} onClick={exportImage}>
        {generating ? "正在生成…" : "截图保存结果文案"}
      </button>
      {error && <p role="alert">{error}</p>}
      <button className="btn-ghost" onClick={copy} aria-live="polite">
        {copied ? "已复制，去粘贴吧" : "复制我的结果文案"}
      </button>
      {manual && (
        <label className="manual">
          请手动复制以下文案
          <textarea
            value={text}
            readOnly
            rows={4}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
      <button className="btn-restart" onClick={onRestart}>
        重 新 测 试
      </button>
      <p className="disclaimer">
        {saved
          ? "答题记录仅保存在此浏览器中，结果可在 1 小时内刷新查看。"
          : "浏览器无法保存结果，请在离开前保存图片。"}
        <br />
        本测试仅供娱乐，结果由答题倾向生成，不构成专业心理评估、诊断或建议。
      </p>
      {image && (
        <ResultImage
          image={image}
          filename={filename}
          mobile={mobile}
          onClose={() => setImage("")}
        />
      )}
    </footer>
  );
}
