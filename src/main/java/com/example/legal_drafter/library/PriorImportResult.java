package com.example.legal_drafter.library;

public record PriorImportResult(
		int imported,
		int duplicates,
		int lockFilesSkipped,
		int emptyFilesSkipped,
		int unsupportedFilesSkipped,
		int oversizedFilesSkipped,
		int extractionFailures,
		int sectionsCreated) {
}
