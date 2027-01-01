import { useEffect, useState } from "react";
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

  return (
    <div className="today">
      <header>
        <h1>Aujourd’hui</h1>
        <p>Voici ce que tu as choisi pour aujourd’hui.</p>
      </header>
      <p className="speech glass">
        {notes.length ? `Pour aujourd’hui, tu avais noté : ${notes.join(", ")}.` : "Tu commences par quoi ?"}
      </p>
      <div className="column">
        <Tasks />
        <ProjectTimer onYouTube={props.onYouTube} />
      </div>
      <div className="bottom">
        <Water />
        <MoodCard mood={props.mood} onMood={props.onMood} onBreathe={props.onBreathe} onHelp={props.onHelp} />
      </div>
    </div>
  );
}
