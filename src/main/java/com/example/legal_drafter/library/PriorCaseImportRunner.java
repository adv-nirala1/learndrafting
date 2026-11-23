package com.example.legal_drafter.library;

import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "legal-drafter.library.import-on-startup", havingValue = "true")
public class PriorCaseImportRunner implements ApplicationRunner {

	private final PriorCaseLibraryService libraryService;
	private final String importDirectory;

	public PriorCaseImportRunner(
			PriorCaseLibraryService libraryService,
			@Value("${legal-drafter.library.import-directory:}") String importDirectory) {
		this.libraryService = libraryService;
		this.importDirectory = importDirectory;
	}

	@Override
	public void run(ApplicationArguments arguments) throws Exception {
		if (importDirectory == null || importDirectory.isBlank()) {
			throw new IllegalStateException("Set the local prior-case import directory before running an import.");
		}
		libraryService.importDirectory(Path.of(importDirectory));
	}
}
