import { tr } from "../lang";
import { Mood, setMood } from "../db/repo";

const FACES: { id: Mood; face: string; label: string }[] = [
  { id: "angoisse", face: "😟", label: tr("angoissé") },
  { id: "pasbien", face: "😔", label: tr("pas bien") },
  { id: "moyen", face: "😐", label: tr("moyen") },
  { id: "bien", face: "🙂", label: tr("bien") },
  { id: "tresbien", face: "😊", label: tr("très bien") },
];

export const isLow = (mood: Mood | null) => mood === "angoisse" || mood === "pasbien";

export default function MoodCard(props: {
  mood: Mood | null;
  onMood: (mood: Mood | null) => void;
  onBreathe: () => void;
  onHelp: () => void;
}) {
  const { mood, onBreathe } = props;

  function choose(id: Mood) {
    const next = mood === id ? null : id;
    props.onMood(next);
    setMood(next);
  }

  return (
    <section className="mood glass">
      <h3>{tr("Comment tu te sens ?")}</h3>
      <p>{tr("Seulement si tu en as envie.")}</p>
      <div className="faces">
        {FACES.map((f) => (
          <button
            key={f.id}
            className={mood === f.id ? "face active" : "face"}
            aria-pressed={mood === f.id}
            onClick={() => choose(f.id)}
          >
            <span aria-hidden="true">{f.face}</span>
            <small>{f.label}</small>
          </button>
        ))}
      </div>
      <button className="soft wide" onClick={onBreathe}>
        {tr("Respirer un moment")}
      </button>
      {isLow(mood) && (
        <p className="offer">
          {tr("C’est d’accord de ne pas aller bien. Un coin plus doux t’attend, si tu veux.")}{" "}
          <button className="quiet" onClick={props.onHelp}>
            {tr("Voir l’Aide")}
          </button>
        </p>
      )}
    </section>
  );
}
