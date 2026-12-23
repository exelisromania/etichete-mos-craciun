package main

import (
	_ "embed"

	"etichete-exe/shell"
)

//go:embed app.html
var html []byte

func main() {
	shell.App{ID: "Etichete-Mos-Nicolae", Title: "Etichete de Moș Nicolae", HTML: html}.Run()
}
