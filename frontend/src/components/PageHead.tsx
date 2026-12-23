import { FlagStripe } from "./Flag";

export function PageHead({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div data-reveal className="mb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          {desc && <p className="mt-1 max-w-xl text-sm text-thai-blue/70">{desc}</p>}
        </div>
        {action}
      </div>
      <FlagStripe className="mt-4 h-1.5 w-24" />
    </div>
  );
}
