package policy

import (
	"fmt"
	"math"
)

// Post-quantum strength reporting for symmetric credentials.
//
// The NIST post-quantum migration (FIPS 203/204/205) replaces RSA and
// elliptic-curve key exchange and signatures, which Shor's algorithm
// breaks outright. Uniformly random secrets such as the ones this tool
// generates are only exposed to Grover's algorithm, which turns an
// exhaustive search of 2^n candidates into roughly 2^(n/2) quantum
// iterations. That is a square-root speedup, not a break.
//
// NIST defines its PQC security categories by reference to exactly this
// kind of search: Category 1 is "at least as hard as key search on a
// 128-bit block cipher (AES-128)", Category 3 references AES-192 and
// Category 5 references AES-256. A credential drawn uniformly from a
// space of 2^n values is as hard to brute-force as an n-bit AES key, so
// the category follows directly from its entropy. Categories 2 and 4 are
// defined by hash-collision search and do not apply to key-search-shaped
// secrets.

// PQCategories lists the NIST PQC security categories that apply to
// uniformly random secrets, in ascending order.
var PQCategories = []int{1, 3, 5}

// PQSecurityBits returns the Grover bound for a uniformly random secret
// of the given entropy: entropyBits / 2. It is a conservative figure:
// Grover's algorithm parallelizes poorly (M machines give only a sqrt(M)
// speedup), so real quantum attacks cost more than this bound suggests.
// Returns 0 for non-positive or non-finite input.
func PQSecurityBits(entropyBits float64) float64 {
	if entropyBits <= 0 || math.IsNaN(entropyBits) || math.IsInf(entropyBits, 0) {
		return 0
	}
	return entropyBits / 2
}

// PQCategory returns the highest NIST PQC security category (1, 3 or 5)
// a uniformly random secret of the given entropy meets, or 0 when it is
// below Category 1 (fewer than 128 bits).
func PQCategory(entropyBits float64) int {
	best := 0
	for _, c := range PQCategories {
		floor, _ := PQCategoryFloor(c)
		if entropyBits >= floor {
			best = c
		}
	}
	return best
}

// PQCategoryFloor returns the minimum entropy, in bits, a uniformly
// random secret needs to meet the given NIST PQC security category:
// 128 for Category 1, 192 for Category 3 and 256 for Category 5. Any
// other value returns an error.
func PQCategoryFloor(category int) (float64, error) {
	switch category {
	case 1:
		return 128, nil
	case 3:
		return 192, nil
	case 5:
		return 256, nil
	}
	return 0, fmt.Errorf("policy: pq-category must be 1, 3 or 5, got %d", category)
}

// EnforcePQCategory returns an error wrapping ErrBelowEntropyFloor when
// entropyBits is below the floor for category. category == 0 disables the
// check. Unlike EnforceFloor there is no allow-weak escape hatch: a caller
// that asks for a category either gets a credential that meets it or an
// error. An invalid category returns a plain (non-floor) error.
func EnforcePQCategory(entropyBits float64, category int) error {
	if category == 0 {
		return nil
	}
	floor, err := PQCategoryFloor(category)
	if err != nil {
		return err
	}
	if entropyBits >= floor {
		return nil
	}
	return fmt.Errorf("%w: pq-category %d requires at least %.0f bits, got %.2f",
		ErrBelowEntropyFloor, category, floor, entropyBits)
}
