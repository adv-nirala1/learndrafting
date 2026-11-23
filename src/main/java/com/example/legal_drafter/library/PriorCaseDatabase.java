package com.example.legal_drafter.library;

import java.io.IOException;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.example.legal_drafter.security.AppStorage;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Repository;

@Repository
public class PriorCaseDatabase {

	private static final Pattern SEARCH_TOKEN = Pattern.compile("[\\p{L}\\p{N}]{2,}");

	private final Path databaseFile;
	private final String jdbcUrl;
	private final ObjectMapper objectMapper;

	public PriorCaseDatabase(AppStorage storage, ObjectMapper objectMapper) throws IOException {
		this.databaseFile = storage.directory().resolve("prior-cases.sqlite3");
		this.jdbcUrl = "jdbc:sqlite:" + databaseFile;
		this.objectMapper = objectMapper;
		try {
			initialize();
		} catch (SQLException exception) {
			throw new IOException("The prior-case database could not be initialized.", exception);
		}
	}

	public Path databaseFile() {
		return databaseFile;
	}

	public long documentCount() throws SQLException {
		return count("prior_documents");
	}

	public long sectionCount() throws SQLException {
		return count("prior_sections");
	}

	public long libraryDraftCount() throws SQLException {
		return count("editor_drafts");
	}

	public List<LibraryDraft> listLibraryDrafts() throws SQLException {
		List<LibraryDraft> drafts = new ArrayList<>();
		try (Connection connection = open();
				Statement statement = connection.createStatement();
				ResultSet result = statement.executeQuery("""
						SELECT id, type, name, party_name, reference, created_at, updated_at, data_json
						FROM editor_drafts ORDER BY updated_at DESC
						""")) {
			while (result.next()) {
				drafts.add(new LibraryDraft(
						result.getString(1), result.getString(2), result.getString(3), result.getString(4),
						result.getString(5), result.getLong(6), result.getLong(7), readJson(result.getString(8))));
			}
		}
		return List.copyOf(drafts);
	}

	public List<PriorCaseSummary> listPriorCaseSummaries() throws SQLException {
		List<PriorCaseSummary> documents = new ArrayList<>();
		try (Connection connection = open(); Statement statement = connection.createStatement();
				ResultSet result = statement.executeQuery("""
						SELECT d.id, d.display_title, d.file_extension, d.case_number, d.court, d.decision_date,
							d.extraction_status, d.case_category, d.topic_tags,
							COALESCE((SELECT s.source_filename FROM prior_document_sources s WHERE s.document_id = d.id
								ORDER BY s.source_filename LIMIT 1), '')
						FROM prior_documents d ORDER BY d.imported_at DESC, d.id DESC
						""")) {
			while (result.next()) {
				documents.add(new PriorCaseSummary(result.getLong(1), result.getString(2), result.getString(3),
						result.getString(4), result.getString(5), result.getString(6), result.getString(7),
						result.getString(8), result.getString(9), result.getString(10)));
			}
		}
		return List.copyOf(documents);
	}

	public void saveLibraryDraft(LibraryDraft draft) throws SQLException {
		String dataJson;
		try {
			dataJson = objectMapper.writeValueAsString(draft.data());
		} catch (JacksonException exception) {
			throw new SQLException("The draft data could not be serialized.", exception);
		}
		try (Connection connection = open();
				PreparedStatement statement = connection.prepareStatement("""
						INSERT INTO editor_drafts (id, type, name, party_name, reference, created_at, updated_at, data_json)
						VALUES (?, ?, ?, ?, ?, ?, ?, ?)
						ON CONFLICT(id) DO UPDATE SET
							type = excluded.type, name = excluded.name, party_name = excluded.party_name,
							reference = excluded.reference, created_at = excluded.created_at,
							updated_at = excluded.updated_at, data_json = excluded.data_json
						""")) {
			statement.setString(1, draft.id());
			statement.setString(2, draft.type());
			statement.setString(3, draft.name());
			statement.setString(4, draft.pname());
			statement.setString(5, draft.ref());
			statement.setLong(6, draft.created());
			statement.setLong(7, draft.updated());
			statement.setString(8, dataJson);
			statement.executeUpdate();
		}
	}

