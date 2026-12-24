# Images d'aperçu des liens du site (WhatsApp, LinkedIn, Facebook, X…), 1200 × 630, une par langue :
# le bandeau 3840 × 1646 de l'App Store (store/visuels_v4/appstore_3840x1646_<langue>.png du dépôt de l'appli, voisin
# de celui-ci : ../Scoroo), logo, nom et accroche à gauche, télé et appareils à droite.
#
#   python src/og_images.py   →   img/og_<langue>.jpg (moins de 300 Ko : WhatsApp ignore les images plus lourdes)
from pathlib import Path

from PIL import Image

SITE = Path(__file__).resolve().parent.parent
STORE = SITE.parent / 'Scoroo' / 'store' / 'visuels_v4'

for lang in ['fr', 'en', 'es', 'de', 'it']:
    src = Image.open(STORE / f'appstore_3840x1646_{lang}.png').convert('RGB')
    # Bandeau large : ramené à 630 de haut, puis recadré autour du texte et des appareils.
    w = round(src.width * 630 / src.height)
    img = src.resize((w, 630), Image.LANCZOS)
    left = round(w * 0.525) - 600
    img.crop((left, 0, left + 1200, 630)).save(SITE / 'img' / f'og_{lang}.jpg', quality=86, optimize=True)
    print(lang, 'ok')
