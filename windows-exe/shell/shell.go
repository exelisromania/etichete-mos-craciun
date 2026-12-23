// Package shell deschide o pagină HTML inclusă în exe într-o fereastră proprie
// (WebView2). Dacă WebView2 lipsește, pagina se deschide în browserul implicit.
package shell

import (
	"bytes"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
	"github.com/jchv/go-webview2/pkg/edge"
	"github.com/jchv/go-webview2/webviewloader"
	"golang.org/x/sys/windows"
)

// App descrie o aplicație: ID dă folderul de date, deci nu îl schimba între versiuni.
type App struct {
	ID    string
	Title string
	HTML  []byte
}

func utf16(s string) *uint16 { p, _ := windows.UTF16PtrFromString(s); return p }

func alert(title, text string) {
	windows.MessageBox(0, utf16(text), utf16(title), windows.MB_OK|windows.MB_ICONWARNING)
}

func (a App) openInBrowser(page string) {
	if err := windows.ShellExecute(0, utf16("open"), utf16(page), nil, nil, windows.SW_SHOWNORMAL); err != nil {
		alert(a.Title, "Nu am putut deschide aplicația: "+err.Error())
	}
}

// Run pornește aplicația și se întoarce când fereastra e închisă.
func (a App) Run() {
	runtime.LockOSThread()

	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base = os.TempDir()
	}
	dir := filepath.Join(base, "Exelis Code", a.ID)
	page := filepath.Join(dir, "app.html")
	// Pagina stă la o cale fixă, ca numele și adresele salvate să rămână între porniri.
	if old, err := os.ReadFile(page); err != nil || !bytes.Equal(old, a.HTML) {
		if err = os.MkdirAll(dir, 0o755); err == nil {
			err = os.WriteFile(page, a.HTML, 0o644)
		}
		if err != nil {
			alert(a.Title, "Nu am putut pregăti aplicația: "+err.Error())
			return
		}
	}

	if v, err := webviewloader.GetInstalledVersion(); err != nil || v == "" {
		a.openInBrowser(page)
		return
	}
	edge.OnFatal = func(string, ...interface{}) {
		a.openInBrowser(page)
		os.Exit(0)
	}
	w := webview2.NewWithOptions(webview2.WebViewOptions{
		DataPath:  filepath.Join(dir, "webview"),
		AutoFocus: true,
		WindowOptions: webview2.WindowOptions{
			Title: a.Title, Width: 1200, Height: 800, IconId: 1, Center: true,
		},
	})
	if w == nil {
		a.openInBrowser(page)
		return
	}
	defer w.Destroy()
	windows.NewLazySystemDLL("user32.dll").NewProc("ShowWindow").
		Call(uintptr(unsafe.Pointer(w.Window())), windows.SW_SHOWMAXIMIZED)
	w.Navigate((&url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(page)}).String())
	w.Run()
}
