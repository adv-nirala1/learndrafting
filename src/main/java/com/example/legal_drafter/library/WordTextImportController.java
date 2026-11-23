package com.example.legal_drafter.library;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class WordTextImportController {

	private static final long MAX_FILE_BYTES = 50L * 1024 * 1024;
	private final PriorCaseTextExtractor extractor;

	public WordTextImportController(PriorCaseTextExtractor extractor) {
		this.extractor = extractor;
	}

	@PostMapping("/api/drafts/import-text")
	public ImportedText importText(@RequestParam("file") MultipartFile upload) {
		String filename = upload.getOriginalFilename() == null ? "Imported document" : upload.getOriginalFilename();
		String lower = filename.toLowerCase(Locale.ROOT);
		if (!(lower.endsWith(".doc") || lower.endsWith(".docx"))) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a .doc or .docx Word document.");
		}
		if (upload.isEmpty() || upload.getSize() > MAX_FILE_BYTES) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The Word document is empty or exceeds 50 MB.");
		}
		Path staged = null;
		try {
			String extension = lower.endsWith(".docx") ? ".docx" : ".doc";
			staged = Files.createTempFile("legal-drafter-import-", extension);
			try (var input = upload.getInputStream()) {
				Files.copy(input, staged, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
			}
			String text = extractor.extract(staged);
			if (text.isBlank()) {
				throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "No readable text was found in this Word file.");
			}
			return new ImportedText(filename, text, classify(filename, text));
		} catch (ResponseStatusException exception) {
			throw exception;
		} catch (IOException | RuntimeException exception) {
			throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,
					"This Word file could not be read. Try saving it again as .docx.");
		} finally {
			if (staged != null) {
				try { Files.deleteIfExists(staged); } catch (IOException ignored) { }
			}
		}
	}

	private static String classify(String filename, String text) {
		String s = (filename + "\n" + text).toLowerCase(Locale.ROOT);
		if (has(s, "\\bW\\.?\\s*P\\.?\\s*\\(\\s*HC\\s*\\)") || s.contains("habeas corpus")) return "whc";
		if (s.contains("public interest litigation") || has(s, "\\bW\\.?\\s*P\\.?\\s*\\(\\s*PIL\\s*\\)")) return "pil";
		if (has(s, "\\bWPS\\b") || has(s, "\\bW\\.?\\s*P\\.?\\s*\\(\\s*S\\s*\\)") || s.contains("service matter")) return "wps";
		if (has(s, "\\bW\\.?\\s*P\\.?\\s*\\(\\s*L\\s*\\)") || s.contains("labour and industrial")) return "wpl";
		if (has(s, "\\bW\\.?\\s*P\\.?\\s*\\(\\s*T\\s*\\)") || s.contains("tax matter")) return "wpt";
		if (has(s, "\\bWPC\\b") || has(s, "\\bW\\.?\\s*P\\.?\\s*\\(\\s*C\\s*\\)") || s.contains("writ petition (civil)")) return "wpc";
		if (has(s, "W\\.?P\\.?\\s*\\(\\s*Art\\.?\\s*227\\s*\\)")) return "wpa227";
		if (has(s, "\\bW\\.?\\s*P\\.?\\s*\\(\\s*Cr\\.?\\s*\\)") || s.contains("writ petition (criminal")) return "wpcr";
		if (s.contains("writ appeal")) return "writ_appeal";
		if (s.contains("writ petition")) return has(s, "\\b(?:appointment|promotion|pension|seniority|service|post of)\\b") ? "wps" : "wpc";
		if (s.contains("first appeal") && s.contains("matrimonial")) return "first_appeal_mat";
		if (s.contains("first appeal") && s.contains("misc")) return "first_appeal_misc";
		if (s.contains("first appeal") || s.contains("f.a. no")) return "first_appeal";
		if (s.contains("second appeal") || s.contains("s.a. no")) return "second_appeal";
		if (s.contains("m.a.c.") || s.contains("compensation appeal")) return "mac";
		if (s.contains("miscellaneous appeal") || s.contains("m.a. no")) return "misc_appeal";
		if (s.contains("civil revision") || s.contains("c.r. no")) return "civil_revision";
		if (s.contains("review petition")) return "review_petition";
		if (s.contains("transfer petition") && s.contains("civil")) return "transfer_civil";
		if (s.contains("transfer petition") && s.contains("criminal")) return "transfer_criminal";
		if (s.contains("anticipatory bail") || s.contains("bail application (a)")
				|| s.contains("m.cr.c. (a)") || s.contains("m.cr.c.(a)")) return "abail";
		if (s.contains("bail application") || s.contains("regular bail") || s.contains("m.cr.c.")) return "bail";
		if (s.contains("criminal appeal") || s.contains("cr.a.")) return "criminal_appeal";
		if (s.contains("acquittal appeal") || s.contains("acq. app.")) return "acquittal_appeal";
		if (s.contains("criminal revision") || s.contains("cr.rev.")) return "criminal_revision";
		if (s.contains("criminal miscellaneous petition") || s.contains("cr.m.p.")) return "crmp";
		if (s.contains("criminal reference") || s.contains("cr. ref.")) return "criminal_reference";
		if (s.contains("contempt case")) return "contempt_case";
		if (s.contains("election petition") || s.contains("e.p.")) return "election_petition";
		if (s.contains("tax case")) return "tax_case";
		if (s.contains("company petition") || s.contains("comp. pet.")) return "company_petition";
		if (s.contains("arbitration request")) return "arbitration_request";
		if (s.contains("arbitration appeal")) return "arbitration_appeal";
		if (s.contains("arbitration application")) return "arbitration_application";
		if (s.contains("miscellaneous petition") || s.contains("m.cr.p.") || s.contains("c.p.cvt")) return "misc_petition";
		if (s.contains("civil reference") || s.contains("cvlref")) return "civil_reference";
		if (s.contains("interlocutory application") || s.contains("i.a.")) return "interim";
		if (s.contains("criminal revision")) return "criminal_revision";
		if (s.contains("contempt of court")) return "contempt";
		if (s.contains("caveat")) return "caveat";
		if (s.contains("vakalatnama")) return "vakalatnama";
		if (s.contains("affidavit")) return "affidavit";
		if (s.contains("miscellaneous civil case") || s.contains("m.c.c.")) return "mcc";
		if (has(s, "\\bW\\.?\\s*P\\.?\\s*\\(\\s*C\\s*\\)") || s.contains("writ petition (civil")) return "wpc";
		return "general";
	}

	private static boolean has(String text, String expression) {
		return Pattern.compile(expression, Pattern.CASE_INSENSITIVE).matcher(text).find();
	}
	public record ImportedText(String filename, String text, String type) { }
}
