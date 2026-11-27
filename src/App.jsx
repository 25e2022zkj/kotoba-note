import { useEffect, useMemo, useState } from "react";
import { loadWords, newId, saveWords } from "./storage.js";
import { isValidImported } from "./validate.js";
import sampleWords from "./data/sample-words.json";
import WordForm from "./components/WordForm.jsx";
import { FilterBar, WordList } from "./components/WordList.jsx";
import ReviewMode from "./components/ReviewMode.jsx";

export default function App() {
  // 最初にブラウザから読み込む
  const [words, setWords] = useState(() => loadWords());
  const [tab, setTab] = useState("list");
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState({ q: "", scene: "all", status: "all", sort: "new" });
  const [message, setMessage] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  // words が変わるたびに保存する
  useEffect(() => {
    if (!saveWords(words)) setMessage("保存できませんでした。ブラウザの設定を確認してください。");
  }, [words]);

  // お知らせを 3 秒で消す
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(t);
  }, [message]);

  // 集計
  const total = words.length;
  const learned = words.filter((w) => w.learned).length;
  const rate = total === 0 ? 0 : Math.round((learned / total) * 100);

  // 検索・絞り込み・並べ替え
  const shown = useMemo(() => {
    const q = filter.q.trim().toLowerCase();
    const list = words.filter((w) => {
      if (filter.scene !== "all" && w.scene !== filter.scene) return false;
      if (filter.status === "todo" && w.learned) return false;
      if (filter.status === "done" && !w.learned) return false;
      if (!q) return true;
      return [w.word, w.reading, w.meaning, w.example].some((t) => (t || "").toLowerCase().includes(q));
    });
    if (filter.sort === "new") list.sort((a, b) => b.createdAt - a.createdAt);
    if (filter.sort === "old") list.sort((a, b) => a.createdAt - b.createdAt);
    if (filter.sort === "kana") list.sort((a, b) => a.reading.localeCompare(b.reading, "ja"));
    return list;
  }, [words, filter]);

  // 登録・編集
  function save(data) {
    if (editing) {
      setWords((ws) => ws.map((w) => (w.id === editing.id ? { ...w, ...data } : w)));
      setEditing(null);
      setFormOpen(false);
      setMessage(`「${data.word}」を変更しました。`);
    } else {
      const id = newId();
      setWords((ws) => [...ws, { id, ...data, learned: false, createdAt: Date.now() }]);
      setFormOpen(false);
      setMessage(`「${data.word}」を登録しました。`);
    }
  }

  // 削除（確認してから）
  function remove(w) {
    if (!window.confirm(`「${w.word}」を本当に削除しますか？`)) return;
    setWords((ws) => ws.filter((x) => x.id !== w.id));
    if (editing && editing.id === w.id) { setEditing(null); setFormOpen(false); }
    setMessage(`「${w.word}」を削除しました。`);
  }

  function toggle(id) {
    setWords((ws) => ws.map((w) => (w.id === id ? { ...w, learned: !w.learned } : w)));
  }

  function mark(id, value) {
    setWords((ws) => ws.map((w) => (w.id === id ? { ...w, learned: value } : w)));
  }

  function startEdit(w) {
    setEditing(w);
    setFormOpen(true);
    setTab("list");
  }

  function closeForm() {
    setEditing(null);
    setFormOpen(false);
  }

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  // Esc キーでフォームを閉じる
  useEffect(() => {
    if (!formOpen) return;
    const onKey = (e) => e.key === "Escape" && closeForm();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [formOpen]);

  const remaining = total - learned;

  // 自分で用意した単語リスト（JSON）を読み込む
  function importSample() {
    const data = Array.isArray(sampleWords) ? sampleWords : [];
    const now = Date.now();
    const have = new Set(words.map((w) => w.word));
    const add = [];
    data.forEach((item, i) => {
      const ok = isValidImported(item);
      if (ok && !have.has(ok.word)) {
        have.add(ok.word);
        add.push({ id: newId(), ...ok, learned: false, createdAt: now - (data.length - i) });
      }
    });
    setWords((ws) => [...ws, ...add]);
    setMessage(add.length > 0 ? `${add.length}語を読み込みました。` : "新しく追加する単語はありませんでした。");
  }


  return (
    <div className="app">
      <header className="top">
        <h1>ことばノート</h1>
        <p>授業・バイト・生活で出会った日本語の単語帳</p>
      </header>

      {tab === "list" && (
      <section className="summary" aria-label="覚えた単語の数">
        <div className="sum-text">
          <p className="sum-label">覚えた単語</p>
          <p className="sum-num">
            <b>{learned}</b>
            <span>/ {total}語</span>
          </p>
          <p className="sum-sub">
            {total === 0 ? "最初の単語を登録しましょう。" : remaining === 0 ? "登録した単語は全部覚えました。" : `残りは${remaining}語です。`}
          </p>
        </div>
        <svg className="ring" viewBox="0 0 64 64" role="img" aria-label={`覚えた割合 ${rate}%`}>
          <circle cx="32" cy="32" r="27" className="ring-bg" />
          <circle
            cx="32" cy="32" r="27" className="ring-fg" opacity={rate === 0 ? 0 : 1}
            strokeDasharray={`${(rate / 100) * 169.6} 169.6`}
          />
          <text x="32" y="36.5" textAnchor="middle">{rate}%</text>
        </svg>
        {remaining > 0 && (
          <button className="btn light" onClick={() => setTab("review")}>復習をはじめる</button>
        )}
      </section>
      )}

      <nav className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "list"} className={tab === "list" ? "on" : ""} onClick={() => setTab("list")}>
          単語
        </button>
        <button role="tab" aria-selected={tab === "review"} className={tab === "review" ? "on" : ""} onClick={() => setTab("review")}>
          復習
        </button>
      </nav>

      <main>
        {tab === "list" ? (
          total === 0 ? (
            <div className="empty-start">
              <p className="empty-title">単語はまだありません</p>
              <p>授業やバイトで聞いた言葉を、右下の「＋」から登録できます。試しに使うなら、サンプルの12語を読み込めます。</p>
              <button className="btn ghost" onClick={importSample}>サンプルの単語を読み込む</button>
            </div>
          ) : (
            <>
              <FilterBar filter={filter} setFilter={setFilter} shown={shown.length} total={total} />
              <WordList words={shown} onToggle={toggle} onEdit={startEdit} onDelete={remove} editingId={editing?.id} />
            </>
          )
        ) : (
          <ReviewMode words={words} onMark={mark} />
        )}
      </main>

      <footer className="footer">
        <p>データはこの端末のブラウザだけに保存されます。ほかの端末からは見えません。ブラウザのデータを削除すると消えます。</p>
        {total > 0 && (
          <button className="link" onClick={importSample}>サンプルの単語を追加で読み込む</button>
        )}
      </footer>

      {tab === "list" && !formOpen && (
        <button className="fab" onClick={openNew} aria-label="単語を登録する">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      )}

      {formOpen && (
        <div className="overlay" onClick={closeForm}>
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onClick={(e) => e.stopPropagation()}>
            <WordForm words={words} editing={editing} onSave={save} onCancel={closeForm} />
          </div>
        </div>
      )}

      {message && <div className="toast" role="status">{message}</div>}
    </div>
  );
}
