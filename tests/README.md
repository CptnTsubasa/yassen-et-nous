# Tests de Y&S

```bash
node tests/run.mjs                # tous les tests
node tests/run.mjs rescue backup  # seulement certains (nom du fichier, sans .mjs)
```

Il faut Node 18+ et Playwright avec Chromium (déjà présents dans l'environnement cloud de Claude Code ;
ailleurs : `npm i -D playwright && npx playwright install chromium`, ou la variable `CHROME` vers un Chromium).

## Comment ça marche

`run.mjs` vérifie d'abord que les scripts de `index.html` se compilent, puis prépare `tests/.build/`
(ignoré par git) :

- **`fbtest/`** : l'appli avec ses fonctions exposées (`window.Store`, `window.render`…) et une **fausse base
  Firebase** (`lib/fake-firebase.js`) qui imite la vraie, y compris la transformation des clés 0, 1, 2… en liste.
  Servie sur le port 8123 ; `POST /__fakedb` remplit la base, `GET /__fakedb` la lit.
- **`wk/`** : le vrai `notifications/worker.js`, exécuté localement sur le port 8124 (`lib/worker-server.mjs`).
  Les notifications vers Apple sont interceptées (`GET /__pushes`) et déchiffrées par les tests.
  Les écritures KV y sont **refusées** (sauf la clé VAPID et le code de secours), comme quand la limite gratuite
  est atteinte : le service doit continuer à marcher sans.
- **`site/`** : le site tel que publié, servi sur le port 8130 comme GitHub Pages (pour le service worker).
- `fake-ai.js` : une fausse IA Gemini (réponses écrites d'avance, en continu).

Chaque scénario pilote un ou deux téléphones simulés (390 × 844) et écrit des lignes `OK …` / `FAIL …`.
Un `FAIL`, une erreur de page (`errors [...]`) ou un plantage font échouer le scénario.

## Les scénarios

| Fichier | Ce qui est vérifié |
|---|---|
| `worker/notifications` | Service Cloudflare : clés VAPID, chiffrement, petit mot, lettres et anniversaires du matin |
| `worker/gestes` | Un câlin = une notification, étiquettes uniques, réessai sur échec passager, aucune écriture KV |
| `worker/ai` | IA gratuite par le service : Groq en continu, Workers AI, quota renvoyé à l'appli, espaces inconnus refusés, limite horaire |
| `worker/happening` | Le happening de la semaine : un tirage par semaine, 3 jours d'écart au moins, notification à l'heure dite, une seule fois |
| `e2e` | De bout en bout : abonnement, mot, câlin, pensée, centre de notifications, notification de test |
| `gestes-e2e` | 10 câlins → 10 notifications, appli fermée tout de suite, pas de doublon |
| `notif` | Centre de notifications (« Rejoindre » une partie, tout vu après consultation) |
| `push` | Activation des notifications, préférences, mise à jour de l'appli au retour |
| `lvcards`, `lvother`, `live3`, `lvstop` | Jeux à distance sur deux téléphones, arrêt d'un commun accord |
| `recit` | « Il était une fois nous » : 10 histoires jouées au hasard, fin cachée, morale, chemin, album, à distance |
| `contact` | Contact : Yassen coupe un indice trop facile, lâche une lettre après un contact, mot deviné, mode soirée, à distance |
| `plusou` | « Tu me trouves plus… ou plus… ? » : pari, chrono, Yassen répond si trop lent, accords Papa / Maman, portrait croisé, miroir, à distance |
| `quiz` | Arcade : Vrai ou faux, Plus ou moins, Le juste prix (seul et à distance), Contact depuis l'arcade |
| `lot1` … `lot4` | Vérifications générales (synchro, jeux, interface, hors ligne) |
| `yjchat`, `yjfast`, `yjsens`, `yjmem` | Yassen Jr. : discussion, réponse en continu, sans IA, mémoire et actualités, quota épuisé |
| `ia3` | IA en relais : Gemini épuisé → Groq → Workers AI, Gemini injoignable, tâches légères |
| `escape` | L'évasion de Yassen Jr. : une partie complète du grenier sur deux téléphones, jusqu'à la victoire |
| `hap` | Le happening : même tirage que le service, animation à l'heure dite, carte d'accueil |
| `papa` | Papa / Maman et le réglage correspondant |
| `duo` | Phrases à deux voix des chibis |
| `backup` | Fichier « nos souvenirs », restauration sans doublon, copies automatiques |
| `rescue` | Code de secours en 6 mots |
| `cd` | Comptes à rebours « Bientôt » |
| `annee` | « Notre année » : chiffres de l'année, diapositives, mot de Yassen Jr. |
| `ob2` | Page de bienvenue et « Retrouver notre espace » |
| `anim2` | Animations (onglets, fenêtres, cœurs qui s'envolent) |
| `scheme` | Bouton clair / sombre |
| `polochons` | Émote « Bataille de polochons » : lancers, impacts, collision finale, pluie de plumes |
| `sync` | Scènes des chibis identiques sur les deux téléphones |
| `perf` | Démarrage depuis la copie du téléphone, et détection d'une nouvelle version |
| `tap`, `snd` | Sons et retours au toucher |

Les captures d'écran prises par les scénarios atterrissent dans `tests/.build/`.

## Démo jouable

`node tests/apercu.mjs` fabrique `tests/.build/apercu.html` : l'appli sur deux téléphones (Papa et Maman) reliés
par une base en mémoire, sans Firebase, IA ni notifications. Pour montrer une nouveauté avant de la publier.
`YS_VERBOSE=1 node tests/run.mjs nom` affiche toute la sortie d'un scénario.
