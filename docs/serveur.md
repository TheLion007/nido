# Nido et un serveur, pour la future version mobile

[English version](server.md)

**Aujourd'hui, Nido ne se connecte à aucun serveur.** Tout est dans un fichier `nido.db` sur ton PC.
Installer un serveur ne suffit donc pas : il faudra aussi ajouter la synchronisation dans l'appli Windows
et dans l'appli mobile. Ce guide dit ce qui est déjà prêt, ce que tu peux installer, et ce qui restera à écrire.

Nido est une appli de bureau : on ne « met » pas l'appli sur le serveur. Le serveur ne garde qu'une copie
des données, que le PC et le téléphone mettent à jour chacun de leur côté.

## Ce qui est déjà prêt

Chaque table a trois colonnes pensées pour ça : `id` (unique), `updated_at` (date de modification)
et `deleted_at` (suppression douce : rien n'est effacé, donc une suppression peut voyager aussi).

Tables à synchroniser : `task`, `water`, `mood`, `project`, `time_session`, `setting`, `appointment`,
`shower`, `reminder`, `garden_credit`, `garden_item`, `feeling`.

**`journal_entry` reste sur ton PC.** Le journal intime n'est envoyé nulle part, même chiffré.

## 1. Préparer la machine

N'importe quelle petite machine qui reste allumée : un vieux PC, un Raspberry Pi, un serveur loué.
Chez toi, c'est gratuit (hors électricité).

Pour la joindre depuis ton téléphone sans l'ouvrir à tout internet, installe un réseau privé comme
[Tailscale](https://tailscale.com) (gratuit pour un usage personnel, il demande un compte) ou
[WireGuard](https://www.wireguard.com) (sans compte, un peu plus technique), sur la machine et sur le téléphone.
**N'ouvre pas de port sur ta box** : ces données sont intimes.

## 2. Installer le serveur

Le plus simple à mon avis : [PocketBase](https://pocketbase.io), un seul programme, libre et gratuit,
avec une base SQLite, des comptes et une API.

1. Télécharge la version de ton système depuis leur page, et décompresse-la dans un dossier `nido-serveur`.
2. Lance-le :

```bash
./pocketbase serve --http=0.0.0.0:8090
```

3. Ouvre l'adresse `/_/` affichée dans le terminal et crée ton compte administrateur.
4. Crée une collection par table ci-dessus, avec les mêmes champs, plus un champ « propriétaire ».
   Réserve chaque collection à son propriétaire dans ses règles d'accès.
5. Sauvegarde régulièrement le dossier `pb_data`.

## 3. Ce qui reste à écrire dans les applis

1. Un écran « Synchronisation » dans les Paramètres : adresse du serveur, connexion, désactivée par défaut.
2. **Envoyer** les lignes dont `updated_at` est plus récent que la dernière synchronisation.
3. **Recevoir** celles du serveur, de la même façon.
4. En cas de conflit, la ligne avec le `updated_at` le plus récent gagne.
5. Deux points à régler avec soin :
   - `setting` mélange des réglages propres à un appareil (place des widgets) et des réglages communs ;
   - `garden_item` n'accepte qu'un exemplaire de chaque objet par décor : si les deux appareils achètent
     le même hors ligne, il faut garder le premier.
6. Autoriser l'adresse du serveur dans la sécurité de l'appli (`connect-src` dans `src-tauri/tauri.conf.json`).

## En attendant

Pour passer tes données d'un ordinateur à un autre : Paramètres, « Exporter mes données », puis
« Importer un fichier ». Évite d'ouvrir le même `nido.db` depuis deux appareils à travers un dossier
partagé : la base peut s'abîmer.
