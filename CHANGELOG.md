# Shnopia Light Engine — journal des versions

## V8.7 (branche de travail, pas encore en ligne)

**Nouveau**
- 10 designs complets en plus des 20 couleurs (bouton 🎨 « Thèmes ») : Shnopia (d'origine), Console de régie, Rétro analogique, Cyberpunk, Minimal, Verre, Terminal, Clap de cinéma, Atelier machinerie, Plein jour. Chaque design change les polices, la forme des boutons et des curseurs, les onglets, les bordures et les textures. Choisir un design lui donne sa couleur conseillée, que tu peux ensuite changer. Les fonctions ne changent pas.

**Corrigé**
- Couleur tapée en 3 chiffres (#F80) : donnait du noir. Une saisie qui n'est pas une couleur est maintenant refusée au lieu de passer au noir.
- Le bouton BLACKOUT restait allumé (ou éteint) à tort après le rappel d'un pad ou d'un code.
- Tablette : le panneau ne se déplaçait pas au doigt.
- La carte STATIC revenait toujours à la couleur, même quand on était en blanc.
- Les boutons Kelvin restaient allumés après avoir bougé le curseur.
- Effet de texte WAVE : les lettres se chevauchaient avec certaines polices.
- Vérification des calculs de couleur (18/12/2026) : une teinte de 360° exactement donnait du magenta au lieu du rouge. Les conversions Kelvin, HSV et HSL sont justes.

## V8.6 (branche de travail, pas encore en ligne)

**Nouveau**
- 20 skins pour l'interface (bouton 🎨 en haut) : Shnopia, Tungstène, Glacier, Chambre noire, Néon cyan, Synthwave, Ultraviolet, Atelier, Hollywood, Acier, Bubblegum, Lagon, Acide, Horreur, Cobalt, Sépia, Menthe, Lavande, Corail, Monochrome. Le skin choisi est gardé. La lumière n'est jamais modifiée.
- Les réglages, les pads LIVE et les mémoires FX/MATRICE sont gardés d'une ouverture à l'autre. Bouton « Effacer tous mes réglages » sous les skins.
- Réglages adaptés des curseurs pour les 8 effets qui n'en avaient pas (Disco, Bifrost, Scanner, Ripple, Binary, Warp, Vortex, Kaleido).

**Corrigé**
- Codes 💾 : la saturation n'était jamais enregistrée (clé en double). Le blanc réglé à la main et les couleurs mémorisées sont maintenant dans le code. Les anciens codes restent lisibles.
- Pads LIVE : les effets Shnopia 16 à 20 s'affichaient « FX » au lieu de leur nom.
- Rappel d'un pad ou d'un code : la couleur sombre et le blanc manuel étaient remplacés par d'autres valeurs.
- Aperçus vidéo des pads : sur iPhone/Safari l'enregistrement plantait et bloquait toutes les sauvegardes suivantes. Format choisi selon le navigateur, et le pad est mémorisé même sans vidéo.
- Plein écran : plus d'erreur sur iPhone ou si le navigateur refuse.
- Copier le code : presse-papier moderne (ancienne méthode en secours).
- Curseur MULTIPLIER de la matrice affiché en vert au lieu de la couleur de l'interface.
- Balise HTML non fermée autour du panneau.
- « Télécharger l'app » (appli et manuel) : pointait vers une ancienne version (ou un fichier absent) et la version téléchargée n'avait pas les presets.
- Navigation privée / stockage bloqué : le compteur de visites pouvait arrêter l'appli.
