package com.example.legal_drafter.library;

import java.util.List;

public record PriorCasePreview(
		long id,
		String title,
		String extension,
		String caseNumber,
		String court,
		String decisionDate,
		String extractionStatus,
		String caseCategory,
		String topicTags,
		List<String> sourceFiles,
		List<PriorCaseSection> sections) {
}
