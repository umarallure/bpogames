import { btnPrimary, field } from "./parts";

/** The admin picks which centre's league they are looking at. A plain GET form, so no script is needed. */
export function LeaguePicker({ leagues, current, label, extra }: { leagues: { id: string; label: string }[]; current?: string; label: string; extra?: Record<string, string> }) {
  return (
    <form method="get" className="mb-6 flex flex-wrap items-end gap-3">
      {Object.entries(extra ?? {}).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label className="min-w-0 flex-1 font-bold text-navy">
        {label}
        <select name="league" defaultValue={current} className={field}>
          {leagues.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
      </label>
      <button className={btnPrimary}>OK</button>
    </form>
  );
}
