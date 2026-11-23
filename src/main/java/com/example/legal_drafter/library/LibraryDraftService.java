package com.example.legal_drafter.library;

import java.sql.SQLException;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

@Service
public class LibraryDraftService {

	private static final int MAX_DRAFT_JSON_CHARACTERS = 5 * 1024 * 1024;
	private static final Set<String> DRAFT_TYPES = Set.of(
			"bail", "abail", "wps", "wpc", "pil", "general", "whc", "wpl", "wpt", "wpa227", "wpcr",
			"writ_appeal", "first_appeal", "first_appeal_misc", "first_appeal_mat", "second_appeal", "misc_appeal",
			"mac", "civil_revision", "review_petition", "transfer_civil", "condonation", "interim", "mcc",
			"bail_objection", "covering_memo", "criminal_appeal", "acquittal_appeal", "criminal_revision", "crmp",
			"transfer_criminal", "criminal_reference", "contempt_case", "election_petition", "tax_case", "company_petition",
			"arbitration_application", "arbitration_request", "arbitration_appeal", "misc_petition", "civil_reference",
			"contempt", "caveat", "affidavit", "vakalatnama");

	private final PriorCaseDatabase database;

	public LibraryDraftService(PriorCaseDatabase database) {
		this.database = database;
	}

	public List<LibraryDraft> findAll() throws SQLException {
		return database.listLibraryDrafts();
	}

	public LibraryDraft save(LibraryDraft draft) throws SQLException {
		if (draft == null
				|| draft.id() == null || !draft.id().matches("[A-Za-z0-9_-]{1,128}")
				|| draft.type() == null || !DRAFT_TYPES.contains(draft.type())
				|| draft.name() == null || draft.name().length() > 120
				|| draft.pname() == null || draft.pname().length() > 500
				|| draft.ref() == null || draft.ref().length() > 1_000
				|| draft.created() < 0 || draft.updated() < 0
				|| draft.data() == null || !draft.data().isObject()
				|| draft.data().toString().length() > MAX_DRAFT_JSON_CHARACTERS) {
			throw new IllegalArgumentException("The draft is invalid or exceeds the supported size.");
		}
		database.saveLibraryDraft(draft);
		return draft;
	}

	public boolean delete(String id) throws SQLException {
		return database.deleteLibraryDraft(id);
	}
}
