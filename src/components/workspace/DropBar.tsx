// Docked to the bottom of the screen while a card is held, so "set aside" is always in reach.
export function DropBar({ over, hint }: {
  /** The pointer is on the bar. */
  over: boolean;
  /** What letting go here, or where the card is now, would do. */
  hint: string;
}) {
  return (
    <div
      data-drop="tray"
      data-drop-bar
      className={`no-print fixed inset-x-0 bottom-0 z-40 mb-0 rounded-t-card border-2 border-dashed px-4 py-3 text-center ${
        over ? "on-cream border-ink shadow-card" : "border-desk-line bg-tray text-desk-ink"
      }`}
    >
      <p className="font-medium">Drop here to set aside</p>
      <p className="min-h-5 text-sm">{hint}</p>
    </div>
  );
}
