#!/bin/sh

echo "Iniciando aplicação Frontend Middle..."

if [ ! -f /usr/share/nginx/html/index.html ]; then
    echo "ERRO: Arquivos da aplicação não encontrados!"
    exit 1
fi

echo "Arquivos da aplicação encontrados. Iniciando Nginx..."

exec "$@"
