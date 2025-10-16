export const patterns = {
  description: /^\S(?:.*\S)?$/,
  // currency: allow optional leading -, digits, optional decimal with up to 2 places
  amount: /^-?\d{1,7}(?:\.\d{1,2})?$/,
  date: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
  category: /^[A-Za-z]+(?:[ \-][A-Za-z]+)*$/,
  duplicateWord: /\b(\w+)\s+\1\b/i,
};

export function validate(txn) {
  const errs = [];
  if (!patterns.description.test(txn.description)) errs.push("description");
  if (!patterns.amount.test(String(txn.amount))) errs.push("amount");
  if (!patterns.date.test(txn.date)) errs.push("date");
  if (!patterns.category.test(txn.category)) errs.push("category");
  if (patterns.duplicateWord.test(txn.description)) errs.push("duplicate-word");
  return { ok: errs.length === 0, errors: errs };
}
