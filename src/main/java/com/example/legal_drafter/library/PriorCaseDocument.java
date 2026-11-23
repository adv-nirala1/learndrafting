package com.example.legal_drafter.library;

import java.util.List;

public record PriorCaseDocument(
		long id,
		String title,
		String extension,
		String storedFileName,
		String caseNumber,
		String court,
		String decisionDate,
		String extractionStatus,
		String caseCategory,
		String topicTags,
		boolean categoryReviewed,
		List<String> sourceFiles,
		List<PriorCaseSection> sections) {
}
