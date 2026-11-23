package com.example.legal_drafter.cases;

import java.time.Instant;

public record CaseDraftSummary(String id, String title, Instant updatedAt, String section, String excerpt) {
}
