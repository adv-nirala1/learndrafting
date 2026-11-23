package com.example.legal_drafter.security;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import jakarta.servlet.MultipartConfigElement;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.unit.DataSize;

@Configuration
public class MultipartStorageConfiguration {

	@Bean
	MultipartConfigElement multipartConfigElement(AppStorage appStorage) throws IOException {
		Path stagingDirectory = appStorage.directory().resolve("upload-staging");
		Files.createDirectories(stagingDirectory);
		return new MultipartConfigElement(
				stagingDirectory.toString(),
				DataSize.ofMegabytes(50).toBytes(),
				DataSize.ofMegabytes(500).toBytes(),
				Math.toIntExact(DataSize.ofKilobytes(256).toBytes()));
	}
}
