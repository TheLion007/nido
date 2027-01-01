/** Petite image d’une tâche, choisie d’après les mots du titre. */
const ICONS: [RegExp, string][] = [
  [/vaisselle|assiette|cuisine|repas|manger|dish|cook|meal|plato|cocina|comida|geschirr|küche|kochen|essen\b/, "vaisselle"],
  [/aspir|m[ée]nage|balai|sol\b|poussi|vacuum|clean|broom|floor|dust|limpi|barrer|suelo|staubsaug|putzen|boden/, "aspirateur"],
  [/liti[èe]re|chat\b|litter|\bcat\b|\bgato|arena|katze/, "litiere"],
  [/plante|arros|jardin|fleur|plant|water the|garden|flower|regar|jardín|flor|pflanze|gieß|garten|blume/, "arrosoir"],
  [/bureau|ranger|rangement|table|papier|desk|tidy|paper|ordenar|escritorio|mesa|papel|schreibtisch|aufräum|tisch/, "bureau"],
];

export function taskIcon(title: string): string {
  const text = title.toLowerCase();
  const found = ICONS.find(([words]) => words.test(text));
  return found ? `/images/tache-${found[1]}.png` : "/images/menu-jardin.png";
}
