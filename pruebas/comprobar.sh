#!/usr/bin/env bash
# Uso en los runners Linux de GitHub Actions. No requiere Bash en el PC con Windows.
# Argumentos: ruta HTTP y archivo del commit que debe entregar Nginx.
set -euo pipefail
ruta="${1:?Indica una ruta}"
archivo="${2:?Indica el archivo de referencia}"
url="http://localhost:8080$ruta"
cuerpo="$(mktemp)"
trap 'rm -f "$cuerpo"' EXIT

# Reintentar brevemente si Nginx aún no acepta conexiones. Un 404 falla de inmediato.
codigo="$(curl --silent --show-error --retry 5 --retry-connrefused --retry-delay 1 \
  --connect-timeout 2 --max-time 5 --output "$cuerpo" --write-out '%{http_code}' "$url")"
echo "GET $url -> HTTP $codigo"
if [[ "$codigo" != "200" ]]; then
  echo "Se esperaba HTTP 200 en $ruta."
  exit 1
fi

# El código HTTP por sí solo no detecta una página antigua o sustituida.
if ! cmp -s "$archivo" "$cuerpo"; then
  echo "La respuesta de $ruta no coincide con $archivo del commit."
  exit 1
fi

exigir() {
  grep -Fq -- "$1" "$cuerpo" || { echo "Falta el contenido requerido en $ruta: $1"; exit 1; }
}

case "$ruta" in
  /)
    exigir 'AgendaTurnos'
    exigir 'Especialidades'
    exigir '<h3>Medicina general</h3>'
    exigir 'Horarios disponibles'
    exigir 'data-horas="'
    exigir 'id="horarios"'
    exigir '<form'
    exigir 'id="solicitud"'
    exigir 'id="estado"'
    exigir 'href="verificacion.html"'
    exigir 'src="agenda.js"'
    exigir 'href="styles.css"'
    grep -Eq '(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]' "$cuerpo" || { echo "No hay horarios de ejemplo."; exit 1; }
    ;;
  /verificacion.html)
    exigir 'AgendaTurnos OK'
    echo "AgendaTurnos OK"
    ;;
esac
echo "Contenido verificado contra $archivo."
