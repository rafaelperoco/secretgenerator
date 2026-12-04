package main

import (
	"bytes"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/spf13/cobra"
)

func exitCode(t *testing.T, err error) int {
	t.Helper()
	var ce *codedError
	if !errors.As(err, &ce) {
		t.Fatalf("expected *codedError, got %v", err)
	}
	return ce.code
}

func TestPQ_FieldsAbsentByDefault(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseSecretOptions(&stdout, &stderr)
	o.JSON = true
	if err := runSecret(o); err != nil {
		t.Fatalf("runSecret: %v", err)
	}
	if s := stdout.String(); strings.Contains(s, "pq_security_bits") || strings.Contains(s, "pq_category") {
		t.Errorf("pq fields must be opt-in, got %s", s)
	}
}

func TestPQ_SecretCategory5(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseSecretOptions(&stdout, &stderr)
	o.JSON = true
	o.PQCategory = 5
	if err := runSecret(o); err != nil {
		t.Fatalf("runSecret: %v", err)
	}
	out := decodeJSON(t, stdout.Bytes())
	if out.PQCategory == nil || *out.PQCategory != 5 {
		t.Errorf("pq_category = %v, want 5", out.PQCategory)
	}
	if out.PQSecurityBits == nil || *out.PQSecurityBits != 128 {
		t.Errorf("pq_security_bits = %v, want 128", out.PQSecurityBits)
	}
}

func TestPQ_ShowPQSerializesCategoryZero(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseOptions(&stdout, &stderr) // 20-char alphanum, ~119 bits
	o.JSON = true
	o.ShowPQ = true
	if err := runPassword(o); err != nil {
		t.Fatalf("runPassword: %v", err)
	}
	if !strings.Contains(stdout.String(), `"pq_category":0`) {
		t.Errorf("category 0 must still serialize under --show-pq, got %s", stdout.String())
	}
}

func TestPQ_APIKeyDefaultFailsCategory3(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseAPIKeyOptions(&stdout, &stderr) // 32 base62, ~190.5 bits
	o.PQCategory = 3
	if code := exitCode(t, runAPIKey(o)); code != ExitEntropyTooLow {
		t.Errorf("exit = %d, want ExitEntropyTooLow", code)
	}
}

func TestPQ_AllowWeakDoesNotBypassCategory(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := basePassphraseOptions(&stdout, &stderr) // 8 words, ~103 bits
	o.PQCategory = 1
	o.AllowWeak = true
	if code := exitCode(t, runPassphrase(o)); code != ExitEntropyTooLow {
		t.Errorf("exit = %d, want ExitEntropyTooLow", code)
	}
	if stdout.Len() != 0 {
		t.Errorf("no credential may be written when the category is unmet, got %q", stdout.String())
	}
}

func TestPQ_InvalidCategory(t *testing.T) {
	for _, cat := range []int{-1, 2, 4, 6} {
		var stdout, stderr bytes.Buffer
		o := baseSecretOptions(&stdout, &stderr)
		o.PQCategory = cat
		if code := exitCode(t, runSecret(o)); code != ExitInvalidArgs {
			t.Errorf("category %d: exit = %d, want ExitInvalidArgs", cat, code)
		}
	}
}

func TestPQ_PlainModeCategoryPrintsOnlyCredential(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseSecretOptions(&stdout, &stderr)
	o.PQCategory = 5
	if err := runSecret(o); err != nil {
		t.Fatalf("runSecret: %v", err)
	}
	if lines := strings.Split(strings.TrimRight(stdout.String(), "\n"), "\n"); len(lines) != 1 {
		t.Errorf("--pq-category alone must print only the credential, got %d lines", len(lines))
	}
}

func TestPQ_PlainModeShowPQ(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseSecretOptions(&stdout, &stderr)
	o.ShowPQ = true
	if err := runSecret(o); err != nil {
		t.Fatalf("runSecret: %v", err)
	}
	s := stdout.String()
	if !strings.Contains(s, "post-quantum (Grover bound): 128.00 bits") || !strings.Contains(s, "Category 5") {
		t.Errorf("plain --show-pq output missing report: %q", s)
	}
}

