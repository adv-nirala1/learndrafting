package com.example.legal_drafter.library;

import tools.jackson.databind.JsonNode;

public record LibraryDraft(
		String id,
		String type,
		String name,
		String pname,
		String ref,
		long created,
		long updated,
		JsonNode data) {
}
