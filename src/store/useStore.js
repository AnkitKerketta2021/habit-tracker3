import { useEffect, useRef, useState } from "react";
import { DEFAULT_TRACKERS } from "../config/trackers";
import { api } from "../utils/api";

export function useStore() {
  const [state, setState] = useState(null);
  const [status, setStatus] = useState("Loading your data…");
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    api("state")
      .then((data) => {
        const stored = (data.trackers ?? DEFAULT_TRACKERS).filter(
          (t) => t.id !== "relationship",
        );
        const merged = stored.map((t) => {
          const base = DEFAULT_TRACKERS.find(
            (d) => d.id === t.id && d.kind === "log",
          );
          return base ? { ...base, extra: t.extra } : t;
        });
        setState({
          theme: "light",
          accent: "",
          ...data.settings,
          trackers: [
            ...merged,
            ...DEFAULT_TRACKERS.filter(
              (d) => !merged.some((t) => t.id === d.id),
            ),
          ],
          entries: data.entries ?? {},
        });
        setStatus("All changes saved");
      })
      .catch(() =>
        setStatus(
          'Cannot reach the server. Start it with "npm run dev", then reload.',
        ),
      );
  }, []);

  // Saves run one at a time, so an older write never lands after a newer one.
  const save = (name, value) => {
    if (value === undefined) return;
    queue.current = queue.current
      .then(() => api(name, "PUT", value))
      .then(() => setStatus("All changes saved"))
      .catch(() =>
        setStatus("Save failed. Check the server and back up your data."),
      );
  };

  useEffect(() => save("trackers", state?.trackers), [state?.trackers]);
  useEffect(() => save("entries", state?.entries), [state?.entries]);
  useEffect(() => {
    if (!state) return;
    const root = document.documentElement;
    root.dataset.theme = state.theme;
    if (state.accent) root.style.setProperty("--accent", state.accent);
    else root.style.removeProperty("--accent");
    save("settings", { theme: state.theme, accent: state.accent });
  }, [state?.theme, state?.accent]);

  const update = (patch) =>
    setState((s) => ({
      ...s,
      ...(typeof patch === "function" ? patch(s) : patch),
    }));
  return [state, update, status];
}
