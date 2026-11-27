// データの保存と読み込み（ブラウザの localStorage を使う）
// localStorage はこの端末・このブラウザの中だけに保存される。
// ほかの端末からは見えない。ブラウザのデータを削除すると消える。

const KEY = "kotoba-note.words";

// 読み込む（なければ空のリスト）
export function loadWords() {
  try {
    const text = localStorage.getItem(KEY);
    const list = JSON.parse(text || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// 保存する（リストを文字にして保存）
export function saveWords(words) {
  try {
    localStorage.setItem(KEY, JSON.stringify(words));
    return true;
  } catch {
    return false;
  }
}

// 1 件ずつに付ける ID を作る
export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
