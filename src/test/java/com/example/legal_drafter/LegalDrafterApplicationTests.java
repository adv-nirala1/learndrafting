package com.example.legal_drafter;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestBuilders.formLogin;
import static org.springframework.security.test.web.servlet.response.SecurityMockMvcResultMatchers.authenticated;
import static org.springframework.security.test.web.servlet.response.SecurityMockMvcResultMatchers.unauthenticated;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.asyncDispatch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.view;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Stream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;

@SpringBootTest
@AutoConfigureMockMvc
class LegalDrafterApplicationTests {

	private static final Path TEST_DIRECTORY = createTemporaryTestDirectory();
	private static final Path STORAGE_DIRECTORY = TEST_DIRECTORY.resolve("data");
	private static final Path IMPORT_DIRECTORY = createSampleImportDirectory();

	@Autowired
	private MockMvc mockMvc;

	@DynamicPropertySource
	static void configureStorageDirectory(DynamicPropertyRegistry registry) {
		registry.add("legal-drafter.storage.directory", () -> STORAGE_DIRECTORY.toString());
		registry.add("legal-drafter.library.import-directory", () -> IMPORT_DIRECTORY.toString());
	}

	@Test
	void ownerCanCreateEditAndDeleteProtectedNewCaseDrafts() throws Exception {
		mockMvc.perform(get("/"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/login"));
		mockMvc.perform(get("/cases/new"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/login"));
		mockMvc.perform(get("/prior-cases"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/login"));
		mockMvc.perform(get("/api/cases/search"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/login"));

		mockMvc.perform(get("/setup"))
				.andExpect(status().isOk())
				.andExpect(view().name("setup"))
				.andExpect(content().string(containsString("name=\"_csrf\"")));
		mockMvc.perform(get("/auth.css"))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString(".auth-shell")));

		String password = "test-owner-password-123";
		mockMvc.perform(post("/setup")
						.param("username", "owner")
						.param("password", password))
				.andExpect(status().isForbidden());

		mockMvc.perform(post("/setup")
						.with(SecurityMockMvcRequestPostProcessors.csrf())
						.param("username", "owner")
						.param("password", password))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/login?setupComplete"));

		Path credentialFile = STORAGE_DIRECTORY.resolve("owner.properties");
		assertTrue(Files.exists(credentialFile));
		String savedCredentials = Files.readString(credentialFile);
		assertFalse(savedCredentials.contains(password));

		mockMvc.perform(get("/setup"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/login"));

		mockMvc.perform(post("/setup")
						.with(SecurityMockMvcRequestPostProcessors.csrf())
						.param("username", "another-owner")
						.param("password", "another-owner-password-123"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/setup"));

		MvcResult loginResult = mockMvc.perform(formLogin().user("owner").password(password))
				.andExpect(authenticated().withUsername("owner"))
				.andExpect(redirectedUrl("/"))
				.andReturn();
		MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);

		mockMvc.perform(get("/").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("Legal Drafter")))
				.andExpect(content().string(containsString("Start fresh drafting")))
				.andExpect(content().string(containsString("Prior-case records")))
				.andExpect(content().string(containsString("Import Word files")))
				.andExpect(content().string(containsString("Backup whole app")))
				.andExpect(content().string(containsString("title, category, heading, passage")));
		mockMvc.perform(get("/dashboard").session(session))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/"));

		String editorDraft = """
				{"id":"editorDraft1","type":"wps","name":"Editor draft","pname":"New party","ref":"",
				"created":1,"updated":2,"data":{"format":"legal-drafter-draft","html":"<p>New case fact</p>"}}
				""";
		mockMvc.perform(put("/api/drafts/editorDraft1")
						.session(session)
						.contentType("application/json")
						.content(editorDraft))
				.andExpect(status().isForbidden());
		mockMvc.perform(put("/api/drafts/editorDraft1")
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf())
						.contentType("application/json")
						.content(editorDraft))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name").value("Editor draft"));
		mockMvc.perform(get("/api/drafts").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("editorDraft1")));
		mockMvc.perform(put("/api/drafts/invalid").session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf())
						.contentType("application/json")
						.content("null"))
				.andExpect(status().isBadRequest());
		mockMvc.perform(delete("/api/drafts/editorDraft1").session(session))
				.andExpect(status().isForbidden());
		mockMvc.perform(delete("/api/drafts/editorDraft1")
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf()))
				.andExpect(status().isNoContent());

		mockMvc.perform(post("/prior-cases/import")
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf()))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/prior-cases"));
		mockMvc.perform(get("/prior-cases").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("1 documents added")))
				.andExpect(content().string(containsString("1 duplicate sources linked")));
		mockMvc.perform(get("/prior-cases")
						.session(session)
						.param("q", "qwertyfact"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/?q=qwertyfact"));
		mockMvc.perform(get("/api/prior-cases/search")
						.session(session)
						.param("q", "qwertyfact"))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("FACTS OF THE CASE")))
				.andExpect(content().string(containsString("qwertyfact")));
		MvcResult preview = mockMvc.perform(get("/api/prior-cases/1").session(session))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.sections[0].content", containsString("qwertyfact")))
				.andReturn();
		assertFalse(preview.getResponse().getContentAsString().contains("storedFileName"));
		mockMvc.perform(get("/prior-cases")
						.session(session)
						.param("q", "distinctivegroundword"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/?q=distinctivegroundword"));
		mockMvc.perform(get("/api/prior-cases/search")
						.session(session)
						.param("q", "distinctivegroundword"))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("GROUNDS")));
		mockMvc.perform(get("/prior-cases")
						.session(session)
						.param("q", "retiral dues, narcotics"))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/?q=retiral%20dues,%20narcotics"));
		mockMvc.perform(get("/api/prior-cases/search")
						.session(session)
						.param("q", "retiral dues, narcotics"))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("Retiral dues")))
				.andExpect(content().string(containsString("WPS")));
		mockMvc.perform(get("/prior-cases/1").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("case-example.docx")))
				.andExpect(content().string(containsString("case-copy.docx")))
				.andExpect(content().string(containsString("Teacher/service")))
				.andExpect(content().string(containsString("not yet reviewed")));

