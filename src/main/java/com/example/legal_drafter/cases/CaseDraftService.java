package com.example.legal_drafter.cases;

import java.io.IOException;
import java.util.ArrayList;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.UUID;

import org.springframework.stereotype.Service;

@Service
public class CaseDraftService {

	private static final int MAX_TITLE_LENGTH = 120;
	private static final int MAX_SECTION_LENGTH = 50_000;
	private static final Pattern SEARCH_WORD = Pattern.compile("[\\p{L}\\p{N}]{2,}");
	private static final int MAX_SEARCH_RESULTS = 100;

	private final CaseDraftStore store;

	public CaseDraftService(CaseDraftStore store) {
		this.store = store;
	}

	public List<CaseDraft> findAll() throws IOException {
		return store.findAll();
	}

	public Optional<CaseDraft> findById(UUID id) throws IOException {
		return store.findById(id);
	}

	public List<CaseDraftSummary> searchSummaries(String query) throws IOException {
		if (query != null && query.length() > 200) {
			throw new IllegalArgumentException("Search text must be 200 characters or fewer.");
		}
		boolean hasQuery = query != null && !query.isBlank();
		List<List<String>> groups = searchGroups(query);
		List<CaseDraftSummary> matches = new ArrayList<>();
		if (hasQuery && groups.isEmpty()) {
			return List.of();
		}

		for (CaseDraft draft : findAll()) {
			List<SearchField> fields = fieldsOf(draft);
			String searchable = fields.stream()
					.map(field -> field.text().toLowerCase(Locale.ROOT))
					.reduce("", (left, right) -> left + " " + right);
			if (hasQuery && groups.stream().noneMatch(group ->
					group.stream().allMatch(searchable::contains))) {
				continue;
			}

			SearchField excerptField = fields.get(0);
			if (hasQuery) {
				excerptField = fields.stream()
						.filter(field -> groups.stream().anyMatch(group ->
								group.stream().allMatch(word -> field.text().toLowerCase(Locale.ROOT).contains(word))))
						.findFirst()
						.orElseGet(() -> fields.stream()
								.filter(field -> groups.stream().flatMap(List::stream)
										.anyMatch(word -> field.text().toLowerCase(Locale.ROOT).contains(word)))
								.findFirst()
								.orElse(fields.get(0)));
			}
			matches.add(new CaseDraftSummary(
					draft.id().toString(), draft.title(), draft.updatedAt(), excerptField.label(),
					hasQuery ? excerpt(excerptField.text(), groups) : ""));
			if (matches.size() == MAX_SEARCH_RESULTS) {
				break;
			}
		}
		return List.copyOf(matches);
	}

	public List<String> validate(CaseDraftForm form) {
		List<String> errors = new ArrayList<>();
		if (form.getTitle() == null || form.getTitle().isBlank()) {
			errors.add("Enter a case title.");
		} else if (form.getTitle().trim().length() > MAX_TITLE_LENGTH) {
			errors.add("The case title must be 120 characters or fewer.");
		}
		if (form.getFacts() == null || form.getFacts().isBlank()) {
			errors.add("Enter the facts for this new case.");
		}
		validateSection(form.getFacts(), "Facts", errors);
		validateSection(form.getGrounds(), "Grounds", errors);
		validateSection(form.getProcedure(), "Procedure", errors);
		validateSection(form.getRequestedRelief(), "Requested relief", errors);
		return errors;
	}

	public CaseDraft create(CaseDraftForm form) throws IOException {
		Instant now = Instant.now();
		CaseDraft draft = new CaseDraft(UUID.randomUUID(), cleanTitle(form.getTitle()), value(form.getFacts()),
				value(form.getGrounds()), value(form.getProcedure()), value(form.getRequestedRelief()), now, now);
		store.create(draft);
		return draft;
	}

	public CaseDraft update(CaseDraft existing, CaseDraftForm form) throws IOException {
		CaseDraft updated = new CaseDraft(existing.id(), cleanTitle(form.getTitle()), value(form.getFacts()),
				value(form.getGrounds()), value(form.getProcedure()), value(form.getRequestedRelief()),
				existing.createdAt(), Instant.now());
		store.update(updated);
		return updated;
	}

	public boolean delete(UUID id) throws IOException {
		return store.delete(id);
	}

	private static void validateSection(String text, String section, List<String> errors) {
		if (text != null && text.length() > MAX_SECTION_LENGTH) {
			errors.add(section + " must be 50,000 characters or fewer.");
		}
	}

	private static String cleanTitle(String title) {
		return title.trim();
	}

	private static String value(String text) {
		return text == null ? "" : text;
	}

	private static List<List<String>> searchGroups(String query) {
		if (query == null || query.isBlank()) {
			return List.of();
		}
		List<List<String>> groups = new ArrayList<>();
		for (String alternative : query.split("[,;]")) {
			List<String> words = new ArrayList<>();
			Matcher matcher = SEARCH_WORD.matcher(alternative.toLowerCase(Locale.ROOT));
			while (matcher.find()) {
				words.add(matcher.group());
			}
			if (!words.isEmpty()) {
				groups.add(List.copyOf(words));
			}
		}
		return List.copyOf(groups);
	}

	private static List<SearchField> fieldsOf(CaseDraft draft) {
		return List.of(
				new SearchField("Facts", draft.facts()),
				new SearchField("Grounds", draft.grounds()),
				new SearchField("Procedure", draft.procedure()),
				new SearchField("Requested relief", draft.requestedRelief()),
				new SearchField("Title", draft.title()));
	}

	private static String excerpt(String text, List<List<String>> groups) {
		String normalized = text.replaceAll("\\s+", " ").trim();
		String lower = normalized.toLowerCase(Locale.ROOT);
		int matchIndex = Integer.MAX_VALUE;
		for (List<String> group : groups) {
			for (String word : group) {
				int index = lower.indexOf(word);
				if (index >= 0) {
					matchIndex = Math.min(matchIndex, index);
				}
			}
		}
		if (matchIndex == Integer.MAX_VALUE) {
			return normalized.length() > 220 ? normalized.substring(0, 217) + "..." : normalized;
		}
		int start = Math.max(0, matchIndex - 70);
		int end = Math.min(normalized.length(), matchIndex + 150);
		return (start > 0 ? "..." : "") + normalized.substring(start, end) + (end < normalized.length() ? "..." : "");
	}

	private record SearchField(String label, String text) {
	}
}
