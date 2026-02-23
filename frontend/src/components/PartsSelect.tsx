import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PartsSelectProps {
  value: number;
  onChange: (n: number) => void;
}

export function PartsSelect({ value, onChange }: PartsSelectProps) {
  return (
    <div>
      <label className="text-[13px] text-white/70 mb-1.5 block">
        Parts (1 to 5)
      </label>
      <Select
        value={String(value)}
        onValueChange={(v) => onChange(Number(v))}
      >
        <SelectTrigger className="w-full bg-white/8 border-white/18 text-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[1, 2, 3, 4, 5].map((n) => (
            <SelectItem key={n} value={String(n)}>
              {n}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
