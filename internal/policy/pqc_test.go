package policy

import (
	"errors"
	"math"
	"testing"
)

func TestPQSecurityBits(t *testing.T) {
	tests := []struct {
		bits, want float64
	}{
		{256, 128},
		{190.53, 95.265},
		{128, 64},
		{0, 0},
		{-10, 0},
		{math.NaN(), 0},
		{math.Inf(1), 0},
	}
	for _, tt := range tests {
		if got := PQSecurityBits(tt.bits); math.Abs(got-tt.want) > 1e-9 {
			t.Errorf("PQSecurityBits(%v) = %v, want %v", tt.bits, got, tt.want)
		}
	}
}

func TestPQCategory(t *testing.T) {
	tests := []struct {
		bits float64
		want int
	}{
		{0, 0},
		{119.08, 0}, // default password
		{127.99, 0}, // just below Category 1
		{128, 1},    // exactly AES-128
		{190.53, 1}, // default api-key
		{191.99, 1}, // just below Category 3
		{192, 3},    // exactly AES-192
		{255.99, 3}, // just below Category 5
		{256, 5},    // default secret
		{512, 5},    // above the top category
		{-1, 0},
	}
	for _, tt := range tests {
		if got := PQCategory(tt.bits); got != tt.want {
			t.Errorf("PQCategory(%v) = %d, want %d", tt.bits, got, tt.want)
		}
	}
}

func TestPQCategoryFloor(t *testing.T) {
	for cat, want := range map[int]float64{1: 128, 3: 192, 5: 256} {
		got, err := PQCategoryFloor(cat)
		if err != nil || got != want {
			t.Errorf("PQCategoryFloor(%d) = %v, %v; want %v", cat, got, err, want)
		}
	}
	for _, bad := range []int{-1, 0, 2, 4, 6} {
		if _, err := PQCategoryFloor(bad); err == nil {
			t.Errorf("PQCategoryFloor(%d) accepted an invalid category", bad)
		}
	}
}

func TestEnforcePQCategory(t *testing.T) {
	tests := []struct {
		name      string
		bits      float64
		category  int
		wantErr   bool
		wantFloor bool // error wraps ErrBelowEntropyFloor
	}{
		{"disabled", 10, 0, false, false},
		{"cat1 met", 128, 1, false, false},
		{"cat1 unmet", 119.08, 1, true, true},
		{"cat3 unmet by api-key default", 190.53, 3, true, true},
		{"cat5 met by secret default", 256, 5, false, false},
		{"cat5 unmet", 255, 5, true, true},
		{"invalid category", 512, 2, true, false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := EnforcePQCategory(tt.bits, tt.category)
			if (err != nil) != tt.wantErr {
				t.Fatalf("EnforcePQCategory(%v,%d) err=%v wantErr=%v", tt.bits, tt.category, err, tt.wantErr)
			}
			if got := errors.Is(err, ErrBelowEntropyFloor); got != tt.wantFloor {
				t.Errorf("errors.Is(err, ErrBelowEntropyFloor) = %v, want %v (err=%v)", got, tt.wantFloor, err)
			}
		})
	}
}

// The reported category and the Grover bound must agree: Category N's
// floor halves to the AES key size's own Grover bound (64/96/128).
func TestPQCategoryMatchesGroverBound(t *testing.T) {
	for _, c := range PQCategories {
		floor, _ := PQCategoryFloor(c)
		if PQCategory(floor) != c {
			t.Errorf("PQCategory(floor(%d)) = %d", c, PQCategory(floor))
		}
		if PQSecurityBits(floor) != floor/2 {
			t.Errorf("PQSecurityBits(%v) = %v", floor, PQSecurityBits(floor))
		}
	}
}
