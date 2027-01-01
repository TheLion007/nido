/** Petite image d’une tâche, choisie d’après les mots du titre. */
const ICONS: [RegExp, string][] = [
  [/vaisselle|assiette|cuisine|repas|manger/, "vaisselle"],
  [/aspir|m[ée]nage|balai|sol\b|poussi/, "aspirateur"],
  [/liti[èe]re|chat/, "litiere"],
  [/plante|arros|jardin|fleur/, "arrosoir"],
  [/bureau|ranger|rangement|table|papier/, "bureau"],
];

export function taskIcon(title: string): string {
  const text = title.toLowerCase();
  const found = ICONS.find(([words]) => words.test(text));
  return found ? `/images/tache-${found[1]}.png` : "/images/menu-jardin.png";
}
