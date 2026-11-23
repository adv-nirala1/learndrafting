package com.example.legal_drafter.library;

public record PriorCasePassage(
		long documentId,
		String title,
		String extension,
		String caseNumber,
		String court,
		String decisionDate,
		String caseCategory,
		String topicTags,
		String sectionType,
		String heading,
		String excerpt) {
}
