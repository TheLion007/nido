import { tr } from "../lang";
import { ReactNode, useEffect, useState } from "react";
import Movable from "../components/Movable";
import WidgetPanel from "../components/WidgetPanel";
import { homeDefaults, WidgetId, WIDGETS } from "../prefs";
import { useLayout } from "../useLayout";
import { appointments, Mood, reminders, today } from "../db/repo";
import MoodCard from "../components/Mood";
import ProjectTimer from "../components/ProjectTimer";
import Tasks from "../components/Tasks";
import Water from "../components/Water";

export default function Today(props: {
  mood: Mood | null;
  onMood: (mood: Mood | null) => void;
  onBreathe: () => void;
  onHelp: () => void;
  onYouTube: () => void;
}) {
  // Ce que tu as noté pour aujourd’hui, dit doucement.
  const [notes, setNotes] = useState<string[]>([]);
  useEffect(() => {
    (async () => {
      const meetings = (await appointments()).filter((a) => a.day === today()).map((a) => a.title);
      const kept = (await reminders(today())).map((r) => r.text);
      setNotes([...meetings, ...kept]);
    })();
  }, []);

  const { layout: home, update, change, reset } = useLayout("home_widgets", homeDefaults);
  const [panel, setPanel] = useState(false);
  if (!home) return null;

  const toggle = (id: WidgetId) =>
    update((old) => ({
      ...old,
      hidden: old.hidden.includes(id) ? old.hidden.filter((h) => h !== id) : [...old.hidden, id],
    }));

  const widgets: Record<WidgetId, ReactNode> = {
    speech: (
      <p className="speech glass">
        {notes.length ? tr("Pour aujourd’hui, tu avais noté : {x}.", { x: notes.join(", ") }) : tr("Tu commences par quoi ?")}
      </p>
    ),
    tasks: <Tasks />,
    timer: <ProjectTimer onYouTube={props.onYouTube} />,
    water: <Water />,
    mood: <MoodCard mood={props.mood} onMood={props.onMood} onBreathe={props.onBreathe} onHelp={props.onHelp} />,
  };

  return (
    <div className="today">
      <header>
        <h1>{tr("Aujourd’hui")}</h1>
        <p>{tr("Voici ce que tu as choisi pour aujourd’hui.")}</p>
        <button className="soft" aria-expanded={panel} onClick={() => setPanel(!panel)}>
          {tr("Mes widgets")}
        </button>
      </header>
      {panel && (
        <WidgetPanel
          home={home}
          onToggle={toggle}
          onReset={reset}
          onClose={() => setPanel(false)}
        />
      )}
      {WIDGETS.filter((w) => !home.hidden.includes(w.id)).map((w) => (
        <Movable
          key={w.id}
          id={w.id}
          label={w.label}
          place={home.places[w.id]}
          size={home.sizes[w.id]}
          onChange={change(w.id)}
        >
          {widgets[w.id]}
        </Movable>
      ))}
    </div>
  );
}
