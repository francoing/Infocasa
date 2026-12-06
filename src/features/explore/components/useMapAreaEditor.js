import { useCallback, useEffect, useState } from "react";
import { makePolygon } from "./noaTerritory.helpers";

const noEditor = { mode: null, points: [] };

export function useMapAreaEditor({ save, active, onAreaChange }) {
  const [editor, setEditor] = useState(noEditor);
  const { isPending, mutate, reset } = save;
  const cancel = useCallback(() => { reset(); setEditor(noEditor); }, [reset]);
  const start = (mode, points = []) => { reset(); setEditor({ mode, points }); };
  const add = useCallback((point) => setEditor(({ mode, points }) => ({
    mode, points: points.length < 256 ? [...points, point] : points,
  })), []);
  const trace = useCallback((points) => {
    if (points.length > 2) setEditor({ mode: "edit", points });
  }, []);
  const move = useCallback((index, point) => setEditor(({ mode, points }) => ({
    mode, points: points.map((previous, currentIndex) => currentIndex === index ? point : previous),
  })), []);

  useEffect(() => {
    const escape = (event) => {
      if (event.key === "Escape" && editor.mode && !isPending) cancel();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [editor.mode, isPending, cancel]);

  const apply = () => {
    const geometry = makePolygon(editor.points);
    if (!geometry || isPending) return;
    mutate(geometry, { onSuccess: ({ token }) => { setEditor(noEditor); onAreaChange(token); } });
  };

  return {
    editor, add, trace, move, start, cancel, apply,
    edit: () => start("edit", active),
    undo: () => setEditor(({ mode, points }) => ({ mode, points: points.slice(0, -1) })),
  };
}
