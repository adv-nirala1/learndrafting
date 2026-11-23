# Legal Drafter — App Description

## Short description

Legal Drafter is a browser-based drafting workspace for preparing and organizing High Court legal documents. It provides filing-style templates, an editable document canvas, Word and text/Markdown import, searchable draft and precedent libraries, print preview, and a small set of usage and storage indicators for demo testing.

## Full description

Legal Drafter helps a single owner create structured drafts for matters such as writ petitions, bail applications, public interest litigation, affidavits, vakalatnamas, and interim applications. Start from a document type, enter case details in guided fields, or import an existing `.doc`/`.docx`, `.txt`, or `.md` file and continue editing in the drafting workspace. The editor applies consistent filing-style formatting and includes page settings, print preview, and local autosave to the app's SQLite-backed library.

The Library keeps editable drafts separate from imported prior-case references. Search can find saved drafts and passages in the reference library; a precedent can be opened read-only and copied into a new working draft. The help control can surface relevant drafting guidance from the bundled Chhattisgarh High Court rules document. A demo usage panel shows request volume, database size, and stored reference-file size without recording search terms or document text.

## Intended demo use

- Designed for a single owner and a small local test group using one app instance.
- Supports up to five imported files per batch, each up to 50 MB, with a 250 MB combined request cap.
- Stores application data on the machine or persistent private volume configured for the app.
- Treats precedent search and category detection as drafting aids. Users must verify facts, authorities, and current law.

This build is a local single-owner demo. It is not currently configured or reviewed as a public multi-user legal service.
