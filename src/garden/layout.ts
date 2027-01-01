/**
 * Places et tailles réglées décor par décor, pour les cinq fonds livrés (même cadrage 16:9).
 * x = centre, y = pied de l'image, width = largeur : en % du décor.
 * En l'air (y = 26), au loin (y = 44), au milieu (y = 57), devant (y = 74).
 * Tout reste entre le menu et le bord droit (x de 35 à 89), au-dessus du catalogue.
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
    o("papillon-bleu", "Papillon bleu", 43, 26, 4),
    o("nichoir", "Nichoir", 39.5, 44, 3.5),
    o("fontaine", "Fontaine", 49, 44, 7.2),
    o("hamac", "Hamac", 58.5, 44, 9),
    o("parasol", "Parasol", 68, 44, 6.5),
    o("coccinelle", "Coccinelle", 77, 44, 4),
    o("lanterne", "Lanterne", 85.5, 44, 3.7),
    o("tournesols", "Tournesols", 37, 57, 5.7),
    o("arrosoir-fleuri", "Arrosoir fleuri", 55, 57, 7.4),
    o("tortue", "Tortue", 72, 57, 6.5),
    o("bain-oiseaux", "Bain d’oiseaux", 85, 57, 7.2),
    o("champignons", "Champignons", 57.5, 74, 8.8),
    o("banc", "Banc", 67, 74, 8.8),
    o("panier-de-fraises", "Fraises", 76.5, 74, 5.5),
    o("brouette", "Brouette", 85, 74, 8.8),
  ],
  printemps: [
    rose,
    o("abeille", "Abeille", 43, 26, 4),
    o("cerf-volant", "Cerf-volant", 80, 26, 2.9),
    o("cerisier-en-pot", "Cerisier en pot", 39.5, 44, 5.3),
    o("ruche", "Ruche", 49, 44, 7.2),
    o("balancoire", "Balançoire", 58.5, 44, 7.2),
    o("papillons", "Papillons", 68, 44, 6.1),
    o("mouton", "Mouton", 77, 44, 6.9),
    o("lapin", "Lapin", 85.5, 44, 4.5),
    o("tulipes", "Tulipes", 37, 57, 7.1),
    o("nid-d-oeufs", "Nid d’œufs", 56, 57, 6.5),
    o("jardiniere", "Jardinière", 76, 57, 7.4),
    o("panier-pique-nique", "Pique-nique", 57.5, 74, 8.8),
    o("petit-pont", "Petit pont", 67, 74, 8.8),
    o("canetons", "Canetons", 76.5, 74, 8.8),
    o("mare-aux-canards", "Mare aux canards", 85, 74, 8.8),
  ],
  automne: [
    rose,
    o("feuilles-qui-volent", "Feuilles qui volent", 43, 26, 5),
    o("epouvantail", "Épouvantail", 39.5, 44, 6.4),
    o("hibou", "Hibou", 49, 44, 7.2),
    o("renard", "Renard", 58.5, 44, 6.7),
    o("banc-d-automne", "Banc d’automne", 68, 44, 7.2),
    o("ecureuil", "Écureuil", 77, 44, 5.8),
    o("tonneau", "Tonneau", 85.5, 44, 5.9),
    o("champignons-rouges", "Champignons rouges", 37, 57, 7.4),
    o("lanterne-citrouille", "Lanterne citrouille", 55, 57, 7.1),
    o("panier-de-pommes", "Panier de pommes", 72, 57, 6.5),
    o("herisson", "Hérisson", 85, 57, 7),
    o("tas-de-feuilles", "Tas de feuilles", 57.5, 74, 8.8),
    o("citrouilles", "Citrouilles", 67, 74, 8.8),
    o("panier-de-noisettes", "Noisettes", 76.5, 74, 7),
    o("brouette-de-courges", "Brouette de courges", 85, 74, 8.8),
  ],
  hiver: [
    rose,
    o("flocons", "Flocons", 43, 26, 5),
    o("sapin-decore", "Sapin décoré", 39.5, 44, 4.8),
    o("cabane-oiseaux", "Cabane à oiseaux", 49, 44, 3.4),
    o("igloo", "Igloo", 58.5, 44, 7.2),
    o("bonhomme-de-neige", "Bonhomme de neige", 68, 44, 5.6),
    o("renne", "Renne", 77, 44, 5.3),
    o("petits-sapins", "Petits sapins", 85.5, 44, 7.2),
    o("lanterne-rouge", "Lanterne rouge", 37, 57, 5.5),
    o("ourson-polaire", "Ourson polaire", 55, 57, 7.4),
    o("chocolat-chaud", "Chocolat chaud", 72, 57, 4),
    o("pingouin", "Pingouin", 85, 57, 5.3),
    o("cadeaux", "Cadeaux", 57.5, 74, 8.8),
    o("ours-polaire", "Ours polaire", 67, 74, 8.8),
    o("phoque", "Phoque", 76.5, 74, 7.5),
    o("luge", "Luge", 85, 74, 8.8),
  ],
  japonais: [
    rose,
    o("cerisier-japonais", "Cerisier", 39.5, 44, 7.1),
    o("bambous", "Bambous", 49, 44, 5.4),
    o("torii", "Torii", 58.5, 44, 7.2),
    o("grue", "Grue", 68, 44, 6.7),
    o("carillon", "Carillon", 77, 44, 5.7),
    o("lanterne-de-papier", "Lanterne de papier", 85.5, 44, 5.3),
    o("lanterne-de-pierre", "Lanterne de pierre", 37, 57, 3.9),
    o("chat-porte-bonheur", "Chat porte-bonheur", 47, 57, 5.3),
    o("ombrelle", "Ombrelle", 59, 57, 5.7),
    o("grenouille", "Grenouille", 72, 57, 5),
    o("bonsai", "Bonsaï", 84, 57, 7.4),
    o("petit-pont-rouge", "Petit pont rouge", 57.5, 74, 8.8),
    o("panda", "Panda", 67, 74, 8.5),
    o("service-a-the", "Service à thé", 76.5, 74, 7.5),
    o("bassin-koi", "Bassin des carpes", 85, 74, 8.8),
  ],
};