	public boolean deleteLibraryDraft(String id) throws SQLException {
		try (Connection connection = open();
				PreparedStatement statement = connection.prepareStatement("DELETE FROM editor_drafts WHERE id = ?")) {
			statement.setString(1, id);
			return statement.executeUpdate() > 0;
		}
	}

	public void snapshotTo(Path destination) throws SQLException {
		String escapedDestination = destination.toAbsolutePath().toString().replace("'", "''");
		try (Connection connection = open(); Statement statement = connection.createStatement()) {
			statement.execute("VACUUM INTO '" + escapedDestination + "'");
		}
	}

	public Optional<Long> findDocumentIdByHash(String sha256) throws SQLException {
		try (Connection connection = open();
				PreparedStatement statement = connection.prepareStatement(
						"SELECT id FROM prior_documents WHERE content_sha256 = ?")) {
			statement.setString(1, sha256);
			try (ResultSet result = statement.executeQuery()) {
				return result.next() ? Optional.of(result.getLong(1)) : Optional.empty();
			}
		}
	}

	public void addSourceAlias(long documentId, String sourceFilename, long sourceSize, Instant sourceModified)
			throws SQLException {
		try (Connection connection = open()) {
			insertSource(connection, documentId, sourceFilename, sourceSize, sourceModified);
		}
	}

	public int insertDocument(
			String sha256,
			String filename,
			String extension,
			long size,
			Instant sourceModified,
			String extractionStatus,
			int extractedCharacters,
			CategorySuggestion suggestion,
			String storedFileName,
			List<PriorCaseSection> sections) throws SQLException {
		try (Connection connection = open()) {
			connection.setAutoCommit(false);
			try {
				String title = titleFromFilename(filename);
				long documentId;
				try (PreparedStatement statement = connection.prepareStatement("""
						INSERT INTO prior_documents (
							content_sha256, display_title, file_extension, file_size, source_modified_at,
							imported_at, extracted_characters, extraction_status, case_category, topic_tags, stored_file_name
						) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
						""")) {
					statement.setString(1, sha256);
					statement.setString(2, title);
					statement.setString(3, extension);
					statement.setLong(4, size);
					statement.setString(5, sourceModified.toString());
					statement.setString(6, Instant.now().toString());
					statement.setInt(7, extractedCharacters);
					statement.setString(8, extractionStatus);
					statement.setString(9, suggestion.caseCategory());
					statement.setString(10, suggestion.topicTags());
					statement.setString(11, storedFileName);
					statement.executeUpdate();
				}
				try (Statement statement = connection.createStatement();
						ResultSet result = statement.executeQuery("SELECT last_insert_rowid()")) {
					if (!result.next()) {
						throw new SQLException("The inserted document identifier could not be read.");
					}
					documentId = result.getLong(1);
				}

				insertSource(connection, documentId, filename, size, sourceModified);
				insertSections(connection, documentId, title, suggestion, sections);
				connection.commit();
				return sections.size();
			} catch (SQLException | RuntimeException exception) {
				connection.rollback();
				throw exception;
			}
		}
	}