func TestPQ_StdinParams(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseSecretOptions(&stdout, &stderr)
	o.StdinParams = true
	o.JSON = true
	o.stdin = strings.NewReader(`{"bytes": 24, "pq_category": 3}`)
	if err := runSecret(o); err != nil {
		t.Fatalf("runSecret: %v", err)
	}
	out := decodeJSON(t, stdout.Bytes())
	if out.PQCategory == nil || *out.PQCategory != 3 {
		t.Errorf("pq_category = %v, want 3 (24 bytes = 192 bits)", out.PQCategory)
	}
}

func TestPQ_AuditLogCarriesFields(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseSecretOptions(&stdout, &stderr)
	o.PQCategory = 5
	o.AuditLogPath = filepath.Join(t.TempDir(), "audit.jsonl")
	if err := runSecret(o); err != nil {
		t.Fatalf("runSecret: %v", err)
	}
	b, err := os.ReadFile(o.AuditLogPath)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(b), `"pq_category":5`) {
		t.Errorf("audit log missing pq_category: %s", b)
	}
}

func TestPQ_EntropyShowPQ(t *testing.T) {
	var stdout, stderr bytes.Buffer
	o := baseEntropyOptions(&stdout, &stderr)
	o.Password = "Tr0ub4dor&3"
	o.JSON = true
	o.ShowPQ = true
	if err := runEntropy(o); err != nil {
		t.Fatalf("runEntropy: %v", err)
	}
	out := decodeJSON(t, stdout.Bytes())
	if out.PQCategory == nil || *out.PQCategory != 0 {
		t.Errorf("pq_category = %v, want 0", out.PQCategory)
	}
	if out.PQSecurityBits == nil || *out.PQSecurityBits != out.EntropyBits/2 {
		t.Errorf("pq_security_bits = %v, want entropy/2", out.PQSecurityBits)
	}
}

func TestPQ_FlagsRegistered(t *testing.T) {
	for name, cmd := range map[string]*cobra.Command{
		"password":   newPasswordCmd(),
		"passphrase": newPassphraseCmd(),
		"secret":     newSecretCmd(),
		"api-key":    newAPIKeyCmd(),
	} {
		for _, f := range []string{"pq-category", "show-pq"} {
			if cmd.Flags().Lookup(f) == nil {
				t.Errorf("%s: flag %q not registered", name, f)
			}
		}
	}
	if newPINCmd().Flags().Lookup("pq-category") != nil {
		t.Error("pin must not accept --pq-category (no PIN can reach Category 1)")
	}
	if newPINCmd().Flags().Lookup("show-pq") == nil {
		t.Error("pin: --show-pq not registered")
	}
	if newEntropyCmd().Flags().Lookup("show-pq") == nil {
		t.Error("entropy: --show-pq not registered")
	}
}

// Regression: errCtx used to snapshot commonOpts before --stdin-params was
// applied, so emit() silently ignored stdin-supplied require_schema_version.
func TestStdinParams_RequireSchemaVersionHonored(t *testing.T) {
	cases := map[string]func(stdin string) error{
		"password": func(in string) error {
			var so, se bytes.Buffer
			o := baseOptions(&so, &se)
			o.StdinParams, o.stdin = true, strings.NewReader(in)
			return runPassword(o)
		},
		"secret": func(in string) error {
			var so, se bytes.Buffer
			o := baseSecretOptions(&so, &se)
			o.StdinParams, o.stdin = true, strings.NewReader(in)
			return runSecret(o)
		},
		"api-key": func(in string) error {
			var so, se bytes.Buffer
			o := baseAPIKeyOptions(&so, &se)
			o.StdinParams, o.stdin = true, strings.NewReader(in)
			return runAPIKey(o)
		},
		"passphrase": func(in string) error {
			var so, se bytes.Buffer
			o := basePassphraseOptions(&so, &se)
			o.StdinParams, o.stdin = true, strings.NewReader(in)
			return runPassphrase(o)
		},
		"pin": func(in string) error {
			var so, se bytes.Buffer
			o := basePINOptions(&so, &se)
			o.StdinParams, o.stdin = true, strings.NewReader(in)
			return runPIN(o)
		},
	}
	for name, run := range cases {
		in := `{"require_schema_version": 99}`
		if name == "pin" {
			in = `{"acknowledge_low_entropy": true, "require_schema_version": 99}`
		}
		if code := exitCode(t, run(in)); code != ExitInvalidArgs {
			t.Errorf("%s: exit = %d, want ExitInvalidArgs for schema mismatch via stdin", name, code)
		}
	}
}