		byte[] uploadedDocument = createDocxBytes("UPLOAD EXAMPLE", "uploadunique fact supplied for search.");
		MockMultipartFile upload = new MockMultipartFile(
				"files", "uploaded-example.docx",
				"application/vnd.openxmlformats-officedocument.wordprocessingml.document", uploadedDocument);
		mockMvc.perform(multipart("/api/prior-cases/import")
						.file(upload)
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.imported").value(1));
		mockMvc.perform(get("/api/prior-cases/search")
						.session(session)
						.param("q", "uploadunique"))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("uploadunique")));
		mockMvc.perform(get("/prior-cases/2/download").session(session))
				.andExpect(status().isOk())
				.andExpect(content().contentTypeCompatibleWith(
						org.springframework.http.MediaType.parseMediaType(
								"application/vnd.openxmlformats-officedocument.wordprocessingml.document")));

		mockMvc.perform(post("/prior-cases/1/metadata")
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf())
						.param("title", "Verified sample case")
						.param("caseNumber", "TEST-1")
						.param("court", "Sample Court")
						.param("decisionDate", "2024-01-02")
						.param("caseCategory", "Verified service matter")
						.param("topicTags", "Teacher/service, Retiral dues"))
				.andExpect(status().is3xxRedirection());
		mockMvc.perform(get("/prior-cases/1").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("Verified sample case")))
				.andExpect(content().string(containsString("TEST-1")))
				.andExpect(content().string(containsString("Verified service matter")));
		mockMvc.perform(get("/prior-cases/1/delete").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("original Word files are not changed")));
		mockMvc.perform(post("/prior-cases/1/delete")
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf()))
				.andExpect(status().is3xxRedirection());
		mockMvc.perform(get("/api/prior-cases/search").session(session).param("q", "qwertyfact"))
				.andExpect(status().isOk())
				.andExpect(content().json("[]"));
		assertTrue(Files.exists(IMPORT_DIRECTORY.resolve("case-example.docx")));

		MvcResult backupRequest = mockMvc.perform(get("/api/backup").session(session))
				.andExpect(request().asyncStarted())
				.andReturn();
		MvcResult backupResult = mockMvc.perform(asyncDispatch(backupRequest))
				.andExpect(status().isOk())
				.andExpect(content().contentType("application/zip"))
				.andReturn();
		Set<String> backupEntries = new HashSet<>();
		try (ZipInputStream archive = new ZipInputStream(
				new ByteArrayInputStream(backupResult.getResponse().getContentAsByteArray()))) {
			ZipEntry entry;
			while ((entry = archive.getNextEntry()) != null) {
				backupEntries.add(entry.getName());
			}
		}
		assertTrue(backupEntries.contains("prior-cases.sqlite3"));
		assertTrue(backupEntries.stream().anyMatch(name -> name.startsWith("prior-case-files/")),
				backupEntries.toString());

		mockMvc.perform(get("/cases/new").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("Facts of this new case")))
				.andExpect(content().string(containsString("Requested relief")));

		mockMvc.perform(post("/cases")
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf())
						.param("title", "Incomplete case")
						.param("facts", ""))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("Enter the facts for this new case.")));
		mockMvc.perform(get("/cases").session(session))
				.andExpect(content().string(containsString("No saved drafts yet.")));

		mockMvc.perform(post("/cases")
						.session(session)
						.param("title", "Delivery claim")
						.param("facts", "New case fact: delivery was delayed.")
						.param("grounds", "Ground supplied by the user.")
						.param("procedure", "No procedure entered.")
						.param("requestedRelief", "Relief supplied by the user."))
				.andExpect(status().isForbidden());

		MvcResult createResult = mockMvc.perform(post("/cases")
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf())
						.param("title", "Delivery claim")
						.param("facts", "New case fact: <em>delivery was delayed</em>.")
						.param("grounds", "Ground supplied by the user.")
						.param("procedure", "No procedure entered.")
						.param("requestedRelief", "Relief supplied by the user."))
				.andExpect(status().is3xxRedirection())
				.andReturn();
		String draftPath = URI.create(createResult.getResponse().getRedirectedUrl()).getPath();
		mockMvc.perform(get("/api/cases/search")
						.session(session)
						.param("q", "delivery delayed"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].title").value("Delivery claim"))
				.andExpect(jsonPath("$[0].section").value("Facts"))
				.andExpect(jsonPath("$[0].excerpt", containsString("delayed")));

		mockMvc.perform(get(draftPath).session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("New case fact: &lt;em&gt;delivery was delayed&lt;/em&gt;.")))
				.andExpect(content().string(containsString("Ground supplied by the user.")))
				.andExpect(content().string(containsString("Procedure")))
				.andExpect(content().string(containsString("Relief supplied by the user.")))
				.andExpect(content().string(containsString("not finalized")));

		mockMvc.perform(post(draftPath)
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf())
						.param("title", "Updated delivery claim")
						.param("facts", "Corrected fact supplied by the user.")
						.param("grounds", "Updated ground.")
						.param("procedure", "")
						.param("requestedRelief", "Updated requested relief."))
				.andExpect(status().is3xxRedirection());

		mockMvc.perform(get(draftPath).session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("Corrected fact supplied by the user.")))
				.andExpect(content().string(containsString("Updated requested relief.")));
		mockMvc.perform(get("/api/cases/search")
						.session(session)
						.param("q", "updated ground"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].section").value("Grounds"))
				.andExpect(jsonPath("$[0].excerpt", containsString("Updated ground")));

		mockMvc.perform(get(draftPath + "/delete").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("This permanently deletes the saved draft")));
		mockMvc.perform(post(draftPath + "/delete")
						.session(session)
						.with(SecurityMockMvcRequestPostProcessors.csrf()))
				.andExpect(status().is3xxRedirection())
				.andExpect(redirectedUrl("/cases"));
		mockMvc.perform(get("/cases").session(session))
				.andExpect(status().isOk())
				.andExpect(content().string(containsString("No saved drafts yet.")))
				.andExpect(content().string(containsString("Draft deleted.")));

		mockMvc.perform(formLogin().user("owner").password("wrong-password"))
				.andExpect(unauthenticated());
	}

	@AfterAll
	static void removeTemporaryStorageDirectory() throws IOException {
		try (Stream<Path> paths = Files.walk(TEST_DIRECTORY)) {
			for (Path path : paths.sorted(Comparator.reverseOrder()).toList()) {
				Files.deleteIfExists(path);
			}
		}
	}

	private static Path createTemporaryTestDirectory() {
		try {
			return Files.createTempDirectory("legal-drafter-test-");
		} catch (IOException exception) {
			throw new ExceptionInInitializerError(exception);
		}
	}

	private static Path createSampleImportDirectory() {
		Path directory = TEST_DIRECTORY.resolve("source");
		try {
			Files.createDirectories(directory);
			Path source = directory.resolve("case-example.docx");
			try (XWPFDocument document = new XWPFDocument();
					OutputStream output = Files.newOutputStream(source)) {
				addParagraph(document, "FACTS OF THE CASE");
				addParagraph(document, "W.P.(S) service matter involving teacher termination and retiral dues. Old-case example fact qwertyfact.");
				addParagraph(document, "GROUNDS");
				addParagraph(document, "Example ground distinctivegroundword.");
				document.write(output);
			}
			Files.copy(source, directory.resolve("case-copy.docx"));
			Files.createFile(directory.resolve("~$locked.docx"));
			Files.createFile(directory.resolve("empty.doc"));
			Files.writeString(directory.resolve("ignored.pdf"), "not a Word document");
			return directory;
		} catch (IOException exception) {
			throw new ExceptionInInitializerError(exception);
		}
	}

	private static void addParagraph(XWPFDocument document, String text) {
		XWPFParagraph paragraph = document.createParagraph();
		paragraph.createRun().setText(text);
	}

	private static byte[] createDocxBytes(String heading, String body) throws IOException {
		try (XWPFDocument document = new XWPFDocument();
				ByteArrayOutputStream output = new ByteArrayOutputStream()) {
			addParagraph(document, heading);
			addParagraph(document, body);
			document.write(output);
			return output.toByteArray();
		}
	}

}