	public List<PriorCasePassage> search(String query, int limit) throws SQLException {
		String expression = searchExpression(query);
		if (expression.isEmpty()) {
			return List.of();
		}

		List<PriorCasePassage> passages = new ArrayList<>();
		try (Connection connection = open();
				PreparedStatement statement = connection.prepareStatement("""
						SELECT d.id, d.display_title, d.file_extension, d.case_number, d.court, d.decision_date,
							d.case_category, d.topic_tags, s.section_type, s.heading,
							snippet(prior_sections_fts, 4, '', '', ' … ', 28)
						FROM prior_sections_fts
						JOIN prior_sections s ON s.id = prior_sections_fts.rowid
						JOIN prior_documents d ON d.id = s.document_id
						WHERE prior_sections_fts MATCH ?
						ORDER BY bm25(prior_sections_fts)
						LIMIT ?
						""")) {
			statement.setString(1, expression);
			statement.setInt(2, Math.max(1, Math.min(limit, 100)));
			try (ResultSet result = statement.executeQuery()) {
				while (result.next()) {
					passages.add(new PriorCasePassage(
							result.getLong(1),
							result.getString(2),
							result.getString(3),
							result.getString(4),
							result.getString(5),
							result.getString(6),
							result.getString(7),
							result.getString(8),
							result.getString(9),
							result.getString(10),
							result.getString(11)));
				}
			}
		}
		return List.copyOf(passages);
	}

	public Optional<PriorCaseDocument> findById(long id) throws SQLException {
		String title;
		String extension;
		String caseNumber;
		String court;
		String decisionDate;
		String extractionStatus;
		String caseCategory;
		String topicTags;
		boolean categoryReviewed;
		try (Connection connection = open();
				PreparedStatement statement = connection.prepareStatement("""
						SELECT display_title, file_extension, stored_file_name, case_number, court, decision_date, extraction_status,
							case_category, topic_tags, category_reviewed
						FROM prior_documents WHERE id = ?
						""")) {
			statement.setLong(1, id);
			try (ResultSet result = statement.executeQuery()) {
				if (!result.next()) {
					return Optional.empty();
				}
				title = result.getString(1);
				extension = result.getString(2);
				caseNumber = result.getString(4);
				court = result.getString(5);
				decisionDate = result.getString(6);
				extractionStatus = result.getString(7);
				caseCategory = result.getString(8);
				topicTags = result.getString(9);
				categoryReviewed = result.getInt(10) != 0;
			}
			String storedFileName;
			try (PreparedStatement fileQuery = connection.prepareStatement(
					"SELECT stored_file_name FROM prior_documents WHERE id = ?")) {
				fileQuery.setLong(1, id);
				try (ResultSet result = fileQuery.executeQuery()) {
					storedFileName = result.next() ? result.getString(1) : "";
				}
			}

			List<String> sourceFiles = new ArrayList<>();
			try (PreparedStatement sources = connection.prepareStatement("""
					SELECT source_filename FROM prior_document_sources
					WHERE document_id = ? ORDER BY source_filename
					""")) {
				sources.setLong(1, id);
				try (ResultSet result = sources.executeQuery()) {
					while (result.next()) {
						sourceFiles.add(result.getString(1));
					}
				}
			}

			List<PriorCaseSection> sections = new ArrayList<>();
			try (PreparedStatement sectionQuery = connection.prepareStatement("""
					SELECT id, section_order, section_type, heading, content
					FROM prior_sections WHERE document_id = ? ORDER BY section_order
					""")) {
				sectionQuery.setLong(1, id);
				try (ResultSet result = sectionQuery.executeQuery()) {
					while (result.next()) {
						sections.add(new PriorCaseSection(
								result.getLong(1), result.getInt(2), result.getString(3),
								result.getString(4), result.getString(5)));
					}
				}
			}
			return Optional.of(new PriorCaseDocument(id, title, extension, storedFileName, caseNumber, court, decisionDate,
					extractionStatus, caseCategory, topicTags, categoryReviewed,
					List.copyOf(sourceFiles), List.copyOf(sections)));
		}
	}

