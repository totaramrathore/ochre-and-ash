export function inputClass() {
  return "w-full rounded-xl border border-border bg-surface-raised px-4 py-2.5 text-sm outline-none focus:border-brass-dark";
}

// Turns the API's { details: [{ path, message }] } validation payload into a
// { fieldName: message } map the forms can render inline.
export function fieldErrorsFrom(err) {
  const byField = {};
  (err.details || []).forEach((d) => {
    byField[d.path] = d.message;
  });
  return byField;
}
