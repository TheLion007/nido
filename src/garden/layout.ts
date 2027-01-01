/**
 * Places et tailles réglées décor par décor, pour les cinq fonds livrés (même cadrage 16:9).
 * x = centre, y = pied de l'image, width = largeur : en % du décor.
 * Rangée du fond (y ≈ 56) pour les objets hauts, rangée de devant (y ≈ 74) pour les objets bas.
 * Rien ne passe sous le menu (x < 21) ni sous le catalogue (y > 74), et rien ne se chevauche.
 */
export interface Placement {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
}

const o = (id: string, label: string, x: number, y: number, width: number): Placement => ({ id, label, x, y, width });
const rose = o("rose-blanche", "Rose blanche", 33, 73, 5);

export const LAYOUT: Record<string, Placement[]> = {
  ete: [
    rose,
    o("nichoir", "Nichoir", 37, 56, 5.6),
    o("tournesols", "Tournesols", 52, 55, 9),
    o("bain-oiseaux", "Bain d’oiseaux", 67, 56, 9),
    o("lanterne", "Lanterne", 78.5, 56, 5.8),
    o("champignons", "Champignons", 57, 74, 9),
    o("banc", "Banc", 70, 73, 11),
    o("brouette", "Brouette", 84, 74, 11),
  ],
  printemps: [
    rose,
    o("cerisier-en-pot", "Cerisier en pot", 37, 56, 8.5),
    o("ruche", "Ruche", 52, 55, 9),
    o("papillons", "Papillons", 67, 55, 8.5),
    o("tulipes", "Tulipes", 78.5, 56, 9),
    o("panier-pique-nique", "Pique-nique", 57, 74, 10),
    o("petit-pont", "Petit pont", 70, 73, 11),
    o("mare-aux-canards", "Mare aux canards", 84, 74, 11),
  ],
  automne: [
    rose,
    o("epouvantail", "Épouvantail", 37, 56, 9.5),
    o("banc-d-automne", "Banc d’automne", 52, 55, 10.5),
    o("tas-de-feuilles", "Tas de feuilles", 67, 56, 10),
    o("champignons-rouges", "Champignons rouges", 78.5, 56, 9.5),
    o("panier-de-pommes", "Panier de pommes", 57, 74, 9),
    o("citrouilles", "Citrouilles", 70, 73, 11),
    o("herisson", "Hérisson", 84, 74, 10),
  ],
  hiver: [
    rose,
    o("sapin-decore", "Sapin décoré", 37, 56, 7.6),
    o("cabane-oiseaux", "Cabane à oiseaux", 52, 55, 5.4),
    o("bonhomme-de-neige", "Bonhomme de neige", 67, 56, 8.5),
    o("lanterne-rouge", "Lanterne rouge", 78.5, 56, 8),
    o("cadeaux", "Cadeaux", 57, 74, 10),
    o("pingouin", "Pingouin", 70, 73, 6.3),
    o("luge", "Luge", 84, 74, 11),
  ],
  japonais: [
    rose,
    o("bambous", "Bambous", 37, 56, 8.5),
    o("torii", "Torii", 52, 55, 10.5),
    o("lanterne-de-pierre", "Lanterne de pierre", 67, 56, 6.5),
    o("ombrelle", "Ombrelle", 78.5, 56, 9),
    o("bonsai", "Bonsaï", 57, 74, 9),
    o("petit-pont-rouge", "Petit pont rouge", 70, 73, 11),
    o("bassin-koi", "Bassin des carpes", 84, 74, 11),
  ],
};
