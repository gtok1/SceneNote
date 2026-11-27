import { useRef } from "react";
import type { FieldValues, UseFormHandleSubmit } from "react-hook-form";

export function useAuthFormSubmit<TValues extends FieldValues>(
  handleSubmit: UseFormHandleSubmit<TValues>,
  submit: (values: TValues, onSettled: () => void) => void
) {
  const pending = useRef(false);

  return handleSubmit((values) => {
    if (pending.current) return;
    pending.current = true;
    submit(values, () => { pending.current = false; });
  });
}
