import type { FieldRenderProps } from "@cleverbrush/react-form";

export const renderers: Record<
  string,
  (props: FieldRenderProps) => React.ReactNode
> = {
  string: ({
    value,
    onChange,
    onBlur,
    error,
    touched,
    label,
    name,
    fieldProps,
  }: FieldRenderProps) => (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-zinc-300">
          {label}
        </label>
      )}
      <input
        id={name}
        type="text"
        name={name}
        value={(value as string) ?? ""}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        {...(fieldProps as Record<string, unknown>)}
      />
      {touched && error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  ),

  "string:password": ({
    value,
    onChange,
    onBlur,
    error,
    touched,
    label,
    name,
    fieldProps,
  }: FieldRenderProps) => (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-zinc-300">
          {label}
        </label>
      )}
      <input
        id={name}
        type="password"
        name={name}
        value={(value as string) ?? ""}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        {...(fieldProps as Record<string, unknown>)}
      />
      {touched && error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  ),

  number: ({
    value,
    onChange,
    onBlur,
    error,
    touched,
    label,
    name,
    fieldProps,
  }: FieldRenderProps) => (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-zinc-300">
          {label}
        </label>
      )}
      <input
        id={name}
        type="number"
        name={name}
        value={(value as number) ?? ""}
        onChange={(e) => onChange(Number(e.target.value))}
        onBlur={onBlur}
        className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        {...(fieldProps as Record<string, unknown>)}
      />
      {touched && error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  ),
};
