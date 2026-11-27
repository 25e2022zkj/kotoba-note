import { SCENES } from "../validate.js";

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 検索・絞り込み・並べ替え
export function FilterBar({ filter, setFilter, shown, total }) {
  const set = (name, value) => setFilter((f) => ({ ...f, [name]: value }));
  return (
    <div className="filters">
      <div className="search-wrap">
        <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          className="search"
          type="search"
          value={filter.q}
          onChange={(e) => set("q", e.target.value)}
          placeholder="単語・読み・意味で検索"
          aria-label="検索"
        />
      </div>
      <div className="scene-tabs" role="radiogroup" aria-label="場面で絞り込み">
        {["all", ...SCENES].map((s) => (
          <button
            key={s}
            role="radio"
            aria-checked={filter.scene === s}
            className={filter.scene === s ? "on" : ""}
            onClick={() => set("scene", s)}
          >
            {s === "all" ? "すべて" : s}
          </button>
        ))}
      </div>
      <div className="filter-row">
        <select value={filter.status} onChange={(e) => set("status", e.target.value)} aria-label="覚えたかどうかで絞り込み">
          <option value="all">覚えた・まだ</option>
          <option value="todo">まだ覚えていない</option>
          <option value="done">覚えた</option>
        </select>
        <select value={filter.sort} onChange={(e) => set("sort", e.target.value)} aria-label="並べ替え">
          <option value="new">新しい順</option>
          <option value="old">古い順</option>
          <option value="kana">五十音順</option>
        </select>
        <span className="hit">{shown}語</span>
      </div>
    </div>
  );
}

// 単語の一覧
export function WordList({ words, onToggle, onEdit, onDelete, editingId }) {
  if (words.length === 0) {
    return <p className="empty">条件に合う単語はありません。検索の言葉か絞り込みを変えてください。</p>;
  }
  return (
    <ul className="list">
      {words.map((w) => (
        <li key={w.id} className={"item" + (w.learned ? " learned" : "") + (w.id === editingId ? " editing" : "")}>
          <div className="item-main">
            <p className="item-head">
              <span className="word">{w.word}</span>
              <span className="reading">{w.reading}</span>
            </p>
            <p className="meaning">{w.meaning}</p>
            {w.example && <p className="example">{w.example}</p>}
            <div className="item-foot">
              <span className="scene">{w.scene}</span>
              <button className="text-btn" onClick={() => onEdit(w)}>編集</button>
              <button className="text-btn danger" onClick={() => onDelete(w)}>削除</button>
            </div>
          </div>
          <button
            className={"check" + (w.learned ? " on" : "")}
            onClick={() => onToggle(w.id)}
            aria-pressed={w.learned}
            aria-label={w.learned ? `${w.word}：覚えた（押すと「まだ」に戻す）` : `${w.word}：まだ（押すと「覚えた」にする）`}
          >
            <CheckIcon />
          </button>
        </li>
      ))}
    </ul>
  );
}