	public boolean updateMetadata(
			long id, String title, String caseNumber, String court, String decisionDate,
			String caseCategory, String topicTags)
			throws SQLException {
		try (Connection connection = open()) {
			connection.setAutoCommit(false);
			try {
				int updated;
				try (PreparedStatement statement = connection.prepareStatement("""
						UPDATE prior_documents
						SET display_title = ?, case_number = ?, court = ?, decision_date = ?,
							case_category = ?, topic_tags = ?, metadata_reviewed = 1, category_reviewed = 1
						WHERE id = ?
						""")) {
					statement.setString(1, title);
					statement.setString(2, caseNumber);
					statement.setString(3, court);
					statement.setString(4, decisionDate);
					statement.setString(5, caseCategory);
					statement.setString(6, topicTags);
					statement.setLong(7, id);
					updated = statement.executeUpdate();
				}
				if (updated == 0) {
					connection.rollback();
					return false;
				}
				try (PreparedStatement statement = connection.prepareStatement(
						"UPDATE prior_sections SET document_title = ?, case_category = ?, topic_tags = ? WHERE document_id = ?")) {
					statement.setString(1, title);
					statement.setString(2, caseCategory);
					statement.setString(3, topicTags);
					statement.setLong(4, id);
					statement.executeUpdate();
				}
				connection.commit();
				return true;
			} catch (SQLException | RuntimeException exception) {
				connection.rollback();
				throw exception;
			}
		}
	}

	public boolean deleteDocument(long id) throws SQLException {
		try (Connection connection = open();
				PreparedStatement statement = connection.prepareStatement("DELETE FROM prior_documents WHERE id = ?")) {
			statement.setLong(1, id);
			return statement.executeUpdate() > 0;
		}
	}

