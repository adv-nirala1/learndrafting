package com.example.legal_drafter.library;

public record PriorCaseSummary(long id, String title, String extension, String caseNumber,
		String court, String decisionDate, String extractionStatus, String caseCategory,
		String topicTags, String sourceFilename) { }
