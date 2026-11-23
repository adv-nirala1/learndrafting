package com.example.legal_drafter.cases;

import java.time.Instant;
import java.util.UUID;

public record CaseDraft(
		UUID id,
		String title,
		String facts,
		String grounds,
		String procedure,
		String requestedRelief,
		Instant createdAt,
		Instant updatedAt) {
}
