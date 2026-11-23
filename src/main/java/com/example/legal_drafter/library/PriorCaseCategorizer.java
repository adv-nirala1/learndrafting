package com.example.legal_drafter.library;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

@Component
public class PriorCaseCategorizer {

	private static final Pattern WPS = Pattern.compile("\\bWPS\\b|\\bW\\.?\\s*P\\.?\\s*\\(\\s*S\\s*\\)", Pattern.CASE_INSENSITIVE);
	private static final Pattern WPC = Pattern.compile("\\bWPC\\b|\\bW\\.?\\s*P\\.?\\s*\\(\\s*C\\s*\\)", Pattern.CASE_INSENSITIVE);
	private static final Pattern BAIL = Pattern.compile(
			"\\b(?:anticipatory|regular) bail\\b|\\bbail (?:application|petition)\\b|\\bapplication for bail\\b",
			Pattern.CASE_INSENSITIVE);
	private static final Pattern TEACHER = Pattern.compile("\\bteachers?\\b", Pattern.CASE_INSENSITIVE);
	private static final Pattern SERVICE = Pattern.compile("\\bservice\\b", Pattern.CASE_INSENSITIVE);
	private static final Pattern TERMINATION = Pattern.compile("\\b(?:terminat(?:e|ed|ion)|dismiss(?:al|ed)?|removal from service)\\b", Pattern.CASE_INSENSITIVE);
	private static final Pattern MURDER_SECTION = Pattern.compile(
			"\\b(?:section|sec\\.?|u/s)\\s*302\\s*(?:ipc)?\\b", Pattern.CASE_INSENSITIVE);

