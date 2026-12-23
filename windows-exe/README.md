# Aplicații Windows (.exe) pentru etichete

Fiecare exe conține pagina portabilă a aplicației și o deschide în fereastra ei, fără internet și fără instalare.

- `apps/nicolae`, `apps/craciun1`, `apps/craciun2`: pagina (`app.html`), iconița și datele fiecărui exe.
- `shell/`: fereastra comună (WebView2, inclus în Windows 10/11; altfel se deschide browserul).
- `webview2/`: copie din github.com/jchv/go-webview2 (MIT), cu meniul de clic dreapta păstrat și trecere pe browser dacă WebView2 nu pornește.
- `./build.sh` construiește tot în `dist/`. `test.mjs` verifică un exe pe Windows (rulat de GitHub Actions).
