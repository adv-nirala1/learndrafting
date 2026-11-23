package com.example.legal_drafter.library;

import java.io.IOException;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import com.example.legal_drafter.security.AppStorage;
import org.springframework.stereotype.Component;

@Component
public class PriorDocumentFileStore {

	private final Path directory;

	public PriorDocumentFileStore(AppStorage storage) throws IOException {
		this.directory = storage.directory().resolve("prior-case-files").normalize();
		Files.createDirectories(directory);
		if (!Files.isDirectory(directory, LinkOption.NOFOLLOW_LINKS) || !Files.isWritable(directory)) {
			throw new IOException("The prior-case file directory is not writable.");
		}
	}

	public Path createTemporaryFile(String extension) throws IOException {
		return Files.createTempFile(directory, "incoming-" + UUID.randomUUID() + "-", extension);
	}

	public String store(Path source, String sha256, String extension) throws IOException {
		String storedName = sha256 + extension;
		Path destination = storedPath(storedName);
		if (Files.exists(destination, LinkOption.NOFOLLOW_LINKS)) {
			if (!Files.isRegularFile(destination, LinkOption.NOFOLLOW_LINKS)) {
				throw new IOException("The stored prior-case file path is not a regular file.");
			}
			return storedName;
		}

		Path temporary = Files.createTempFile(directory, "store-", ".tmp");
		try {
			Files.copy(source, temporary, StandardCopyOption.REPLACE_EXISTING);
			try {
				Files.move(temporary, destination, StandardCopyOption.ATOMIC_MOVE);
			} catch (AtomicMoveNotSupportedException exception) {
				Files.move(temporary, destination);
			}
		} finally {
			Files.deleteIfExists(temporary);
		}
		return storedName;
	}

	public Path resolve(String storedName) throws IOException {
		Path file = storedPath(storedName);
		if (!Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS)) {
			throw new IOException("The stored prior-case file is unavailable.");
		}
		return file;
	}

	private Path storedPath(String storedName) throws IOException {
		if (storedName == null || !storedName.matches("[0-9a-f]{64}\\.(doc|docx)")) {
			throw new IOException("The stored prior-case file reference is invalid.");
		}
		Path file = directory.resolve(storedName).normalize();
		if (!file.getParent().equals(directory)) {
			throw new IOException("The stored prior-case file path is invalid.");
		}
		return file;
	}

	public void delete(String storedName) throws IOException {
		if (storedName != null && !storedName.isBlank()) {
			Files.deleteIfExists(resolve(storedName));
		}
	}
}
