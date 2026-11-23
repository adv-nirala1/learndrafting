package com.example.legal_drafter.library;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.DirectoryStream;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.SQLException;
import java.text.Normalizer;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.apache.poi.EncryptedDocumentException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PriorCaseLibraryService {

	private static final Logger LOGGER = LoggerFactory.getLogger(PriorCaseLibraryService.class);
	private static final long MAX_SOURCE_FILE_SIZE = 50L * 1024 * 1024;
	private static final int MAX_FILES_PER_IMPORT = 5;

	private final PriorCaseDatabase database;
	private final PriorCaseTextExtractor textExtractor;
	private final LegalSectionSplitter sectionSplitter;
	private final PriorCaseCategorizer categorizer;
	private final PriorDocumentFileStore fileStore;

	public PriorCaseLibraryService(
			PriorCaseDatabase database,
			PriorCaseTextExtractor textExtractor,
			LegalSectionSplitter sectionSplitter,
			PriorCaseCategorizer categorizer,
			PriorDocumentFileStore fileStore) {
		this.database = database;
		this.textExtractor = textExtractor;
		this.sectionSplitter = sectionSplitter;
		this.categorizer = categorizer;
		this.fileStore = fileStore;
	}

	public PriorImportResult importDirectory(Path configuredDirectory) throws IOException, SQLException {
		if (!Files.isDirectory(configuredDirectory, LinkOption.NOFOLLOW_LINKS)) {
			throw new IOException("The configured import location must be an existing local folder.");
		}

		Path directory = configuredDirectory.toRealPath(LinkOption.NOFOLLOW_LINKS);
		List<Path> files = new ArrayList<>();
		int supportedFiles = 0;
		try (DirectoryStream<Path> entries = Files.newDirectoryStream(directory)) {
			for (Path entry : entries) {
				files.add(entry);
				String filename = safeFilename(entry.getFileName().toString());
				if (!filename.startsWith("~$") && Files.isRegularFile(entry, LinkOption.NOFOLLOW_LINKS)
						&& isSupported(extensionOf(filename)) && ++supportedFiles > MAX_FILES_PER_IMPORT) {
					throw new IOException("The configured import folder contains more than 5 Word files.");
				}
			}
		}
		files.sort(Comparator.comparing(path -> path.getFileName().toString(), String.CASE_INSENSITIVE_ORDER));

		ImportCounts counts = new ImportCounts();
		for (Path file : files) {
			String filename = safeFilename(file.getFileName().toString());
			if (filename.startsWith("~$")) {
				counts.lockFilesSkipped++;
				continue;
			}
			if (!Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS)) {
				counts.unsupportedFilesSkipped++;
				continue;
			}

			String extension = extensionOf(filename);
			if (!isSupported(extension)) {
				counts.unsupportedFilesSkipped++;
				continue;
			}

			try {
				long size = Files.size(file);
				Instant modified = Files.getLastModifiedTime(file, LinkOption.NOFOLLOW_LINKS).toInstant();
				if (size == 0) {
					counts.emptyFilesSkipped++;
				} else if (size > MAX_SOURCE_FILE_SIZE) {
					counts.oversizedFilesSkipped++;
				} else {
					importOne(file, filename, extension, size, modified, counts);
				}
			} catch (IOException exception) {
				counts.extractionFailures++;
				LOGGER.warn("A prior-case file could not be inspected ({}).", exception.getClass().getSimpleName());
			}
		}
		return report(counts);
	}

	public PriorImportResult importUploads(List<MultipartFile> files) throws IOException, SQLException {
		if (files == null || files.isEmpty()) {
			throw new IllegalArgumentException("Select at least one Word document.");
		}
		if (files.size() > MAX_FILES_PER_IMPORT) {
			throw new IllegalArgumentException("Select no more than 5 files per import.");
		}
		long totalBytes = files.stream().mapToLong(MultipartFile::getSize).sum();
		if (totalBytes > 250L * 1024 * 1024) {
			throw new IllegalArgumentException("The combined upload must not exceed 250 MB.");
		}

		ImportCounts counts = new ImportCounts();
		for (MultipartFile upload : files) {
			String filename = safeFilename(upload.getOriginalFilename());
			if (filename.isBlank()) {
				counts.extractionFailures++;
				continue;
			}
			if (filename.startsWith("~$")) {
				counts.lockFilesSkipped++;
				continue;
			}
			String extension = extensionOf(filename);
			if (!isSupported(extension)) {
				counts.unsupportedFilesSkipped++;
				continue;
			}

			long size = upload.getSize();
			if (size == 0 || upload.isEmpty()) {
				counts.emptyFilesSkipped++;
				continue;
			}
			if (size > MAX_SOURCE_FILE_SIZE) {
				counts.oversizedFilesSkipped++;
				continue;
			}

			Path stagedFile = fileStore.createTemporaryFile(extension);
			try {
				try (InputStream input = upload.getInputStream()) {
					Files.copy(input, stagedFile, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
				}
				importOne(stagedFile, filename, extension, size, Instant.now(), counts);
			} catch (IOException exception) {
				counts.extractionFailures++;
				LOGGER.warn("A prior-case upload could not be processed ({}).", exception.getClass().getSimpleName());
			} finally {
				Files.deleteIfExists(stagedFile);
			}
		}
		return report(counts);
	}

	private void importOne(
			Path file, String filename, String extension, long size, Instant modified, ImportCounts counts)
			throws IOException, SQLException {
		String sha256;
		try {
			sha256 = sha256(file);
		} catch (IOException exception) {
			counts.extractionFailures++;
			LOGGER.warn("A prior-case file could not be read ({}).", exception.getClass().getSimpleName());
			return;
		}

		Optional<Long> existingId = database.findDocumentIdByHash(sha256);
		if (existingId.isPresent()) {
			database.addSourceAlias(existingId.get(), filename, size, modified);
			counts.duplicates++;
			return;
		}

		String extractedText;
		String extractionStatus;
		try {
			extractedText = textExtractor.extract(file);
			extractionStatus = extractedText.isBlank() ? "NO_TEXT" : "READY";
		} catch (IOException | EncryptedDocumentException | IllegalArgumentException exception) {
			counts.extractionFailures++;
			extractionStatus = "FAILED";
			extractedText = "";
			LOGGER.warn("Prior-case text extraction failed ({}).", exception.getClass().getSimpleName());
		}

		List<PriorCaseSection> sections = sectionSplitter.split(extractedText);
		CategorySuggestion suggestion = categorizer.suggest(filename, extractedText);
		String storedFileName = fileStore.store(file, sha256, extension);
		counts.sectionsCreated += database.insertDocument(
				sha256, filename, extension, size, modified, extractionStatus, extractedText.length(),
				suggestion, storedFileName, sections);
		counts.imported++;
	}

	private PriorImportResult report(ImportCounts counts) {
		PriorImportResult result = new PriorImportResult(counts.imported, counts.duplicates, counts.lockFilesSkipped,
				counts.emptyFilesSkipped, counts.unsupportedFilesSkipped, counts.oversizedFilesSkipped,
				counts.extractionFailures, counts.sectionsCreated);
		LOGGER.info("Prior-case import completed: {} documents, {} duplicate sources, {} skipped, {} extraction failures.",
				counts.imported, counts.duplicates,
				counts.lockFilesSkipped + counts.emptyFilesSkipped + counts.unsupportedFilesSkipped + counts.oversizedFilesSkipped,
				counts.extractionFailures);
		return result;
	}

	public List<PriorCasePassage> search(String query) throws SQLException {
		if (query == null || query.isBlank()) {
			return List.of();
		}
		if (query.length() > 200) {
			throw new IllegalArgumentException("Search text must be 200 characters or fewer.");
		}
		return database.search(query, 50);
	}

	public List<PriorCaseSummary> listSummaries() throws SQLException {
		return database.listPriorCaseSummaries();
	}

	public Optional<PriorCaseDocument> findById(long id) throws SQLException {
		return database.findById(id);
	}

	public Path resolveSourceFile(PriorCaseDocument document) throws IOException {
		return fileStore.resolve(document.storedFileName());
	}

	public boolean updateMetadata(
			long id, String title, String caseNumber, String court, String decisionDate,
			String caseCategory, String topicTags)
			throws SQLException {
		return database.updateMetadata(id, title, caseNumber, court, decisionDate, caseCategory, topicTags);
	}

	public boolean deleteDocument(long id) throws SQLException, IOException {
		Optional<PriorCaseDocument> document = database.findById(id);
		if (document.isEmpty() || !database.deleteDocument(id)) {
			return false;
		}
		fileStore.delete(document.get().storedFileName());
		return true;
	}

	private static String safeFilename(String supplied) {
		if (supplied == null) {
			return "";
		}
		String leaf = supplied.replace('\\', '/');
		leaf = leaf.substring(leaf.lastIndexOf('/') + 1);
		String normalized = Normalizer.normalize(leaf, Normalizer.Form.NFC)
				.replaceAll("[\\p{Cntrl}]", "")
				.trim();
		return normalized.length() > 200 ? normalized.substring(normalized.length() - 200) : normalized;
	}

	private static String extensionOf(String filename) {
		int extensionIndex = filename.lastIndexOf('.');
		return extensionIndex < 0 ? "" : filename.substring(extensionIndex).toLowerCase(Locale.ROOT);
	}

	private static boolean isSupported(String extension) {
		return extension.equals(".doc") || extension.equals(".docx");
	}

	private static String sha256(Path file) throws IOException {
		try {
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			byte[] buffer = new byte[64 * 1024];
			try (InputStream input = Files.newInputStream(file)) {
				int bytesRead;
				while ((bytesRead = input.read(buffer)) != -1) {
					digest.update(buffer, 0, bytesRead);
				}
			}
			return HexFormat.of().formatHex(digest.digest());
		} catch (NoSuchAlgorithmException exception) {
			throw new IllegalStateException("SHA-256 is not available in this Java runtime.", exception);
		}
	}

	private static final class ImportCounts {
		private int imported;
		private int duplicates;
		private int lockFilesSkipped;
		private int emptyFilesSkipped;
		private int unsupportedFilesSkipped;
		private int oversizedFilesSkipped;
		private int extractionFailures;
		private int sectionsCreated;
	}
}
