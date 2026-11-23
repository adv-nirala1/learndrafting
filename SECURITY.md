# Local security and data handling

The app is intended for one owner on one computer. It binds to `127.0.0.1`, requires an owner login, uses
Spring Security CSRF protection, and stores the owner password as a BCrypt hash. The first-run setup creates
the only account. Do not expose the app through a public or shared network.

## Data location and encryption

By default, app data is kept in `%LOCALAPPDATA%\LegalDrafter\data`. Set `LEGAL_DRAFTER_DATA_DIR` to use
another directory. The folder contains the owner credential file, new-case drafts, the SQLite database
(including editor drafts and extracted prior-case passages), and imported Word-file copies. The app does not
encrypt files or detect disk encryption. Restrict Windows access to your account and keep this directory on
a volume protected by BitLocker or equivalent full-disk encryption.

## Imports, downloads, and logs

Only the authenticated owner can search, upload, download, export, or delete documents. Uploads require a
valid session and CSRF token. Demo imports accept up to five files at a time, with a 50 MB per-file limit
and a 250 MB combined request limit. Temporary upload files are staged under the app data
directory. Stored paths use generated SHA-256 names rather than supplied filenames; original names are kept
only as display/provenance metadata. Word extraction limits text to one million characters per document.
Malformed or encrypted files may fail extraction. Do not upload documents you are not authorized to store.

Imported files are parsed locally; content is not sent to a cloud service. The app avoids logging document
text, search terms, retrieved passages, credentials, or tokens. Search and import errors should not disclose
document content. Keep server logs and downloaded backups private.

The Library's demo usage panel counts requests in memory and shows file/database sizes. It does not store
request paths, search terms, or document text in those counters, and the counters reset when the server restarts.

## Search and legal review

Prior-case documents are stored separately from new-case drafts. Search and heuristic category suggestions
are local retrieval aids, not model training or legal conclusions. Prior cases may be outdated or contain
errors. Verify every authority, quotation, date, and proposition against an authoritative current source.
Ollama drafting is not connected in this build.

## Backups, deletion, and retention

The Library does not display a whole-app backup control. The server still contains an authenticated backup
API endpoint; any ZIP it returns is not encrypted and must be kept private. This build does not provide
automatic backups or a restore workflow. Store database copies and exported drafts only in protected
locations, and verify a manual recovery procedure before relying on it.

There is no automatic expiration. The owner can delete a saved new-case draft or delete an indexed prior-case
document. Deleting a prior-case record removes its indexed passages and the app-managed document copy, but
does not change source files in the original import folder or erase copies in backups. Deletion is not secure
erasure; SQLite free pages and other copies may retain old data.

This local-only setup is not designed for multiple users or network deployment. Review access controls and
encryption before storing real client material.
