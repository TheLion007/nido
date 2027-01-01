# Images à générer pour Nido

Les cinq décors sont déjà livrés avec Nido : rien à générer. Cette liste sert seulement si tu veux
remplacer une image ou en ajouter.

## Jardin et catalogue

### Où les déposer

Dans Nido, page **Jardin**, clique « Mon dossier d'images ». Le dossier s'ouvre :

```text
jardin/decors/ete/          fond + oisillon-nid + chats + ver-de-terre
jardin/decors/ete/objets/   les objets à débloquer
```

Dépose, puis reviens sur Nido : les images apparaissent, sans rien recompiler.
Formats acceptés : png, jpg, webp. Garde les noms exacts.

- **Ajouter un objet :** dépose une image de plus dans `objets/`. Son nom de fichier devient son nom
  (`petit-pont.png` devient « Petit pont »).
- **Ajouter un décor :** crée un dossier à côté de `ete` (par exemple `automne` ou `japonais`),
  avec son `fond` et son dossier `objets`.
- **Fond magenta :** Nido l'efface tout seul et rogne les marges. Un fond transparent reste le meilleur.

### Conseils pour Muse

Génère d'abord le fond. Joins-le ensuite comme image de référence aux autres prompts, avec ta maquette
« Jardin » si Muse l'accepte, pour garder le même style, le même angle et la même lumière.

Dès que ton `fond` est là, l'oisillon, les chats et le ver ne viennent que de leurs propres images :
génère-les en même temps. La rose pâle qui attend d'être débloquée est faite avec `rose-blanche`.

### Le décor « Été »

### `fond.png` (16:9, au moins 2560 × 1440, dans decors/ete/)

```text
Un grand jardin en pâte à modeler, paysage au format 16:9. À gauche, un grand arbre au tronc noueux dont les branches traversent le haut de l'image, avec deux petites lanternes suspendues ; une fourche du tronc, à un quart de la largeur, est vide et peut accueillir un nid. Au centre, un chemin de pierres rondes qui serpente vers le fond. Partout autour, herbe douce et petites fleurs, quelques rochers à droite, un arrosoir discret, un ciel clair au loin. Le centre et le premier plan restent bien dégagés, avec de l'herbe libre pour y poser des objets plus tard. Aucun animal, aucun oiseau, aucun chat, aucun ver, aucune rose blanche, aucun banc, aucune lanterne posée au sol, aucun champignon, aucun bain d'oiseaux, aucun nichoir, aucune brouette, aucun tournesol. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `oisillon-nid.png` (1024 × 1024, dans decors/ete/)

```text
Un petit oisillon jaune tout rond, les yeux ouverts et un air gentil, assis dans un nid de brindilles brunes. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `chats.png` (1024 × 1024, dans decors/ete/)

```text
Deux chats qui dorment roulés en boule, côte à côte et légèrement décalés : un chat crème devant, un chat gris bleuté derrière. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `ver-de-terre.png` (1024 × 1024, dans decors/ete/)

```text
Un petit ver de terre rose pâle, souriant, qui sort à moitié d'un petit tas de terre brune. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### Les 8 objets à débloquer

### `rose-blanche.png` (1024 × 1024, dans decors/ete/objets/)

```text
Une rose blanche lumineuse sur sa tige, avec deux feuilles vert tendre, plantée dans une petite touffe d'herbe. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `banc.png` (1024 × 1024, dans decors/ete/objets/)

```text
Un petit banc de jardin en bois clair, avec un coussin vert sauge. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `lanterne.png` (1024 × 1024, dans decors/ete/objets/)

```text
Une lanterne de jardin posée au sol, en métal vert doux, avec une lumière chaude à l'intérieur. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `champignons.png` (1024 × 1024, dans decors/ete/objets/)

```text
Un groupe de trois champignons ronds à chapeau beige rosé, dans un peu de mousse. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `bain-oiseaux.png` (1024 × 1024, dans decors/ete/objets/)

```text
Un petit bain d'oiseaux en pierre claire, rempli d'eau, avec une feuille qui flotte. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `nichoir.png` (1024 × 1024, dans decors/ete/objets/)

```text
Un petit nichoir en bois pastel avec un toit arrondi, sur un piquet. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `brouette.png` (1024 × 1024, dans decors/ete/objets/)

```text
Une petite brouette en bois remplie de fleurs roses, blanches et lavande. Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

### `tournesols.png` (1024 × 1024, dans decors/ete/objets/)

```text
Une touffe de trois tournesols souriants au soleil, avec leurs feuilles (sans visage). Un seul élément, entier, centré, avec un peu de marge autour, rien d'autre dans l'image. Fond transparent ; si ce n'est pas possible, fond uni magenta pur #FF00FF, parfaitement plat, sans dégradé, sans sol et sans ombre portée sur le fond. Style : miniature 3D en pâte à modeler, formes rondes et douces, légère texture de pâte, couleurs chaudes et douces. Lumière dorée de fin de journée venant du haut à droite. Vue de face légèrement plongeante (environ 25 degrés). Aucun texte, aucun menu, aucun bouton, aucune bulle, aucun logo.
```

## Le reste de l'appli

Ces images-là vont dans `references/` : je les intègre moi-même.

### Icônes (512 × 512, fond transparent)

| Fichier | Contenu |
|---|---|
| `logo-nido.png` | La pousse dans son nid |
| `menu-aujourdhui.png` | Calendrier avec un cœur |
| `menu-taches.png` | Liste à cocher |
| `menu-agenda.png` | Petit agenda (absent des maquettes) |
| `menu-jardin.png` | Pousse dans un pot |
| `menu-quotidien.png` | Tasse avec un cœur |
| `menu-bilan.png` | Trois barres |
| `verre-vide.png` | Verre vide, avec quelques feuilles |
| `verre-plein.png` | Le même verre, au même cadrage, rempli d'eau |
| `humeur-angoisse.png` | Visage angoissé, doux |
| `humeur-pas-bien.png` | Visage pas bien |
| `humeur-moyen.png` | Visage neutre |
| `humeur-bien.png` | Visage qui sourit |
| `humeur-tres-bien.png` | Visage très heureux |

## Tâches et quotidien (512 × 512, fond transparent)

Celles en place sont découpées dans les maquettes, donc petites et floues.

| Fichier | Contenu |
|---|---|
| `tache-vaisselle.png` | Assiettes |
| `tache-aspirateur.png` | Aspirateur |
| `tache-litiere.png` | Bac à litière avec une pousse |
| `tache-bureau.png` | Petit bureau avec une plante |
| `tache-arrosoir.png` | Arrosoir |
| `douche.png` | Pommeau de douche |

