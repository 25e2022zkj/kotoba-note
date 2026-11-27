// 入力のチェック
// おかしな入力や個人情報を保存しないために、登録の前に必ず通す。

export const SCENES = ["授業", "アルバイト", "生活", "その他"];

export const LIMITS = {
  word: 30,
  reading: 30,
  meaning: 100,
  example: 200,
};

// ひらがな・カタカナ・長音・空白だけ
const KANA = /^[ぁ-ゖァ-ヺー・\s]+$/;
// 電話番号らしい数字（10 桁以上、ハイフンありも含む）
const PHONE = /(?<!\d)0\d{1,4}[-\s]?\d{1,4}[-\s]?\d{3,4}(?!\d)/g;
// メールアドレス
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
// 郵便番号（住所の手がかり）
const POSTAL = /〒|(?<!\d)\d{3}-\d{4}(?!\d)/;

function looksPersonal(text) {
  // 全角数字は半角にしてから調べる
  const t = text.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  const phoneLike = (t.match(PHONE) || []).some((m) => m.replace(/\D/g, "").length >= 10);
  return phoneLike || EMAIL.test(t) || POSTAL.test(t);
}

// form: { word, reading, meaning, example, scene }
// words: 今ある単語のリスト、editingId: 編集中の ID（新規なら null）
// 戻り値: { 項目名: エラー文 }（空ならOK）
export function validateWord(form, words, editingId = null) {
  const errors = {};
  const word = form.word.trim();
  const reading = form.reading.trim();
  const meaning = form.meaning.trim();
  const example = form.example.trim();

  // 単語
  if (!word) errors.word = "単語を入力してください。";
  else if (word.length > LIMITS.word) errors.word = `単語は${LIMITS.word}文字以内で入力してください。`;
  else if (words.some((w) => w.id !== editingId && w.word === word)) {
    errors.word = "この単語はもう登録されています。";
  }

  // 読み
  if (!reading) errors.reading = "読みを入力してください。";
  else if (reading.length > LIMITS.reading) errors.reading = `読みは${LIMITS.reading}文字以内で入力してください。`;
  else if (!KANA.test(reading)) errors.reading = "読みは、ひらがなかカタカナで入力してください。";

  // 意味
  if (!meaning) errors.meaning = "意味を入力してください。";
  else if (meaning.length > LIMITS.meaning) errors.meaning = `意味は${LIMITS.meaning}文字以内で入力してください。`;

  // 例文（なくてもよい）
  if (example.length > LIMITS.example) errors.example = `例文は${LIMITS.example}文字以内で入力してください。`;

  // 場面
  if (!SCENES.includes(form.scene)) errors.scene = "場面を選んでください。";

  // 個人情報のチェック（全部の項目）
  for (const key of ["word", "reading", "meaning", "example"]) {
    if (!errors[key] && looksPersonal(form[key])) {
      errors[key] = "電話番号・メールアドレス・郵便番号などの個人情報は入力できません。";
    }
  }

  return errors;
}

// 読み込んだ JSON の 1 件が正しい形かどうか
export function isValidImported(item) {
  if (!item || typeof item !== "object") return false;
  const form = {
    word: String(item.word ?? ""),
    reading: String(item.reading ?? ""),
    meaning: String(item.meaning ?? ""),
    example: String(item.example ?? ""),
    scene: SCENES.includes(item.scene) ? item.scene : "その他",
  };
  return Object.keys(validateWord(form, [])).length === 0 ? form : false;
}
