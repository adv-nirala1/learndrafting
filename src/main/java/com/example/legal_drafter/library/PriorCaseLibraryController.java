package com.example.legal_drafter.library;

import java.io.IOException;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.sql.SQLException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriUtils;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/prior-cases")
public class PriorCaseLibraryController {

	private static final Logger LOGGER = LoggerFactory.getLogger(PriorCaseLibraryController.class);

	private final PriorCaseLibraryService libraryService;
	private final PriorCaseDatabase database;
	private final String importDirectory;

	public PriorCaseLibraryController(
			PriorCaseLibraryService libraryService,
			PriorCaseDatabase database,
			@Value("${legal-drafter.library.import-directory:}") String importDirectory) {
		this.libraryService = libraryService;
		this.database = database;
		this.importDirectory = importDirectory;
	}

	@GetMapping
	public String library(@RequestParam(defaultValue = "") String q, Model model) throws SQLException {
		if (!q.isBlank()) {
			return "redirect:/?q=" + UriUtils.encodeQueryParam(q, StandardCharsets.UTF_8);
		}
		model.addAttribute("documentCount", database.documentCount());
		model.addAttribute("sectionCount", database.sectionCount());
		model.addAttribute("importConfigured", importDirectory != null && !importDirectory.isBlank());
		return "prior-cases/list";
	}

	@PostMapping("/import")
	public String importDocuments(RedirectAttributes redirectAttributes) {
		if (importDirectory == null || importDirectory.isBlank()) {
			redirectAttributes.addFlashAttribute("error", "Set LEGAL_DRAFTER_IMPORT_DIR to a local folder, then restart the app.");
			return "redirect:/prior-cases";
		}

		try {
			PriorImportResult result = libraryService.importDirectory(Path.of(importDirectory));
			redirectAttributes.addFlashAttribute("message",
					"Import finished: " + result.imported() + " documents added, " + result.duplicates()
							+ " duplicate sources linked, " + result.sectionsCreated() + " passages indexed, and "
							+ result.extractionFailures() + " extraction failures.");
		} catch (IOException | SQLException | InvalidPathException exception) {
			LOGGER.warn("Prior-case import could not be completed ({}).", exception.getClass().getSimpleName());
			redirectAttributes.addFlashAttribute("error",
					"Import could not be completed. Check the configured local folder and application log; document text is not logged.");
		}
		return "redirect:/prior-cases";
	}

	@GetMapping("/{id}")
	public String detail(@PathVariable long id, Model model) throws SQLException {
		PriorCaseDocument document = libraryService.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
		model.addAttribute("document", document);
		return "prior-cases/detail";
	}

	@GetMapping("/{id}/download")
	public ResponseEntity<Resource> download(@PathVariable long id) throws SQLException {
		PriorCaseDocument document = libraryService.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
		if (document.storedFileName() == null || document.storedFileName().isBlank()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		try {
			String filename = document.sourceFiles().isEmpty()
					? document.title() + document.extension()
					: document.sourceFiles().get(0);
			MediaType type = document.extension().equalsIgnoreCase(".docx")
					? MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document")
					: MediaType.parseMediaType("application/msword");
			return ResponseEntity.ok()
					.contentType(type)
					.header("Content-Disposition",
							ContentDisposition.attachment().filename(filename, StandardCharsets.UTF_8).build().toString())
					.body(new FileSystemResource(libraryService.resolveSourceFile(document)));
		} catch (IOException exception) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
	}

	@PostMapping("/{id}/metadata")
	public String updateMetadata(
			@PathVariable long id,
			@RequestParam String title,
			@RequestParam(defaultValue = "") String caseNumber,
			@RequestParam(defaultValue = "") String court,
			@RequestParam(defaultValue = "") String decisionDate,
			@RequestParam(defaultValue = "Unclassified") String caseCategory,
			@RequestParam(defaultValue = "") String topicTags,
			RedirectAttributes redirectAttributes) throws SQLException {
		PriorCaseDocument document = libraryService.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

		String cleanedTitle = title.trim();
		String cleanedCaseNumber = caseNumber.trim();
		String cleanedCourt = court.trim();
		String cleanedDecisionDate = decisionDate.trim();
		String cleanedCategory = caseCategory.trim();
		String cleanedTopics = topicTags.trim();
		if (cleanedTitle.isEmpty() || cleanedTitle.length() > 200
				|| cleanedCaseNumber.length() > 100 || cleanedCourt.length() > 150
				|| cleanedCategory.isEmpty() || cleanedCategory.length() > 100 || cleanedTopics.length() > 500) {
			redirectAttributes.addFlashAttribute("error", "One or more metadata fields are blank or exceed the allowed length.");
			return "redirect:/prior-cases/" + id;
		}
		if (!cleanedDecisionDate.isEmpty()) {
			try {
				cleanedDecisionDate = LocalDate.parse(cleanedDecisionDate).toString();
			} catch (DateTimeParseException exception) {
				redirectAttributes.addFlashAttribute("error", "Enter the decision date as YYYY-MM-DD or leave it blank.");
				return "redirect:/prior-cases/" + id;
			}
		}

		if (!libraryService.updateMetadata(id, cleanedTitle, cleanedCaseNumber, cleanedCourt, cleanedDecisionDate,
				cleanedCategory, cleanedTopics)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		redirectAttributes.addFlashAttribute("message", "Metadata saved. Verify it against the original document.");
		return "redirect:/prior-cases/" + id;
	}

	@GetMapping("/{id}/delete")
	public String confirmDelete(@PathVariable long id, Model model) throws SQLException {
		PriorCaseDocument document = libraryService.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
		model.addAttribute("document", document);
		return "prior-cases/delete";
	}

	@PostMapping("/{id}/delete")
	public String deleteDocument(@PathVariable long id, RedirectAttributes redirectAttributes)
			throws SQLException, IOException {
		if (!libraryService.deleteDocument(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		redirectAttributes.addFlashAttribute("message",
				"Indexed document and passages deleted. Original source files were not changed.");
		return "redirect:/prior-cases";
	}
}
