import { useRef } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { WordChip } from "@/components/WordChip";
import { useSparkle } from "@/hooks/useSparkle";
import type { Moniker, MonikerToken } from "@/types/moniker";

type FormatKey = "spaced" | "pascal" | "hyphen" | "underscore";

interface MonikerCardProps {
  moniker: Moniker;
  onToggleLock: (tokenId: string) => void;
  onReorder: (oldIndex: number, newIndex: number) => void;
  formatMoniker: (tokens: MonikerToken[]) => Record<FormatKey, string>;
  copyFormat: (tokens: MonikerToken[], format: FormatKey) => Promise<void>;
  shuffling: boolean;
}

export function MonikerCard({
  moniker,
  onToggleLock,
  onReorder,
  formatMoniker,
  copyFormat,
  shuffling,
}: MonikerCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sparkle = useSparkle();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = moniker.tokens.findIndex((t) => t.id === active.id);
    const newIndex = moniker.tokens.findIndex((t) => t.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onReorder(oldIndex, newIndex);
    }
  }

  async function handleCopyFormat(format: FormatKey) {
    try {
      await copyFormat(moniker.tokens, format);
      toast.success("Copied!");
      if (cardRef.current) sparkle(cardRef.current);
    } catch {
      toast.error("Copy failed");
    }
  }

  const formats = formatMoniker(moniker.tokens);
  const formatEntries: { key: FormatKey; value: string }[] = [
    { key: "spaced", value: formats.spaced },
    { key: "pascal", value: formats.pascal },
    { key: "hyphen", value: formats.hyphen },
    { key: "underscore", value: formats.underscore },
  ];

  return (
    <Card ref={cardRef} className="glass moniker-card">
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <SortableContext
          items={moniker.tokens.map((t) => t.id)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="chips">
            {moniker.tokens.map((token) => (
              <WordChip
                key={token.id}
                token={token}
                onToggleLock={() => onToggleLock(token.id)}
                shuffling={shuffling}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <div className="format-row">
        {formatEntries.map(({ key, value }) => (
          <div key={key} className="mono-line flex items-center gap-2">
            <span
              className="flex-1 truncate"
              onClick={() => handleCopyFormat(key)}
            >
              {value}
            </span>
            <button
              onClick={() => handleCopyFormat(key)}
              className="shrink-0 p-1 rounded hover:bg-white/12 text-white/50 hover:text-white transition-colors"
              aria-label={`Copy ${key} format`}
            >
              <Copy size={14} />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}
