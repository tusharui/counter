package route

import (
	"encoding/json"
	"net/http"
	"os"
	"runtime"
	"time"
)

// GET /api/hello?name=you
// This file is compiled to a native Go executable by `next build`
// (Next.js 16.5 experimental.goRoutes) - it does not run on Node.js.
func GET(w http.ResponseWriter, r *http.Request) {
	name := r.URL.Query().Get("name")
	if name == "" {
		name = "world"
	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Runtime", "go")

	// runtime.Version() / os.Getpid() can only come from the real Go
	// process: e.g. {"runtime":"go1.25.1", ...} with its own pid.
	json.NewEncoder(w).Encode(map[string]any{
		"message": "Hello, " + name + "!",
		"lang":    "go",
		"runtime": runtime.Version(),
		"os":      runtime.GOOS,
		"arch":    runtime.GOARCH,
		"pid":     os.Getpid(),
		"time":    time.Now().UTC().Format(time.RFC3339Nano),
	})
}
