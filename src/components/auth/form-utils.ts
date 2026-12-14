import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ActionResult } from "@/lib/utils/action-result";

/** Shows the server's per-field errors under the matching inputs. */
export function showServerErrors<T extends FieldValues>(result: ActionResult | undefined, setError: UseFormSetError<T>) {
  if (!result || result.ok || !result.fieldErrors) return;
  for (const [field, message] of Object.entries(result.fieldErrors)) {
    setError(field as Path<T>, { type: "server", message });
  }
}
