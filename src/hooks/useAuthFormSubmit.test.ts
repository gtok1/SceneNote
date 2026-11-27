import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement, type ReactElement } from "react";
import { useForm } from "react-hook-form";

import { useAuthFormSubmit } from "./useAuthFormSubmit";

const { renderToStaticMarkup } = createRequire(import.meta.url)("react-dom/server") as {
  renderToStaticMarkup(element: ReactElement): string;
};

test("an authentication form submits once while pending and accepts a retry after settlement", async () => {
  const submitted: string[] = [];
  const form: { submit: () => Promise<void>; settle: () => void } = {
    submit: async () => { throw new Error("Form has not rendered"); },
    settle: () => { throw new Error("No pending request"); }
  };

  function Form() {
    const { handleSubmit } = useForm({ defaultValues: { email: "fixture@example.invalid" } });
    form.submit = useAuthFormSubmit(handleSubmit, (values, onSettled) => {
      submitted.push(values.email);
      form.settle = onSettled;
    });
    return null;
  }

  renderToStaticMarkup(createElement(Form));
  await Promise.all([form.submit(), form.submit()]);
  assert.deepEqual(submitted, ["fixture@example.invalid"]);

  form.settle();
  await form.submit();
  assert.deepEqual(submitted, ["fixture@example.invalid", "fixture@example.invalid"]);
});
