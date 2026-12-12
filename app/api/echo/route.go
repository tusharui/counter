package route

import (
	"encoding/json"
	"net/http"
	"runtime"
)

// POST /api/echo  {"hello":"go"}
// The kind of small, high-traffic endpoint Go is picked for:
// decode a JSON body in a compiled binary instead of on Node.js.
func POST(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // 1 MiB cap

	var payload map[string]any
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{"error": "invalid JSON body"})
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Runtime", "go")
	json.NewEncoder(w).Encode(map[string]any{
		"lang":     "go",
		"runtime":  runtime.Version(),
		"received": payload,
	})
}
