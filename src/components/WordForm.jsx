import { useEffect, useState } from "react";
import { LIMITS, SCENES, validateWord } from "../validate.js";

const EMPTY = { word: "", reading: "", meaning: "", example: "", scene: "授業" };

// 単語の登録・編集フォーム
export default function WordForm({ words, editing, onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  // 編集ボタンが押されたら、その単語をフォームに入れる
  useEffect(() => {
    if (editing) {
      setForm({
        word: editing.word,
        reading: editing.reading,
        meaning: editing.meaning,
        example: editing.example || "",
        scene: editing.scene,
      });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  }, [editing]);

  function change(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  }

  function submit(e) {
    e.preventDefault();
    const found = validateWord(form, words, editing ? editing.id : null);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    onSave({
      word: form.word.trim(),
      reading: form.reading.trim(),
      meaning: form.meaning.trim(),
      example: form.example.trim(),
      scene: form.scene,
    });
    if (!editing) setForm({ ...EMPTY, scene: form.scene });
  }

  return (
    <form className="sheet" onSubmit={submit} noValidate>
      <div className="sheet-head">
        <h2 id="sheet-title">{editing ? "単語を編集" : "単語を登録"}</h2>
        <button type="button" className="close" onClick={onCancel} aria-label="閉じる">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>

      <Field label="単語" name="word" required error={errors.word} count={form.word.length} max={LIMITS.word}>
        <input id="word" name="word" autoFocus value={form.word} onChange={change} placeholder="例：締め切り" autoComplete="off" />
      </Field>

      <Field label="読み（ひらがな・カタカナ）" name="reading" required error={errors.reading} count={form.reading.length} max={LIMITS.reading}>
        <input id="reading" name="reading" value={form.reading} onChange={change} placeholder="例：しめきり" autoComplete="off" />
      </Field>

      <Field label="意味（母語でもOK）" name="meaning" required error={errors.meaning} count={form.meaning.length} max={LIMITS.meaning}>
        <input id="meaning" name="meaning" value={form.meaning} onChange={change} placeholder="例：截止日期 / deadline" autoComplete="off" />
      </Field>

      <Field label="例文" name="example" error={errors.example} count={form.example.length} max={LIMITS.example}>
        <textarea id="example" name="example" rows="2" value={form.example} onChange={change} placeholder="例：レポートの締め切りは金曜日です。" />
      </Field>

      <div className="field">
        <span className="label">場面</span>
        <div className="chips" role="radiogroup" aria-label="場面">
          {SCENES.map((s) => (
            <label key={s} className={"chip" + (form.scene === s ? " on" : "")}>
              <input type="radio" name="scene" value={s} checked={form.scene === s} onChange={change} />
              {s}
            </label>
          ))}
        </div>
        {errors.scene && <p className="error">{errors.scene}</p>}
      </div>

      <p className="note">名前・住所・電話番号などの個人情報は入力しないでください。</p>

      <div className="actions">
        <button type="button" className="btn ghost" onClick={onCancel}>キャンセル</button>
        <button type="submit" className="btn primary">{editing ? "変更を保存" : "登録する"}</button>
      </div>
    </form>
  );
}

function Field({ label, name, required, error, count, max, children }) {
  return (
    <div className={"field" + (error ? " has-error" : "")}>
      <label className="label" htmlFor={name}>
        {label}
        {required && <span className="req">必須</span>}
        <span className={"count" + (count > max ? " over" : "")}>{count}/{max}</span>
      </label>
      {children}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