	private void initialize() throws SQLException {
		try (Connection connection = open(); Statement statement = connection.createStatement()) {
			statement.execute("PRAGMA journal_mode = WAL");
			statement.execute("""
					CREATE TABLE IF NOT EXISTS prior_documents (
						id INTEGER PRIMARY KEY,
						content_sha256 TEXT NOT NULL UNIQUE,
						display_title TEXT NOT NULL,
						file_extension TEXT NOT NULL,
						file_size INTEGER NOT NULL,
						source_modified_at TEXT NOT NULL,
						imported_at TEXT NOT NULL,
						extracted_characters INTEGER NOT NULL,
						extraction_status TEXT NOT NULL,
						metadata_reviewed INTEGER NOT NULL DEFAULT 0,
						case_number TEXT NOT NULL DEFAULT '',
						court TEXT NOT NULL DEFAULT '',
						decision_date TEXT NOT NULL DEFAULT '',
						case_category TEXT NOT NULL DEFAULT 'Unclassified',
						topic_tags TEXT NOT NULL DEFAULT '',
						stored_file_name TEXT NOT NULL DEFAULT '',
						category_reviewed INTEGER NOT NULL DEFAULT 0
					)
					""");
			statement.execute("""
					CREATE TABLE IF NOT EXISTS editor_drafts (
						id TEXT PRIMARY KEY,
						type TEXT NOT NULL,
						name TEXT NOT NULL,
						party_name TEXT NOT NULL DEFAULT '',
						reference TEXT NOT NULL DEFAULT '',
						created_at INTEGER NOT NULL,
						updated_at INTEGER NOT NULL,
						data_json TEXT NOT NULL
					)
					""");
			statement.execute("""
					CREATE TABLE IF NOT EXISTS prior_document_sources (
						document_id INTEGER NOT NULL,
						source_filename TEXT NOT NULL,
						source_size INTEGER NOT NULL,
						source_modified_at TEXT NOT NULL,
						PRIMARY KEY (document_id, source_filename),
						FOREIGN KEY (document_id) REFERENCES prior_documents(id) ON DELETE CASCADE
					)
					""");
			statement.execute("""
					CREATE TABLE IF NOT EXISTS prior_sections (
						id INTEGER PRIMARY KEY,
						document_id INTEGER NOT NULL,
						section_order INTEGER NOT NULL,
						section_type TEXT NOT NULL,
						heading TEXT NOT NULL,
						document_title TEXT NOT NULL,
						case_category TEXT NOT NULL DEFAULT 'Unclassified',
						topic_tags TEXT NOT NULL DEFAULT '',
						content TEXT NOT NULL,
						UNIQUE (document_id, section_order),
						FOREIGN KEY (document_id) REFERENCES prior_documents(id) ON DELETE CASCADE
					)
					""");
			ensureColumn(connection, "prior_documents", "case_category", "TEXT NOT NULL DEFAULT 'Unclassified'");
			ensureColumn(connection, "prior_documents", "topic_tags", "TEXT NOT NULL DEFAULT ''");
			ensureColumn(connection, "prior_documents", "category_reviewed", "INTEGER NOT NULL DEFAULT 0");
			ensureColumn(connection, "prior_documents", "stored_file_name", "TEXT NOT NULL DEFAULT ''");
			ensureColumn(connection, "prior_sections", "case_category", "TEXT NOT NULL DEFAULT 'Unclassified'");
			ensureColumn(connection, "prior_sections", "topic_tags", "TEXT NOT NULL DEFAULT ''");
			statement.execute("""
					UPDATE prior_sections
					SET case_category = COALESCE((SELECT case_category FROM prior_documents WHERE id = document_id), 'Unclassified'),
						topic_tags = COALESCE((SELECT topic_tags FROM prior_documents WHERE id = document_id), '')
					""");
			boolean rebuildFts = !hasColumn(connection, "prior_sections_fts", "case_category")
					|| !hasColumn(connection, "prior_sections_fts", "topic_tags");
			statement.execute("DROP TRIGGER IF EXISTS prior_sections_ai");
			statement.execute("DROP TRIGGER IF EXISTS prior_sections_ad");
			statement.execute("DROP TRIGGER IF EXISTS prior_sections_au");
			if (rebuildFts) {
				statement.execute("DROP TABLE IF EXISTS prior_sections_fts");
			}
			statement.execute("""
					CREATE VIRTUAL TABLE IF NOT EXISTS prior_sections_fts USING fts5(
						document_title, case_category, topic_tags, heading, content,
						content='prior_sections', content_rowid='id',
						tokenize='unicode61 remove_diacritics 2'
					)
					""");
			statement.execute("""
					CREATE TRIGGER IF NOT EXISTS prior_sections_ai AFTER INSERT ON prior_sections BEGIN
						INSERT INTO prior_sections_fts(rowid, document_title, case_category, topic_tags, heading, content)
						VALUES (new.id, new.document_title, new.case_category, new.topic_tags, new.heading, new.content);
					END
					""");
			statement.execute("""
					CREATE TRIGGER IF NOT EXISTS prior_sections_ad AFTER DELETE ON prior_sections BEGIN
						INSERT INTO prior_sections_fts(
							prior_sections_fts, rowid, document_title, case_category, topic_tags, heading, content
						) VALUES ('delete', old.id, old.document_title, old.case_category, old.topic_tags, old.heading, old.content);
					END
					""");
			statement.execute("""
					CREATE TRIGGER IF NOT EXISTS prior_sections_au AFTER UPDATE ON prior_sections BEGIN
						INSERT INTO prior_sections_fts(
							prior_sections_fts, rowid, document_title, case_category, topic_tags, heading, content
						) VALUES ('delete', old.id, old.document_title, old.case_category, old.topic_tags, old.heading, old.content);
						INSERT INTO prior_sections_fts(rowid, document_title, case_category, topic_tags, heading, content)
						VALUES (new.id, new.document_title, new.case_category, new.topic_tags, new.heading, new.content);
					END
					""");
			if (rebuildFts) {
				statement.execute("INSERT INTO prior_sections_fts(prior_sections_fts) VALUES ('rebuild')");
			}
			statement.execute("CREATE INDEX IF NOT EXISTS prior_sections_document_idx ON prior_sections(document_id)");
			statement.execute("PRAGMA user_version = 2");
		}
	}

