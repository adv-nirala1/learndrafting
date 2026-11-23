package com.example.legal_drafter.security;

import java.io.IOException;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class OwnerSetupService {

	private final OwnerAccountStore accountStore;
	private final PasswordEncoder passwordEncoder;

	public OwnerSetupService(OwnerAccountStore accountStore, PasswordEncoder passwordEncoder) {
		this.accountStore = accountStore;
		this.passwordEncoder = passwordEncoder;
	}

	public boolean isConfigured() {
		return accountStore.isConfigured();
	}

	public void configure(String username, String password) throws IOException {
		String normalizedUsername = username == null ? "" : username.trim();
		if (!normalizedUsername.matches("[A-Za-z0-9._-]{3,64}")) {
			throw new IllegalArgumentException("Username must be 3–64 characters using letters, numbers, '.', '_' or '-'.");
		}
		if (password == null || password.length() < 12 || password.length() > 128) {
			throw new IllegalArgumentException("Password must be between 12 and 128 characters.");
		}

		accountStore.createOwner(normalizedUsername, passwordEncoder.encode(password));
	}
}
