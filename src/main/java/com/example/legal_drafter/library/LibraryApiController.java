package com.example.legal_drafter.library;

import java.io.IOException;
import java.sql.SQLException;
import java.util.List;

import com.example.legal_drafter.cases.CaseDraftService;
import com.example.legal_drafter.cases.CaseDraftSummary;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class LibraryApiController {

	private static final Logger LOGGER = LoggerFactory.getLogger(LibraryApiController.class);

	private final LibraryDraftService draftService;
	private final CaseDraftService caseDraftService;
	private final PriorCaseLibraryService priorCaseService;

	public LibraryApiController(
			LibraryDraftService draftService,
			CaseDraftService caseDraftService,
			PriorCaseLibraryService priorCaseService) {
		this.draftService = draftService;
		this.caseDraftService = caseDraftService;
		this.priorCaseService = priorCaseService;
	}

	@GetMapping("/api/csrf")
	public CsrfDetails csrf(CsrfToken token) {
		return new CsrfDetails(token.getHeaderName(), token.getToken());
	}

	@GetMapping("/api/drafts")
	public List<LibraryDraft> drafts() throws SQLException {
		return draftService.findAll();
	}

	@GetMapping("/api/cases/search")
	public List<CaseDraftSummary> searchNewCaseDrafts(@RequestParam(defaultValue = "") String q) throws IOException {
		try {
			return caseDraftService.searchSummaries(q);
		} catch (IllegalArgumentException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
		}
	}

	@PutMapping("/api/drafts/{id}")
	public LibraryDraft saveDraft(@PathVariable String id, @RequestBody LibraryDraft draft) throws SQLException {
		if (draft == null || !id.equals(draft.id())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Draft identifier does not match.");
		}
		try {
			return draftService.save(draft);
		} catch (IllegalArgumentException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
		}
	}

	@DeleteMapping("/api/drafts/{id}")
	public ResponseEntity<Void> deleteDraft(@PathVariable String id) throws SQLException {
		return draftService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
	}

	@GetMapping("/api/prior-cases/search")
	public List<PriorCasePassage> searchPriorCases(@RequestParam(defaultValue = "") String q) throws SQLException {
		try {
			return priorCaseService.search(q);
		} catch (IllegalArgumentException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
		}
	}

	@GetMapping("/api/prior-cases/library")
	public List<PriorCaseSummary> priorCaseLibrary() throws SQLException {
		return priorCaseService.listSummaries();
	}

	@GetMapping("/api/prior-cases/{id}")
	public PriorCasePreview priorCasePreview(@PathVariable long id) throws SQLException {
		PriorCaseDocument document = priorCaseService.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
		return new PriorCasePreview(
				document.id(), document.title(), document.extension(), document.caseNumber(), document.court(),
				document.decisionDate(), document.extractionStatus(), document.caseCategory(), document.topicTags(),
				document.sourceFiles(), document.sections());
	}

	@org.springframework.web.bind.annotation.PostMapping(
			value = "/api/prior-cases/import",
			consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
	public PriorImportResult importPriorCases(@RequestParam("files") List<MultipartFile> files) {
		try {
			return priorCaseService.importUploads(files);
		} catch (IllegalArgumentException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
		} catch (IOException | SQLException exception) {
			LOGGER.warn("Prior-case upload failed ({}).", exception.getClass().getSimpleName());
			throw new ResponseStatusException(
					HttpStatus.INTERNAL_SERVER_ERROR, "Import failed. Document text is not included in logs or errors.");
		}
	}

	public record CsrfDetails(String headerName, String token) {
	}
}
