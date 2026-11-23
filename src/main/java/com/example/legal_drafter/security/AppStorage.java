package com.example.legal_drafter.security;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AppStorage {

	private final Path directory;

	public AppStorage(@Value("${legal-drafter.storage.directory:}") String configuredDirectory) throws IOException {
		this.directory = resolveDirectory(configuredDirectory);
		Files.createDirectories(directory);
		if (!Files.isDirectory(directory) || !Files.isWritable(directory)) {
			throw new IOException("The configured application data directory is not writable.");
		}
	}

	public Path directory() {
		return directory;
	}

	public Path ownerCredentialsFile() {
		return directory.resolve("owner.properties");
	}

	private static Path resolveDirectory(String configuredDirectory) {
		if (configuredDirectory != null && !configuredDirectory.isBlank()) {
			return Path.of(configuredDirectory).toAbsolutePath().normalize();
		}

		String localAppData = System.getenv("LOCALAPPDATA");
		if (localAppData != null && !localAppData.isBlank()) {
			return Path.of(localAppData, "LegalDrafter", "data").toAbsolutePath().normalize();
		}

		return Path.of(System.getProperty("user.home"), "AppData", "Local", "LegalDrafter", "data")
				.toAbsolutePath().normalize();
	}
}
