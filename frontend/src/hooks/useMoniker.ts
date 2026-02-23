import { useState, useCallback, useRef } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { toast } from "sonner";
import { adjectives, nouns, chipGradients } from "@/data/words";
import type { Moniker, MonikerToken } from "@/types/moniker";

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeWordToken(exclude: Set<string> = new Set()): Omit<MonikerToken, "id"> {
  const maxAttempts = 50;
  for (let i = 0; i < maxAttempts; i++) {
    const value = Math.random() < 0.45 ? pick(adjectives) : pick(nouns);
    if (!exclude.has(value)) {
      return { value, gradient: pick(chipGradients), locked: false };
    }
  }
  const all = [...adjectives, ...nouns];
  const unused = all.filter((w) => !exclude.has(w));
  if (unused.length > 0) {
    return { value: pick(unused), gradient: pick(chipGradients), locked: false };
  }
  const combo = `${pick(adjectives)}${pick(nouns)}`;
  return { value: combo, gradient: pick(chipGradients), locked: false };
}

function makeNumberToken(exclude: Set<string> = new Set()): Omit<MonikerToken, "id"> {
  const digits = pick([1, 2, 3]);
  const min = digits === 1 ? 0 : 10 ** (digits - 1);
  const max = 10 ** digits - 1;
  let num: string;
  do { num = String(randInt(min, max)); } while (exclude.has(num));
  return { value: num, gradient: pick(chipGradients), locked: false };
}

let nextId = 0;
function uid() {
  return `tok-${++nextId}`;
}

function muid() {
  return `mon-${++nextId}`;
}

