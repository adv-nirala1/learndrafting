package com.example.legal_drafter.library;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.sql.SQLException;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import com.example.legal_drafter.security.AppStorage;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

@Controller
public class AppBackupController {

	private final AppStorage storage;
	private final PriorCaseDatabase database;

	public AppBackupController(AppStorage storage, PriorCaseDatabase database) {
		this.storage = storage;
		this.database = database;
	}

	@GetMapping("/api/backup")
	public ResponseEntity<StreamingResponseBody> backup() throws IOException, SQLException {
		Path snapshot = storage.directory().resolve(".backup-" + UUID.randomUUID() + ".sqlite3");
		database.snapshotTo(snapshot);
		StreamingResponseBody body = output -> {
			try (ZipOutputStream archive = new ZipOutputStream(output)) {
				addFile(archive, snapshot, "prior-cases.sqlite3");
				addDirectory(archive, storage.directory().resolve("drafts"), "new-case-drafts");
				addDirectory(archive, storage.directory().resolve("prior-case-files"), "prior-case-files");
			} finally {
				Files.deleteIfExists(snapshot);
			}
		};
		return ResponseEntity.ok()
				.contentType(MediaType.parseMediaType("application/zip"))
				.header(HttpHeaders.CACHE_CONTROL, "no-store")
				.header(HttpHeaders.CONTENT_DISPOSITION,
						ContentDisposition.attachment().filename("legal-drafter-backup.zip").build().toString())
				.body(body);
	}

	private static void addDirectory(ZipOutputStream archive, Path directory, String prefix) throws IOException {
		if (!Files.isDirectory(directory, LinkOption.NOFOLLOW_LINKS)) {
			return;
		}
		try (Stream<Path> paths = Files.walk(directory)) {
			for (Path file : paths.filter(path -> Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS)).toList()) {
				String entryName = prefix + "/" + directory.relativize(file).toString().replace('\\', '/');
				addFile(archive, file, entryName);
			}
		}
	}

	private static void addFile(ZipOutputStream archive, Path file, String entryName) throws IOException {
		archive.putNextEntry(new ZipEntry(entryName));
		Files.copy(file, archive);
		archive.closeEntry();
	}
}
