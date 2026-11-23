package com.example.legal_drafter.security;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Properties;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

@Component
public class OwnerAccountStore implements UserDetailsService {

	private final AppStorage storage;

	public OwnerAccountStore(AppStorage storage) {
		this.storage = storage;
	}

	public boolean isConfigured() {
		return Files.exists(storage.ownerCredentialsFile());
	}

	public synchronized void createOwner(String username, String encodedPassword) throws IOException {
		Path target = storage.ownerCredentialsFile();
		if (Files.exists(target)) {
			throw new IllegalStateException("The owner account has already been configured.");
		}

		Properties credentials = new Properties();
		credentials.setProperty("username", username);
		credentials.setProperty("passwordHash", encodedPassword);

		Path temporaryFile = Files.createTempFile(storage.directory(), ".owner-", ".tmp");
		try {
			try (OutputStream output = Files.newOutputStream(temporaryFile)) {
				credentials.store(output, null);
			}
			try {
				Files.move(temporaryFile, target, StandardCopyOption.ATOMIC_MOVE);
			} catch (AtomicMoveNotSupportedException exception) {
				Files.move(temporaryFile, target);
			}
		} finally {
			Files.deleteIfExists(temporaryFile);
		}
	}

	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
		Path credentialsFile = storage.ownerCredentialsFile();
		if (!Files.exists(credentialsFile)) {
			throw new UsernameNotFoundException("Invalid username or password.");
		}

		Properties credentials = new Properties();
		try (InputStream input = Files.newInputStream(credentialsFile)) {
			credentials.load(input);
		} catch (IOException exception) {
			throw new IllegalStateException("The owner account could not be read.", exception);
		}

		String storedUsername = credentials.getProperty("username");
		String passwordHash = credentials.getProperty("passwordHash");
		if (storedUsername == null || passwordHash == null) {
			throw new IllegalStateException("The owner account file is invalid.");
		}
		if (!storedUsername.equals(username)) {
			throw new UsernameNotFoundException("Invalid username or password.");
		}

		return User.withUsername(storedUsername).password(passwordHash).roles("OWNER").build();
	}
}
