import { tr } from "../lang";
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
const rose = o("rose-blanche", tr("Rose blanche"), 33, 73, 5);

export const LAYOUT: Record<string, Placement[]> = {
  ete: [
    rose,
    o("papillon-bleu", tr("Papillon bleu"), 43, 26, 4),
    o("nichoir", tr("Nichoir"), 39.5, 44, 3.5),
    o("fontaine", tr("Fontaine"), 49, 44, 7.2),
    o("hamac", tr("Hamac"), 58.5, 44, 9),
    o("parasol", tr("Parasol"), 68, 44, 6.5),
    o("coccinelle", tr("Coccinelle"), 77, 44, 4),
    o("lanterne", tr("Lanterne"), 85.5, 44, 3.7),
    o("tournesols", tr("Tournesols"), 37, 57, 5.7),
    o("arrosoir-fleuri", tr("Arrosoir fleuri"), 55, 57, 7.4),
    o("tortue", tr("Tortue"), 72, 57, 6.5),
    o("bain-oiseaux", tr("Bain d’oiseaux"), 85, 57, 7.2),
    o("champignons", tr("Champignons"), 57.5, 74, 8.8),
    o("banc", tr("Banc"), 67, 74, 8.8),
    o("panier-de-fraises", tr("Fraises"), 76.5, 74, 5.5),
    o("brouette", tr("Brouette"), 85, 74, 8.8),
  ],
  printemps: [
    rose,
    o("abeille", tr("Abeille"), 43, 26, 4),
    o("cerf-volant", tr("Cerf-volant"), 80, 26, 2.9),
    o("cerisier-en-pot", tr("Cerisier en pot"), 39.5, 44, 5.3),
    o("ruche", tr("Ruche"), 49, 44, 7.2),
    o("balancoire", tr("Balançoire"), 58.5, 44, 7.2),
    o("papillons", tr("Papillons"), 68, 44, 6.1),
    o("mouton", tr("Mouton"), 77, 44, 6.9),
    o("lapin", tr("Lapin"), 85.5, 44, 4.5),
    o("tulipes", tr("Tulipes"), 37, 57, 7.1),
    o("nid-d-oeufs", tr("Nid d’œufs"), 56, 57, 6.5),
    o("jardiniere", tr("Jardinière"), 76, 57, 7.4),
    o("panier-pique-nique", tr("Pique-nique"), 57.5, 74, 8.8),
    o("petit-pont", tr("Petit pont"), 67, 74, 8.8),
    o("canetons", tr("Canetons"), 76.5, 74, 8.8),
    o("mare-aux-canards", tr("Mare aux canards"), 85, 74, 8.8),
  ],
  automne: [
    rose,
    o("feuilles-qui-volent", tr("Feuilles qui volent"), 43, 26, 5),
    o("epouvantail", tr("Épouvantail"), 39.5, 44, 6.4),
    o("hibou", tr("Hibou"), 49, 44, 7.2),
    o("renard", tr("Renard"), 58.5, 44, 6.7),
    o("banc-d-automne", tr("Banc d’automne"), 68, 44, 7.2),
    o("ecureuil", tr("Écureuil"), 77, 44, 5.8),
    o("tonneau", tr("Tonneau"), 85.5, 44, 5.9),
    o("champignons-rouges", tr("Champignons rouges"), 37, 57, 7.4),
    o("lanterne-citrouille", tr("Lanterne citrouille"), 55, 57, 7.1),
    o("panier-de-pommes", tr("Panier de pommes"), 72, 57, 6.5),
    o("herisson", tr("Hérisson"), 85, 57, 7),
    o("tas-de-feuilles", tr("Tas de feuilles"), 57.5, 74, 8.8),
    o("citrouilles", tr("Citrouilles"), 67, 74, 8.8),
    o("panier-de-noisettes", tr("Noisettes"), 76.5, 74, 7),
    o("brouette-de-courges", tr("Brouette de courges"), 85, 74, 8.8),
  ],
  hiver: [
    rose,
    o("flocons", tr("Flocons"), 43, 26, 5),
    o("sapin-decore", tr("Sapin décoré"), 39.5, 44, 4.8),
    o("cabane-oiseaux", tr("Cabane à oiseaux"), 49, 44, 3.4),
    o("igloo", tr("Igloo"), 58.5, 44, 7.2),
    o("bonhomme-de-neige", tr("Bonhomme de neige"), 68, 44, 5.6),
    o("renne", tr("Renne"), 77, 44, 5.3),
    o("petits-sapins", tr("Petits sapins"), 85.5, 44, 7.2),
    o("lanterne-rouge", tr("Lanterne rouge"), 37, 57, 5.5),
    o("ourson-polaire", tr("Ourson polaire"), 55, 57, 7.4),
    o("chocolat-chaud", tr("Chocolat chaud"), 72, 57, 4),
    o("pingouin", tr("Pingouin"), 85, 57, 5.3),
    o("cadeaux", tr("Cadeaux"), 57.5, 74, 8.8),
    o("ours-polaire", tr("Ours polaire"), 67, 74, 8.8),
    o("phoque", tr("Phoque"), 76.5, 74, 7.5),
    o("luge", tr("Luge"), 85, 74, 8.8),
  ],
  japonais: [
    rose,
    o("cerisier-japonais", tr("Cerisier"), 39.5, 44, 7.1),
    o("bambous", tr("Bambous"), 49, 44, 5.4),
    o("torii", tr("Torii"), 58.5, 44, 7.2),
    o("grue", tr("Grue"), 68, 44, 6.7),
    o("carillon", tr("Carillon"), 77, 44, 5.7),
    o("lanterne-de-papier", tr("Lanterne de papier"), 85.5, 44, 5.3),
    o("lanterne-de-pierre", tr("Lanterne de pierre"), 37, 57, 3.9),
    o("chat-porte-bonheur", tr("Chat porte-bonheur"), 47, 57, 5.3),
    o("ombrelle", tr("Ombrelle"), 59, 57, 5.7),
    o("grenouille", tr("Grenouille"), 72, 57, 5),
    o("bonsai", tr("Bonsaï"), 84, 57, 7.4),
    o("petit-pont-rouge", tr("Petit pont rouge"), 57.5, 74, 8.8),
    o("panda", tr("Panda"), 67, 74, 8.5),
    o("service-a-the", tr("Service à thé"), 76.5, 74, 7.5),
    o("bassin-koi", tr("Bassin des carpes"), 85, 74, 8.8),
  ],
};
