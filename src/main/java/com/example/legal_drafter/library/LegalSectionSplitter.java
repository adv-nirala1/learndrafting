package com.example.legal_drafter.library;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

@Component
public class LegalSectionSplitter {

	private static final int MAX_CHUNK_LENGTH = 3_000;
	private static final int CHUNK_OVERLAP = 250;
	private static final Pattern LINES = Pattern.compile("(?m)^([^\\r\\n]{1,140})$");

	public List<PriorCaseSection> split(String documentText) {
		if (documentText == null || documentText.isBlank()) {
			return List.of();
		}

		List<Heading> headings = findHeadings(documentText);
		List<PriorCaseSection> sections = new ArrayList<>();
		if (headings.isEmpty()) {
			addChunks(sections, "document_text", "Document text", documentText);
			return List.copyOf(sections);
		}

		Heading first = headings.get(0);
		addChunks(sections, "introduction", "Text before first recognized heading",
				documentText.substring(0, first.start()));
		for (int index = 0; index < headings.size(); index++) {
			Heading heading = headings.get(index);
			int contentStart = heading.end();
			int contentEnd = index + 1 < headings.size() ? headings.get(index + 1).start() : documentText.length();
			addChunks(sections, heading.type(), heading.text(), documentText.substring(contentStart, contentEnd));
		}
		return List.copyOf(sections);
	}

	private static List<Heading> findHeadings(String text) {
		List<Heading> headings = new ArrayList<>();
		Matcher matcher = LINES.matcher(text);
		while (matcher.find()) {
			String line = matcher.group(1).trim();
			String type = classify(line);
			if (type != null) {
				headings.add(new Heading(matcher.start(), matcher.end(), line, type));
			}
		}
		return headings;
	}

	private static String classify(String line) {
		String normalized = line.toUpperCase(Locale.ROOT)
				.replaceFirst("^\\d+(?:\\.\\d+)*[.)]?\\s*", "")
				.replaceAll("[\\s:.-]+$", "")
				.replaceAll("\\s+", " ")
				.trim();

		if (normalized.matches("FACTS(?: OF (?:THE )?CASE)?|BRIEF FACTS")) {
			return "facts";
		}
		if (normalized.matches("GROUNDS?(?: FOR [A-Z ]{1,60})?")) {
			return "grounds";
		}
		if (normalized.matches("PRAYER(?: FOR [A-Z ]{1,60})?|RELIEFS? SOUGHT|RELIEF")) {
			return "relief";
		}
		if (normalized.matches("SYNOPSIS|BRIEF SYNOPSIS")) {
			return "synopsis";
		}
		if (normalized.matches("LIST OF DATES(?: AND EVENTS)?|DATES AND EVENTS|DATE AND EVENTS|CHRONOLOGY")) {
			return "dates_and_events";
		}
		if (normalized.matches("PROSECUTION STORY|CASE OF THE PROSECUTION")) {
			return "prosecution_story";
		}
		if (normalized.matches("PROCEDURE|PROCEDURAL HISTORY|PROCEDURAL BACKGROUND")) {
			return "procedure";
		}
		if (normalized.matches("AFFIDAVIT|AFFIDAVIT IN SUPPORT")) {
			return "affidavit";
		}
		return null;
	}

	private static void addChunks(List<PriorCaseSection> sections, String type, String heading, String content) {
		String normalized = content == null ? "" : content.strip();
		if (normalized.isEmpty()) {
			return;
		}

		int start = 0;
		while (start < normalized.length()) {
			int end = Math.min(start + MAX_CHUNK_LENGTH, normalized.length());
			if (end < normalized.length()) {
				int paragraphBreak = normalized.lastIndexOf('\n', end);
				if (paragraphBreak > start + MAX_CHUNK_LENGTH / 2) {
					end = paragraphBreak;
				}
			}
			if (end <= start) {
				end = Math.min(start + MAX_CHUNK_LENGTH, normalized.length());
			}

			sections.add(new PriorCaseSection(0, sections.size(), type, heading,
					normalized.substring(start, end).strip()));
			if (end == normalized.length()) {
				break;
			}
			start = Math.max(start + 1, end - CHUNK_OVERLAP);
		}
	}

	private record Heading(int start, int end, String text, String type) {
	}
}
