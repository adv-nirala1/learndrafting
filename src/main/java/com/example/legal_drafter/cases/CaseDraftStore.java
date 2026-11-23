package com.example.legal_drafter.cases;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.NoSuchFileException;
import java.time.DateTimeException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Properties;
import java.util.UUID;

import com.example.legal_drafter.security.AppStorage;
import org.springframework.stereotype.Repository;

@Repository
public class CaseDraftStore {

	private final Path draftsDirectory;

	public CaseDraftStore(AppStorage appStorage) throws IOException {
		this.draftsDirectory = appStorage.directory().resolve("drafts");
		Files.createDirectories(draftsDirectory);
		if (!Files.isDirectory(draftsDirectory) || !Files.isWritable(draftsDirectory)) {
			throw new IOException("The case-draft directory is not writable.");
		}
	}

	public List<CaseDraft> findAll() throws IOException {
		List<CaseDraft> drafts = new ArrayList<>();
		try (var paths = Files.newDirectoryStream(draftsDirectory, "*.properties")) {
			for (Path path : paths) {
				drafts.add(read(path));
			}
		}
		drafts.sort(Comparator.comparing(CaseDraft::updatedAt).reversed());
		return List.copyOf(drafts);
	}

	public Optional<CaseDraft> findById(UUID id) throws IOException {
		Path path = fileFor(id);
		if (!Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS)) {
			return Optional.empty();
		}
		return Optional.of(read(path));
	}

	public void create(CaseDraft draft) throws IOException {
		write(draft, false);
	}

	public void update(CaseDraft draft) throws IOException {
		write(draft, true);
	}

	public boolean delete(UUID id) throws IOException {
		return Files.deleteIfExists(fileFor(id));
	}

	private void write(CaseDraft draft, boolean replace) throws IOException {
		Path target = fileFor(draft.id());
		if (!replace && Files.exists(target, LinkOption.NOFOLLOW_LINKS)) {
			throw new IOException("A draft with this identifier already exists.");
		}
		if (replace && !Files.isRegularFile(target, LinkOption.NOFOLLOW_LINKS)) {
			throw new NoSuchFileException("The case draft no longer exists.");
		}

		Properties properties = new Properties();
		properties.setProperty("id", draft.id().toString());
		properties.setProperty("title", draft.title());
		properties.setProperty("facts", draft.facts());
		properties.setProperty("grounds", draft.grounds());
		properties.setProperty("procedure", draft.procedure());
		properties.setProperty("requestedRelief", draft.requestedRelief());
		properties.setProperty("createdAt", draft.createdAt().toString());
		properties.setProperty("updatedAt", draft.updatedAt().toString());

		Path temporaryFile = Files.createTempFile(draftsDirectory, ".draft-", ".tmp");
		try {
			try (OutputStream output = Files.newOutputStream(temporaryFile)) {
				properties.store(output, null);
			}
			moveIntoPlace(temporaryFile, target, replace);
		} finally {
			Files.deleteIfExists(temporaryFile);
		}
	}

	private static void moveIntoPlace(Path source, Path target, boolean replace) throws IOException {
		try {
			if (replace) {
				Files.move(source, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
			} else {
				Files.move(source, target, StandardCopyOption.ATOMIC_MOVE);
			}
		} catch (AtomicMoveNotSupportedException exception) {
			if (replace) {
				Files.move(source, target, StandardCopyOption.REPLACE_EXISTING);
			} else {
				Files.move(source, target);
			}
		}
	}

	private CaseDraft read(Path path) throws IOException {
		if (!Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS)) {
			throw new IOException("A stored case draft is not a regular file.");
		}

		Properties properties = new Properties();
		try (InputStream input = Files.newInputStream(path)) {
			properties.load(input);
		} catch (IllegalArgumentException exception) {
			throw new IOException("A stored case draft is invalid.", exception);
		}

		try {
			UUID id = UUID.fromString(required(properties, "id"));
			if (!path.equals(fileFor(id))) {
				throw new IllegalArgumentException("Draft identifier does not match its stored file.");
			}
			return new CaseDraft(
					id,
					required(properties, "title"),
					properties.getProperty("facts", ""),
					properties.getProperty("grounds", ""),
					properties.getProperty("procedure", ""),
					properties.getProperty("requestedRelief", ""),
					Instant.parse(required(properties, "createdAt")),
					Instant.parse(required(properties, "updatedAt")));
		} catch (IllegalArgumentException | DateTimeException exception) {
			throw new IOException("A stored case draft is invalid.", exception);
		}
	}

	private static String required(Properties properties, String key) {
		String value = properties.getProperty(key);
		if (value == null || value.isBlank()) {
			throw new IllegalArgumentException("Required draft data is missing.");
		}
		return value;
	}

	private Path fileFor(UUID id) {
		return draftsDirectory.resolve(id + ".properties");
	}
}
