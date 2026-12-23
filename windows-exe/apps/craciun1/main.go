package main

import (
	_ "embed"

	"etichete-exe/shell"
)

//go:embed app.html
var html []byte

func main() {
	shell.App{ID: "Etichete-Mos-Craciun-v1", Title: "Etichete de Moș Crăciun", HTML: html}.Run()
}
