package com.example.legal_drafter.library;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

import org.apache.poi.openxml4j.util.ZipSecureFile;
import org.apache.poi.hwpf.HWPFDocument;
import org.apache.poi.hwpf.extractor.WordExtractor;
import org.apache.poi.xwpf.usermodel.IBodyElement;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Component;

@Component
public class PriorCaseTextExtractor {

	private static final int MAX_EXTRACTED_CHARACTERS = 1_000_000;

	static {
		ZipSecureFile.setMinInflateRatio(0.01);
		ZipSecureFile.setMaxEntrySize(50L * 1024 * 1024);
	}

	public String extract(Path file) throws IOException {
		String name = file.getFileName().toString().toLowerCase();
		String text;
		if (name.endsWith(".docx")) {
			text = extractDocx(file);
		} else if (name.endsWith(".doc")) {
			text = extractDoc(file);
		} else {
			throw new IOException("Unsupported Word document type.");
		}
		if (text.length() > MAX_EXTRACTED_CHARACTERS) {
			throw new IOException("Extracted text exceeds the per-document size limit.");
		}
		return text.replace('\u0000', ' ').replace("\r\n", "\n").replace('\r', '\n');
	}

	private static String extractDocx(Path file) throws IOException {
		StringBuilder text = new StringBuilder();
		try (InputStream input = Files.newInputStream(file); XWPFDocument document = new XWPFDocument(input)) {
			for (IBodyElement element : document.getBodyElements()) {
				if (element instanceof XWPFParagraph paragraph) {
					append(text, paragraph.getText());
				} else if (element instanceof XWPFTable table) {
					appendTable(text, table);
				}
			}
		}
		return text.toString();
	}

	private static void appendTable(StringBuilder text, XWPFTable table) throws IOException {
		for (XWPFTableRow row : table.getRows()) {
			for (XWPFTableCell cell : row.getTableCells()) {
				append(text, cell.getText().replace('\n', ' '));
				text.append('\t');
			}
			text.append('\n');
			checkLimit(text);
		}
	}

	private static String extractDoc(Path file) throws IOException {
		try (InputStream input = Files.newInputStream(file);
				HWPFDocument document = new HWPFDocument(input);
				WordExtractor extractor = new WordExtractor(document)) {
			return extractor.getText();
		}
	}

	private static void append(StringBuilder text, String paragraph) throws IOException {
		if (paragraph != null && !paragraph.isBlank()) {
			text.append(paragraph).append('\n');
			checkLimit(text);
		}
	}

	private static void checkLimit(StringBuilder text) throws IOException {
		if (text.length() > MAX_EXTRACTED_CHARACTERS) {
			throw new IOException("Extracted text exceeds the per-document size limit.");
		}
	}
}
