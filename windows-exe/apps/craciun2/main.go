package main

import (
	_ "embed"

	"etichete-exe/shell"
)

//go:embed app.html
var html []byte

func main() {
	shell.App{ID: "Etichete-Mos-Craciun-v2-animat", Title: "Etichete de Moș Crăciun 2", HTML: html}.Run()
}
