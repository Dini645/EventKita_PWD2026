// Pita lima warna proporsi 1:1:2:1:1 seperti bendera Thailand.
export function FlagStripe({ className = "h-1.5" }: { className?: string }) {
  return (
    <div className={`flex w-full flex-col overflow-hidden ${className}`} aria-hidden>
      <div className="flex-1 bg-thai-red" />
      <div className="flex-1 bg-white" />
      <div className="flex-[2] bg-thai-blue" />
      <div className="flex-1 bg-white" />
      <div className="flex-1 bg-thai-red" />
    </div>
  );
}

export const BANDS = [
  { grow: 1, cls: "bg-thai-red" },
  { grow: 1, cls: "bg-white" },
  { grow: 2, cls: "bg-thai-blue" },
  { grow: 1, cls: "bg-white" },
  { grow: 1, cls: "bg-thai-red" },
];