export function useMoniker() {
  const [monikers, setMonikers] = useState<Moniker[]>([]);
  const [partsCount, setPartsCount] = useState(2);
  const [monikerCount, setMonikerCount] = useState(1);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const prevShape = useRef({ parts: 0, count: 0 });

  const changePartsCount = useCallback(
    (newParts: number) => {
      // Check locked token count across all monikers
      const maxLocked = monikers.reduce(
        (max, m) => Math.max(max, m.tokens.filter((t) => t.locked).length),
        0
      );
      if (maxLocked > newParts) {
        toast.error(
          `You have ${maxLocked} locked part${maxLocked > 1 ? "s" : ""}. Unlock some or pick ${maxLocked}+ parts.`
        );
        return;
      }
      setPartsCount(newParts);
      // Reshape existing monikers to preserve locked tokens
      if (monikers.length > 0) {
        setMonikers((prev) =>
          prev.map((m) => {
            const locked = m.tokens.filter((t) => t.locked);
            const unlocked = m.tokens.filter((t) => !t.locked);
            if (newParts <= m.tokens.length) {
              // Shrinking: keep all locked, fill remaining slots with existing unlocked
              return {
                ...m,
                tokens: [...locked, ...unlocked.slice(0, newParts - locked.length)],
              };
            }
            // Growing: keep everything, add new tokens for extra slots
            const usedValues = new Set(m.tokens.map((t) => t.value));
            const extraCount = newParts - m.tokens.length;
            const hasNumber = m.tokens.some((t) => /^\d+$/.test(t.value));
            const extras = Array.from({ length: extraCount }, (_, i) => {
              // If numbers on, no existing number, and this is the first extra — make it a number
              const forceNum = includeNumbers && !hasNumber && i === 0;
              const t = forceNum ? makeNumberToken(usedValues) : makeWordToken(usedValues);
              usedValues.add(t.value);
              return { id: uid(), ...t };
            });
            return { ...m, tokens: [...m.tokens, ...extras] };
          })
        );
      }
    },
    [monikers, includeNumbers]
  );

  const generate = useCallback(() => {
    setMonikers((prev) => {
      const countChanged = prev.length !== monikerCount;

      if (countChanged || prev.length === 0) {
        prevShape.current = { parts: partsCount, count: monikerCount };
        return Array.from({ length: monikerCount }, () => {
          const usedValues = new Set<string>();
          const numberSlot = includeNumbers ? Math.floor(Math.random() * partsCount) : -1;
          return {
            id: muid(),
            tokens: Array.from({ length: partsCount }, (_, i) => {
              const t = i === numberSlot
                ? makeNumberToken(partsCount >= 2 ? usedValues : undefined)
                : makeWordToken(partsCount >= 2 ? usedValues : undefined);
              usedValues.add(t.value);
              return { id: uid(), ...t };
            }),
          };
        });
      }

      prevShape.current = { parts: partsCount, count: monikerCount };
      return prev.map((m) => {
        const usedValues = new Set(
          m.tokens.filter((t) => t.locked).map((t) => t.value)
        );
        const lockedHasNumber = m.tokens.some((t) => t.locked && /^\d+$/.test(t.value));
        const unlockedIndices = m.tokens
          .map((t, i) => (t.locked ? -1 : i))
          .filter((i) => i >= 0);
        // Pick one unlocked slot for a guaranteed number (if numbers on and no locked number)
        const forceNumberIdx = includeNumbers && !lockedHasNumber && unlockedIndices.length > 0
          ? unlockedIndices[Math.floor(Math.random() * unlockedIndices.length)]
          : -1;
        return {
          ...m,
          tokens: m.tokens.map((t, i) => {
            if (t.locked) return t;
            const exclude = partsCount >= 2 ? usedValues : undefined;
            const fresh = i === forceNumberIdx
              ? makeNumberToken(exclude)
              : makeWordToken(exclude);
            usedValues.add(fresh.value);
            return { ...t, ...fresh };
          }),
        };
      });
    });
  }, [partsCount, monikerCount, includeNumbers]);

  const toggleLock = useCallback((monikerId: string, tokenId: string) => {
    setMonikers((prev) =>
      prev.map((m) =>
        m.id !== monikerId
          ? m
          : {
              ...m,
              tokens: m.tokens.map((t) =>
                t.id !== tokenId ? t : { ...t, locked: !t.locked }
              ),
            }
      )
    );
  }, []);

  const reorderTokens = useCallback(
    (monikerId: string, oldIndex: number, newIndex: number) => {
      setMonikers((prev) =>
        prev.map((m) =>
          m.id !== monikerId
            ? m
            : { ...m, tokens: arrayMove(m.tokens, oldIndex, newIndex) }
        )
      );
    },
    []
  );

  const formatMoniker = useCallback((tokens: MonikerToken[]) => {
    const parts = tokens.map((t) => t.value);
    return {
      spaced: parts.join(" "),
      pascal: parts.map((p) => /^\d+$/.test(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)).join(""),
      hyphen: parts.join("-"),
      underscore: parts.join("_"),
    };
  }, []);

  const getMonikerString = useCallback((tokens: MonikerToken[]) => {
    return tokens.map((t) => t.value).join(" ");
  }, []);

  const copyFormat = useCallback(
    async (tokens: MonikerToken[], format: "spaced" | "pascal" | "hyphen" | "underscore") => {
      const text = formatMoniker(tokens)[format];
      await navigator.clipboard.writeText(text);
    },
    [formatMoniker]
  );

  const copyMoniker = useCallback(
    async (tokens: MonikerToken[]) => {
      const text = getMonikerString(tokens);
      await navigator.clipboard.writeText(text);
    },
    [getMonikerString]
  );

  const copyAll = useCallback(async () => {
    const data = monikers.map((m) => {
      const f = formatMoniker(m.tokens);
      return {
        moniker: f.spaced,
        pascal: f.pascal,
        hyphen: f.hyphen,
        underscore: f.underscore,
      };
    });
    await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
  }, [monikers, formatMoniker]);

  return {
    monikers,
    partsCount,
    setPartsCount: changePartsCount,
    monikerCount,
    setMonikerCount,
    includeNumbers,
    setIncludeNumbers,
    generate,
    toggleLock,
    reorderTokens,
    formatMoniker,
    copyFormat,
    getMonikerString,
    copyMoniker,
    copyAll,
  };
}
