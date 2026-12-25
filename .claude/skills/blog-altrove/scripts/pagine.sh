#!/usr/bin/env bash
# Apre ogni pagina a più larghezze, con il testo del browser a 16, 24 e 32px
# (a 16 anche su 320px), e segnala ciò che esce di lato e gli errori JavaScript. Serve agent-browser.
# Uso:  bash pagine.sh <porta> <percorso> [<percorso> …]
set -u
command -v agent-browser >/dev/null || { echo "Manca agent-browser: fai questi controlli a mano nel browser."; exit 2; }
porta=$1; shift
log=$(mktemp); nomi=()
fine() { local s; kill $(jobs -p) 2>/dev/null; wait 2>/dev/null; for s in "${nomi[@]:-}"; do [ -n "$s" ] && agent-browser --session "$s" close >/dev/null 2>&1; done; rm -f "$log"; }
trap fine EXIT; trap 'exit 130' INT TERM
# Chi esce di più, saltando ciò che sta in un contenitore che taglia o scorre.
chi='(()=>{const w=document.documentElement.clientWidth;let b;for(const e of document.querySelectorAll("body *")){const r=e.getBoundingClientRect().right;if(r<=w+.5||(b&&r<=b[0]))continue;let q=e.parentElement;while(q&&q!==document.body&&getComputedStyle(q).overflowX==="visible")q=q.parentElement;if(q===document.body)b=[r,e]}return b?b[1].localName+" «"+b[1].textContent.trim().slice(0,30)+"»":"?"})()'
una() { # percorso, dimensione del testo, nome della sessione
  local s="$3-$2" w px r e
  agent-browser --session "$s" --args "--blink-settings=defaultFontSize=$2" open "http://localhost:$porta$1" >/dev/null 2>&1 \
    || { echo "ERRORE  $1 non si apre"; return; }
  sleep 1
  for w in 1280 820 375 $([ "$2" = 16 ] && echo 320); do
    agent-browser --session "$s" set viewport $w 900 >/dev/null
    px=$(agent-browser --session "$s" eval "getComputedStyle(document.documentElement).fontSize")
    [ "$px" = "\"$2px\"" ] || echo "ERRORE  $1: il testo è a $px, non a $2px. Misura non valida"
    r=$(agent-browser --session "$s" eval "document.documentElement.scrollWidth-document.documentElement.clientWidth")
    [ "$r" = 0 ] && echo "ok      $1 ${w}px, testo $2" || echo "ERRORE  $1 ${w}px, testo $2: esce di ${r}px, $(agent-browser --session "$s" eval "$chi")"
  done
  e=$(agent-browser --session "$s" errors); [ -z "$e" ] || echo "ERRORE  $1: $e"
}
n=0
for p in "$@"; do n=$((n+1)); for t in 16 24 32; do nomi+=("pg$$-$n-$t"); una "$p" $t "pg$$-$n" >> "$log" & done; wait; done
grep -v '^ok' "$log"; echo "$(grep -c '^ok' "$log") misure a posto, $(grep -c '^ERRORE' "$log") errori"
grep -q '^ERRORE' "$log" && exit 1 || exit 0
