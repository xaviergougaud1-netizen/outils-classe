#!/bin/sh
# Copie parcours/ dans www/ (fichiers de l'application, sans notices ni captures).
# Étape 1 : l'application ouvre la démo (données fictives). Le chargeur de index.html
# reconnaît « ?demo » dans l'adresse ; on le force ici, dans la copie seulement.
set -e
cd "$(dirname "$0")"
rm -rf www && mkdir -p www
cp ../parcours/*.js ../parcours/index.html ../parcours/version.json www/
mkdir -p www/demo && cp ../parcours/demo/demo.js www/demo/
cp -r ../parcours/demo/img www/demo/img 2>/dev/null || true
sed -i 's#/\[?&\]demo\\b/.test(location.search)#true#' www/index.html
grep -q "if(true)document.write" www/index.html || { echo "ERREUR : le chargeur de la démo n'a pas été trouvé dans index.html"; exit 1; }
echo "www/ prêt ($(du -sk www | cut -f1) Ko)"
