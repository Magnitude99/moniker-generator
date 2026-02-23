import { useEffect, useCallback, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Controls } from "@/components/Controls";
import { MonikerCard } from "@/components/MonikerCard";
import { useMoniker } from "@/hooks/useMoniker";

function App() {
  const {
    monikers,
    partsCount,
    setPartsCount,
    monikerCount,
    setMonikerCount,
    includeNumbers,
    setIncludeNumbers,
    generate,
    toggleLock,
    reorderTokens,
    formatMoniker,
    copyFormat,
    copyAll,
  } = useMoniker();

  const [shuffling, setShuffling] = useState(false);

  const handleGenerate = useCallback(() => {
    generate();
    setShuffling(true);
    setTimeout(() => setShuffling(false), 220);
  }, [generate]);

  const handleCopyAll = useCallback(async () => {
    if (monikers.length === 0) {
      toast.error("Nothing to copy yet");
      return;
    }
    try {
      await copyAll();
      toast.success("Copied all!");
    } catch {
      toast.error("Copy failed");
    }
  }, [monikers, copyAll]);

  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Enter") handleGenerate();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [handleGenerate]);

  return (
    <div className="w-[min(980px,calc(100vw-32px))] py-7 px-7">
      <header className="flex flex-wrap gap-4 items-baseline justify-between mb-4">
        <div>
          <h1 className="m-0 text-[clamp(24px,3.8vw,42px)] leading-tight tracking-tight">
            Moniker Generator
          </h1>
          <p className="text-[14px] text-white/70 mt-1.5 mb-0">
            Pick 1-5 parts. Click a word to lock it. Drag to reorder. Generate
            to reshuffle only unlocked parts.
          </p>
        </div>
      </header>

      <Controls
        partsCount={partsCount}
        setPartsCount={setPartsCount}
        monikerCount={monikerCount}
        setMonikerCount={setMonikerCount}
        includeNumbers={includeNumbers}
        setIncludeNumbers={setIncludeNumbers}
        onGenerate={handleGenerate}
        onCopyAll={handleCopyAll}
      />

      <div className="mt-4 grid gap-3.5">
        {monikers.map((moniker) => (
          <MonikerCard
            key={moniker.id}
            moniker={moniker}
            onToggleLock={(tokenId) => toggleLock(moniker.id, tokenId)}
            onReorder={(oldIdx, newIdx) =>
              reorderTokens(moniker.id, oldIdx, newIdx)
            }
            formatMoniker={formatMoniker}
            copyFormat={copyFormat}
            shuffling={shuffling}
          />
        ))}
      </div>

      <Toaster position="bottom-center" />
    </div>
  );
}

export default App;
