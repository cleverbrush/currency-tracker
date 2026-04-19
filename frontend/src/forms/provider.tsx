import { FormSystemProvider } from "@cleverbrush/react-form";
import type { ReactNode } from "react";
import { renderers } from "./renderers.js";

export function FormProvider({ children }: { children: ReactNode }) {
  return (
    <FormSystemProvider renderers={renderers}>{children}</FormSystemProvider>
  );
}
