package route

import (
	"encoding/json"
	"net/http"
	"runtime"
)

// GET /api/items/42
// Dynamic segments work exactly like in route.ts, via r.PathValue.
func GET(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Runtime", "go")
	json.NewEncoder(w).Encode(map[string]any{
		"id":      r.PathValue("id"),
		"lang":    "go",
		"runtime": runtime.Version(),
	})
}
