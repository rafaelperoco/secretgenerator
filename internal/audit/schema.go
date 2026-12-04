// Package audit defines the machine-readable output schema and the
// append-only audit log format. The schema version is part of the public
// contract: any breaking change to Output requires bumping SchemaVersion.
package audit

// SchemaVersion is the current output schema version. Increment on any
// breaking change to the Output struct (renamed/removed fields, changed
// semantics). Adding optional fields is non-breaking and does not require
// a bump.
const SchemaVersion = 1

// CrackTimeEstimate mirrors policy.CrackTimeEstimate but lives here so the
// audit package owns the on-the-wire shape. The duplication is intentional:
// it keeps internal/audit free of policy-package dependencies and makes the
// JSON contract self-contained.
type CrackTimeEstimate struct {
	ProfileID     string  `json:"profile_id"`
	Description   string  `json:"description"`
	Seconds       float64 `json:"seconds"`
	HumanReadable string  `json:"human_readable"`
}

// Error is the structured failure shape emitted in JSON mode when the CLI
// cannot produce a credential. Adding this field is additive and stays
// within schema-v1: pre-existing consumers that ignore unknown fields are
// unaffected.
//
// Code is a stable, versioned string identifier (E_INVALID_ARGS,
// E_ENTROPY_TOO_LOW, E_RNG_FAILURE, E_CHARSET_EMPTY, E_CLASS_IMPOSSIBLE).
// Agents should branch on Code rather than parsing Message, which is
// English prose intended for human consumption. Hint is a one-line
// remediation suggestion in the same prose register as Message; consumers
// are free to ignore it.
type Error struct {
	Code    string `json:"code"`
	Message string `json:"message"`
	Hint    string `json:"hint,omitempty"`
}

// Output is the JSON document emitted on stdout when --json is set. It is
// also the basis (with the password redacted) for an audit-log entry.
//
// PQSecurityBits and PQCategory are pointers so that an opt-in report
// (--show-pq or --pq-category) can emit a legitimate zero (a credential
// below NIST PQC Category 1) while the fields stay absent by default.
//
// On the success path Error is nil and Password/Length/CharsetID/etc. are
// populated. On the failure path Error is populated and Password is empty;
// the build-identity fields (Version, Commit, BuildDate, RequestID,
// TimestampUTC, Subcommand) are always set so consumers can correlate the
// failure with a specific binary version and an audit log entry.
type Output struct {
	SchemaVersion      int                 `json:"schema_version"`
	Password           string              `json:"password,omitempty"`
	Length             int                 `json:"length,omitempty"`
	CharsetID          string              `json:"charset_id,omitempty"`
	CharsetSize        int                 `json:"charset_size,omitempty"`
	EntropyBits        float64             `json:"entropy_bits,omitempty"`
	ExcludedCount      int                 `json:"excluded_count,omitempty"`
	ExcludedSHA256     string              `json:"excluded_sha256,omitempty"`
	RequiredClasses    string              `json:"required_classes,omitempty"`
	Algorithm          string              `json:"algorithm,omitempty"`
	Subcommand         string              `json:"subcommand"`
	Version            string              `json:"version"`
	Commit             string              `json:"commit"`
	BuildDate          string              `json:"build_date"`
	RequestID          string              `json:"request_id"`
	TimestampUTC       string              `json:"timestamp_utc"`
	Warnings           []string            `json:"warnings,omitempty"`
	CrackTimeEstimates []CrackTimeEstimate `json:"crack_time_estimates,omitempty"`
	PQSecurityBits     *float64            `json:"pq_security_bits,omitempty"`
	PQCategory         *int                `json:"pq_category,omitempty"`
	Error              *Error              `json:"error,omitempty"`
}

// LogEntry is the redacted form written to the audit log file. It is
// derived from Output but never carries the password in plaintext: only
// its SHA-256 for post-hoc correlation.
type LogEntry struct {
	SchemaVersion      int                 `json:"schema_version"`
	PasswordSHA256     string              `json:"password_sha256"`
	Length             int                 `json:"length"`
	CharsetID          string              `json:"charset_id"`
	CharsetSize        int                 `json:"charset_size"`
	EntropyBits        float64             `json:"entropy_bits"`
	ExcludedCount      int                 `json:"excluded_count"`
	ExcludedSHA256     string              `json:"excluded_sha256,omitempty"`
	RequiredClasses    string              `json:"required_classes,omitempty"`
	Algorithm          string              `json:"algorithm"`
	Subcommand         string              `json:"subcommand"`
	Version            string              `json:"version"`
	Commit             string              `json:"commit"`
	BuildDate          string              `json:"build_date"`
	RequestID          string              `json:"request_id"`
	TimestampUTC       string              `json:"timestamp_utc"`
	Warnings           []string            `json:"warnings,omitempty"`
	CrackTimeEstimates []CrackTimeEstimate `json:"crack_time_estimates,omitempty"`
	PQSecurityBits     *float64            `json:"pq_security_bits,omitempty"`
	PQCategory         *int                `json:"pq_category,omitempty"`
}

// LogFromOutput projects an Output into a LogEntry, replacing the
// plaintext password with passwordSHA256 (caller-supplied so this package
// has no opinion on hashing strategy beyond what callers do).
func LogFromOutput(o Output, passwordSHA256 string) LogEntry {
	return LogEntry{
		SchemaVersion:      o.SchemaVersion,
		PasswordSHA256:     passwordSHA256,
		Length:             o.Length,
		CharsetID:          o.CharsetID,
		CharsetSize:        o.CharsetSize,
		EntropyBits:        o.EntropyBits,
		ExcludedCount:      o.ExcludedCount,
		ExcludedSHA256:     o.ExcludedSHA256,
		RequiredClasses:    o.RequiredClasses,
		Algorithm:          o.Algorithm,
		Subcommand:         o.Subcommand,
		Version:            o.Version,
		Commit:             o.Commit,
		BuildDate:          o.BuildDate,
		RequestID:          o.RequestID,
		TimestampUTC:       o.TimestampUTC,
		Warnings:           o.Warnings,
		CrackTimeEstimates: o.CrackTimeEstimates,
		PQSecurityBits:     o.PQSecurityBits,
		PQCategory:         o.PQCategory,
	}
}
