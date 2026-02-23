import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PartsSelect } from "@/components/PartsSelect";
import { CountSelect } from "@/components/CountSelect";

interface ControlsProps {
  partsCount: number;
  setPartsCount: (n: number) => void;
  monikerCount: number;
  setMonikerCount: (n: number) => void;
  includeNumbers: boolean;
  setIncludeNumbers: (v: boolean) => void;
  onGenerate: () => void;
  onCopyAll: () => void;
}

export function Controls({
  partsCount,
  setPartsCount,
  monikerCount,
  setMonikerCount,
  includeNumbers,
  setIncludeNumbers,
  onGenerate,
  onCopyAll,
}: ControlsProps) {
  return (
    <Card className="glass p-4 border-white/12">
      <div className="controls">
        <div className="controls-options">
          <PartsSelect value={partsCount} onChange={setPartsCount} />
          <CountSelect value={monikerCount} onChange={setMonikerCount} />

          <div className="flex items-center gap-2 self-end h-10">
            <Switch
              id="include-numbers"
              checked={includeNumbers}
              onCheckedChange={setIncludeNumbers}
            />
            <label
              htmlFor="include-numbers"
              className="text-[13px] text-white/70 cursor-pointer select-none"
            >
              123
            </label>
          </div>
        </div>

        <div className="controls-actions">
          <Button
            onClick={onGenerate}
            className="btn-primary-gradient h-10 text-[15px] font-bold"
          >
            Generate
          </Button>
          <Button
            variant="outline"
            onClick={onCopyAll}
            className="h-10 text-[15px] bg-white/8 border-white/18 text-white hover:bg-white/12"
          >
            {monikerCount > 1 ? "Copy All" : "Copy"}
          </Button>
        </div>
      </div>
      <p className="text-[13px] text-white/70 mt-3">
        Tip: Click a word chip to lock/unlock it. Locked words persist when you
        regenerate. Drag to reorder.
      </p>
    </Card>
  );
}
