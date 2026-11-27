import { useMemo, useState } from "react";
import { SCENES } from "../validate.js";

// 順番をランダムにする
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 復習カード：まだ覚えていない単語を 1 枚ずつ出す
export default function ReviewMode({ words, onMark }) {
  const [scene, setScene] = useState("all");
  const [deck, setDeck] = useState(null); // null = まだ始めていない
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState({ done: 0, todo: 0 });

  const candidates = useMemo(
    () => words.filter((w) => !w.learned && (scene === "all" || w.scene === scene)),
    [words, scene]
  );

  function start() {
    setDeck(shuffle(candidates).slice(0, 10));
    setIndex(0);
    setOpen(false);
    setResult({ done: 0, todo: 0 });
  }

  function answer(learned) {
    const card = deck[index];
    if (learned) onMark(card.id, true);
    setResult((r) => (learned ? { ...r, done: r.done + 1 } : { ...r, todo: r.todo + 1 }));
    setOpen(false);
    setIndex((i) => i + 1);
  }

  // スタート画面
  if (deck === null) {
    return (
      <div className="review-start">
        <h2>復習</h2>
        <p>まだ覚えていない単語を、最大10枚ランダムに出します。カードをタップすると答えが見えます。</p>
        <select value={scene} onChange={(e) => setScene(e.target.value)} aria-label="場面">
          <option value="all">すべての場面</option>
          {SCENES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <p className="hit">対象 {candidates.length}語</p>
        <button className="btn primary" onClick={start} disabled={candidates.length === 0}>
          はじめる
        </button>
        {candidates.length === 0 && <p className="note">復習する単語がありません。単語を登録するか、場面を変えてください。</p>}
      </div>
    );
  }

  // 終わりの画面
  if (index >= deck.length) {
    return (
      <div className="review-start">
        <h2>おつかれさまでした</h2>
        <div className="result">
          <div><b>{result.done}</b><span>覚えた</span></div>
          <div><b>{result.todo}</b><span>まだ</span></div>
        </div>
        <div className="actions">
          <button className="btn primary" onClick={start} disabled={candidates.length === 0}>もう一度</button>
          <button className="btn ghost" onClick={() => setDeck(null)}>もどる</button>
        </div>
      </div>
    );
  }

  const card = deck[index];
  return (
    <div className="review">
      <p className="progress-text">{index + 1} / {deck.length}</p>
      <button key={index} className={"flash" + (open ? " open" : "")} onClick={() => setOpen((o) => !o)} aria-label={open ? "単語の面に戻す" : "答えを見る"}>
        <span className="face front">
          <span className="flash-scene">{card.scene}</span>
          <span className="flash-word">{card.word}</span>
          <span className="hint">タップして答えを見る</span>
        </span>
        <span className="face back">
          <span className="flash-word small">{card.word}</span>
          <span className="flash-reading">{card.reading}</span>
          <span className="flash-meaning">{card.meaning}</span>
          {card.example && <span className="flash-example">{card.example}</span>}
        </span>
      </button>
      <div className="actions center">
        <button className="btn ghost" onClick={() => answer(false)} disabled={!open}>まだ</button>
        <button className="btn primary" onClick={() => answer(true)} disabled={!open}>覚えた</button>
      </div>
      <button className="link" onClick={() => setDeck(null)}>やめる</button>
    </div>
  );
}
