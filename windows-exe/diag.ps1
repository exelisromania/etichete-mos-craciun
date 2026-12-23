# Rulat doar când testul pică: ce procese, fișiere și ferestre există.
Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'Etichete|webview2|msedge' } | ForEach-Object { "$($_.Name) $($_.CommandLine)" }
Get-ChildItem "$env:LOCALAPPDATA\Exelis Code" -Recurse -Depth 2 | ForEach-Object FullName
Get-Process | Where-Object MainWindowTitle | ForEach-Object { "$($_.Name): $($_.MainWindowTitle)" }
