import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { MonikerToken } from "@/types/moniker";

interface WordChipProps {
  token: MonikerToken;
  onToggleLock: () => void;
  shuffling: boolean;
}

export function WordChip({ token, onToggleLock, shuffling }: WordChipProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: token.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: token.gradient,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <span
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        onToggleLock();
      }}
      className={`chip ${token.locked ? "locked" : ""} ${shuffling && !token.locked ? "shuffle" : ""}`}
    >
      {token.value}
      <span className="lock-icon">🔒</span>
    </span>
  );
}