	private Connection open() throws SQLException {
		Connection connection = DriverManager.getConnection(jdbcUrl);
		try (Statement statement = connection.createStatement()) {
			statement.execute("PRAGMA foreign_keys = ON");
			statement.execute("PRAGMA busy_timeout = 5000");
		}
		return connection;
	}

	private long count(String table) throws SQLException {
		try (Connection connection = open(); Statement statement = connection.createStatement();
				ResultSet result = statement.executeQuery("SELECT COUNT(*) FROM " + table)) {
			return result.next() ? result.getLong(1) : 0;
		}
	}

	private static void insertSource(
			Connection connection, long documentId, String filename, long size, Instant modified) throws SQLException {
		try (PreparedStatement statement = connection.prepareStatement("""
				INSERT OR IGNORE INTO prior_document_sources (
					document_id, source_filename, source_size, source_modified_at
				) VALUES (?, ?, ?, ?)
				""")) {
			statement.setLong(1, documentId);
			statement.setString(2, filename);
			statement.setLong(3, size);
			statement.setString(4, modified.toString());
			statement.executeUpdate();
		}
	}

	private static void insertSections(
			Connection connection, long documentId, String title, CategorySuggestion suggestion,
			List<PriorCaseSection> sections) throws SQLException {
		try (PreparedStatement statement = connection.prepareStatement("""
				INSERT INTO prior_sections (
					document_id, section_order, section_type, heading, document_title, case_category, topic_tags, content
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
				""")) {
			for (PriorCaseSection section : sections) {
				statement.setLong(1, documentId);
				statement.setInt(2, section.order());
				statement.setString(3, section.type());
				statement.setString(4, section.heading());
				statement.setString(5, title);
				statement.setString(6, suggestion.caseCategory());
				statement.setString(7, suggestion.topicTags());
				statement.setString(8, section.content());
				statement.addBatch();
			}
			statement.executeBatch();
		}
	}

	private static void ensureColumn(Connection connection, String table, String column, String declaration)
			throws SQLException {
		if (!hasColumn(connection, table, column)) {
			try (Statement statement = connection.createStatement()) {
				statement.execute("ALTER TABLE " + table + " ADD COLUMN " + column + " " + declaration);
			}
		}
	}

	private static boolean hasColumn(Connection connection, String table, String column) throws SQLException {
		try (Statement statement = connection.createStatement();
				ResultSet result = statement.executeQuery("PRAGMA table_info(" + table + ")")) {
			while (result.next()) {
				if (column.equalsIgnoreCase(result.getString("name"))) {
					return true;
				}
			}
			return false;
		}
	}

	private JsonNode readJson(String value) throws SQLException {
		try {
			return objectMapper.readTree(value);
		} catch (JacksonException exception) {
			throw new SQLException("A saved editor draft could not be decoded.", exception);
		}
	}

	private static String titleFromFilename(String filename) {
		int extensionStart = filename.lastIndexOf('.');
		return extensionStart > 0 ? filename.substring(0, extensionStart) : filename;
	}

	private static String searchExpression(String query) {
		if (query == null || query.length() > 200) {
			return "";
		}
		List<String> alternatives = new ArrayList<>();
		int tokenCount = 0;
		for (String alternative : query.split("[,;]")) {
			Matcher matcher = SEARCH_TOKEN.matcher(alternative);
			List<String> tokens = new ArrayList<>();
			while (matcher.find() && tokenCount < 12) {
				tokens.add("\"" + matcher.group() + "\"*");
				tokenCount++;
			}
			if (!tokens.isEmpty()) {
				alternatives.add("(" + String.join(" AND ", tokens) + ")");
			}
			if (tokenCount == 12) {
				break;
			}
		}
		return String.join(" OR ", alternatives);
	}
}
