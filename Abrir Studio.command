#!/bin/bash
cd "$(dirname "$0")"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
for d in "$HOME"/.nvm/versions/node/*/bin; do [ -d "$d" ] && PATH="$d:$PATH"; done
say() { printf "\n\033[1;35m▸ %s\033[0m\n" "$1"; }

if curl -s -o /dev/null --max-time 2 http://localhost:4610; then
  say "O Studio já está aberto"
  open http://localhost:4610
  exit 0
fi

if ! command -v node >/dev/null 2>&1 || [ ! -d node_modules ] || [ ! -d .monorepo/.git ]; then
  say "Primeira vez nesta máquina: preparando tudo"
  exec ./setup.sh
fi

say "Buscando novidades da equipe"
node tools/team.mjs buscar || say "Segui sem atualizar (veja a mensagem acima)"

say "Abrindo o Studio. Deixe esta janela aberta; para fechar o Studio, feche ela."
(sleep 4 && open http://localhost:4610) &
exec pnpm run studio
