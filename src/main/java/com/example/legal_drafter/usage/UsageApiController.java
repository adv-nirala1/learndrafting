package com.example.legal_drafter.usage;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.SQLException;

import com.example.legal_drafter.cases.CaseDraftStore;
import com.example.legal_drafter.library.PriorCaseDatabase;
import com.example.legal_drafter.security.AppStorage;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UsageApiController {

	private final RequestVolumeMetrics requests;
	private final AppStorage storage;
	private final PriorCaseDatabase database;
	private final CaseDraftStore caseDrafts;

	public UsageApiController(RequestVolumeMetrics requests, AppStorage storage,
			PriorCaseDatabase database, CaseDraftStore caseDrafts) {
		this.requests = requests;
		this.storage = storage;
		this.database = database;
		this.caseDrafts = caseDrafts;
	}

	@GetMapping("/api/usage")
	public UsageSnapshot usage() throws IOException, SQLException {
		RequestVolumeMetrics.Snapshot volume = requests.snapshot();
		Path databaseFile = database.databaseFile();
		long databaseBytes = fileSize(databaseFile) + fileSize(Path.of(databaseFile + "-wal"))
				+ fileSize(Path.of(databaseFile + "-shm"));
		return new UsageSnapshot(volume.startedAt(), volume.totalRequests(), volume.apiRequests(),
				volume.uploadRequests(), volume.requestsLastHour(), databaseBytes,
				directorySize(storage.directory().resolve("prior-case-files")),
				database.documentCount(), database.sectionCount(), database.libraryDraftCount(), caseDrafts.findAll().size());
	}

	private static long fileSize(Path file) throws IOException {
		return Files.isRegularFile(file) ? Files.size(file) : 0;
	}

	private static long directorySize(Path directory) throws IOException {
		if (!Files.isDirectory(directory)) return 0;
		try (var files = Files.list(directory)) {
			return files.filter(Files::isRegularFile).mapToLong(file -> {
				try { return Files.size(file); } catch (IOException ignored) { return 0; }
			}).sum();
		}
	}

	public record UsageSnapshot(java.time.Instant since, long totalRequests, long apiRequests,
			long uploadRequests, long requestsLastHour, long databaseBytes, long storedWordFileBytes,
			long referenceDocuments, long searchablePassages, long editorDrafts, long caseDrafts) { }
}
