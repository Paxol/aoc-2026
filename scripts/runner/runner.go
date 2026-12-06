// Package runner is the glue used by generated Go solutions and tests.
// Your own helpers go in src/utils/go.
package runner

import (
	"fmt"
	"os"
	"strings"
	"testing"
	"time"
)

// Run is called from each day's main(): `go run ./src/dayNN/go <input-file> [part]`.
func Run(part1, part2 func(string) any) {
	if len(os.Args) < 2 {
		fmt.Fprintln(os.Stderr, "usage: go run ./src/dayNN/go <input-file> [1|2]")
		os.Exit(2)
	}
	data, err := os.ReadFile(os.Args[1])
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	input := strings.TrimRight(string(data), " \t\r\n")

	parts := []string{"1", "2"}
	if len(os.Args) > 2 {
		parts = os.Args[2:3]
	}
	for _, p := range parts {
		fn := part1
		if p == "2" {
			fn = part2
		}
		start := time.Now()
		result := fn(input)
		ms := float64(time.Since(start).Microseconds()) / 1000
		fmt.Printf("  part %s [go]: %v  (%.1f ms)\n", p, result, ms)
	}
}

// Example strips the wrapping newlines of an inline test example (like the
// real input is trimmed) but keeps indentation.
func Example(text string) string {
	return strings.TrimRight(strings.TrimPrefix(text, "\n"), " \t\r\n")
}

// Expect compares answers by their printed form, so a solution can return
// int, int64, string... without the test caring about the exact type.
func Expect(t *testing.T, got, want any) {
	t.Helper()
	if fmt.Sprint(got) != fmt.Sprint(want) {
		t.Errorf("got %v, want %v", got, want)
	}
}
