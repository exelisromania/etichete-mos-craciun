#!/usr/bin/env bash
# Construiește cele 3 exe-uri în dist/. Cere Go și: go install github.com/tc-hib/go-winres@v0.3.3
# Ca să actualizezi o aplicație, înlocuiești apps/<nume>/app.html cu fișierul portabil nou și rulezi din nou.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p dist
PATH="$PATH:$(go env GOPATH)/bin"
build(){ (cd "apps/$1" && go-winres make --arch amd64)
  GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -buildvcs=false -ldflags "-s -w -H windowsgui" -o "dist/$2.exe" "./apps/$1"; }
build nicolae Etichete-Mos-Nicolae
build craciun1 Etichete-Mos-Craciun-v1
build craciun2 Etichete-Mos-Craciun-v2-animat
(cd dist && sha256sum ./*.exe)