	public CategorySuggestion suggest(String filename, String text) {
		String sourceName = filename == null ? "" : filename;
		String content = text == null ? "" : text;
		String searchable = sourceName + "\n" + content;
		String lower = searchable.toLowerCase(Locale.ROOT);

		String caseCategory;
		if (lower.contains("w.p. (hc)") || lower.contains("habeas corpus")) caseCategory = "W.P. (Habeas Corpus)";
		else if (lower.contains("w.p. (pil)") || lower.contains("public interest litigation")) caseCategory = "W.P. (PIL)";
		else if (WPS.matcher(sourceName).find() || WPS.matcher(content).find()) caseCategory = "W.P. (S) / WPS";
		else if (lower.contains("w.p. (l)") || lower.contains("labour and industrial")) caseCategory = "W.P. (L)";
		else if (lower.contains("w.p. (t)") || lower.contains("tax matter")) caseCategory = "W.P. (T)";
		else if (lower.contains("article 227") || lower.contains("art. 227")) caseCategory = "W.P. (Art. 227)";
		else if (lower.contains("w.p. (cr") || lower.contains("criminal writ")) caseCategory = "W.P. (Cr.)";
		else if (WPC.matcher(sourceName).find() || WPC.matcher(content).find()) caseCategory = "W.P. (C)";
		else if (lower.contains("writ appeal")) caseCategory = "Writ Appeal";
		else if (lower.contains("first appeal") && lower.contains("matrimonial")) caseCategory = "F.A. (MAT)";
		else if (lower.contains("first appeal") && lower.contains("misc")) caseCategory = "F.A. (Misc.)";
		else if (lower.contains("first appeal") || lower.contains("f.a. no")) caseCategory = "F.A.";
		else if (lower.contains("second appeal") || lower.contains("s.a. no")) caseCategory = "S.A.";
		else if (lower.contains("m.a.c.") || lower.contains("compensation appeal")) caseCategory = "M.A.C.";
		else if (lower.contains("miscellaneous appeal") || lower.contains("m.a. no")) caseCategory = "M.A.";
		else if (lower.contains("civil revision") || lower.contains("c.r. no")) caseCategory = "C.R.";
		else if (lower.contains("review petition")) caseCategory = "Review Petition";
		else if (lower.contains("transfer petition") && lower.contains("civil")) caseCategory = "Tr. Pet. (Civil)";
		else if (lower.contains("transfer petition") && lower.contains("criminal")) caseCategory = "Tr. Pet. (Criminal)";
		else if (BAIL.matcher(sourceName).find() || BAIL.matcher(content).find()
				|| hasWord(sourceName, "bail") || lower.contains("m.cr.c.")) {
			caseCategory = lower.contains("anticipatory") || lower.contains("m.cr.c. (a)")
					|| lower.contains("m.cr.c.(a)") ? "Bail Applications (Anticipatory)" : "Bail Applications (Regular)";
		} else if (lower.contains("criminal appeal") || lower.contains("cr.a.")) caseCategory = "Cr.A.";
		else if (lower.contains("acquittal appeal") || lower.contains("acq. app.")) caseCategory = "Acq. App.";
		else if (lower.contains("criminal revision") || lower.contains("cr.rev.")) caseCategory = "Cr.Rev.";
		else if (lower.contains("criminal miscellaneous petition") || lower.contains("cr.m.p.")) caseCategory = "Cr.M.P.";
		else if (lower.contains("criminal reference") || lower.contains("cr. ref.")) caseCategory = "Cr. Ref.";
		else if (lower.contains("contempt case")) caseCategory = "Cont. Case";
		else if (lower.contains("election petition") || lower.contains("e.p.")) caseCategory = "E.P.";
		else if (lower.contains("tax case")) caseCategory = "Tax Case";
		else if (lower.contains("company petition") || lower.contains("comp. pet.")) caseCategory = "Comp. Pet.";
		else if (lower.contains("arbitration request")) caseCategory = "Arbitration Request";
		else if (lower.contains("arbitration appeal")) caseCategory = "Arbitration Appeal";
		else if (lower.contains("arbitration application")) caseCategory = "Arbitration Application";
		else if (lower.contains("miscellaneous petition") || lower.contains("m.cr.p.") || lower.contains("c.p.cvt")) caseCategory = "Miscellaneous Petition";
		else if (lower.contains("civil reference") || lower.contains("cvlref")) caseCategory = "CVLREF";
		else if (lower.contains("interlocutory application") || lower.contains("i.a.")) caseCategory = "I.A.";
		else if (lower.contains("miscellaneous civil case") || lower.contains("m.c.c.")) caseCategory = "M.C.C.";
		else caseCategory = "Unclassified";

		List<String> topics = new ArrayList<>();
		if (containsAny(lower, "retiral dues", "retirement dues", "retirement benefits", "pension", "gratuity")) {
			topics.add("Retiral dues");
		}
		if (TEACHER.matcher(searchable).find() && SERVICE.matcher(searchable).find()) {
			topics.add("Teacher/service");
		}
		if (TERMINATION.matcher(searchable).find()) {
			topics.add("Termination");
		}
		if (containsAny(lower, "narcotic", "ndps", "psychotropic")) {
			topics.add("Narcotics");
		}
		if (hasWord(searchable, "murder") || MURDER_SECTION.matcher(searchable).find()) {
			topics.add("Murder");
		}
		if (containsAny(lower, "rape", "sexual assault", "sexual offence", "sexual offense")) {
			topics.add("Sexual offence");
		}
		if (hasWord(searchable, "ipc") || lower.contains("indian penal code")) {
			topics.add("IPC reference");
		}
		if (hasWord(searchable, "excise")) {
			topics.add("Excise");
		}
		if (caseCategory.startsWith("Bail Applications (")) {
			topics.add("Bail");
		}
		return new CategorySuggestion(caseCategory, String.join(", ", topics));
	}

	private static boolean containsAny(String text, String... phrases) {
		for (String phrase : phrases) {
			if (text.contains(phrase)) {
				return true;
			}
		}
		return false;
	}

	private static boolean hasWord(String text, String word) {
		return Pattern.compile("\\b" + Pattern.quote(word) + "\\b", Pattern.CASE_INSENSITIVE)
				.matcher(text).find();
	}
}
