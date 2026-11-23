package com.example.legal_drafter.cases;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import org.springframework.web.server.ResponseStatusException;

@Controller
@RequestMapping("/cases")
public class CaseDraftController {

	private final CaseDraftService caseDraftService;

	public CaseDraftController(CaseDraftService caseDraftService) {
		this.caseDraftService = caseDraftService;
	}

	@GetMapping
	public String list(Model model) throws IOException {
		model.addAttribute("drafts", caseDraftService.findAll());
		return "cases/list";
	}

	@GetMapping("/new")
	public String newDraft(Model model) {
		populateForm(model, new CaseDraftForm(), "/cases", "Create draft");
		return "cases/form";
	}

	@PostMapping
	public String create(@ModelAttribute("caseForm") CaseDraftForm form, Model model) throws IOException {
		List<String> errors = caseDraftService.validate(form);
		if (!errors.isEmpty()) {
			model.addAttribute("errors", errors);
			populateForm(model, form, "/cases", "Create draft");
			return "cases/form";
		}

		CaseDraft draft = caseDraftService.create(form);
		return "redirect:/cases/" + draft.id();
	}

	@GetMapping("/{id}")
	public String detail(@PathVariable UUID id, Model model) throws IOException {
		model.addAttribute("draft", requireDraft(id));
		return "cases/detail";
	}

	@GetMapping("/{id}/edit")
	public String edit(@PathVariable UUID id, Model model) throws IOException {
		CaseDraft draft = requireDraft(id);
		populateForm(model, toForm(draft), "/cases/" + id, "Save changes");
		model.addAttribute("editing", true);
		return "cases/form";
	}

	@PostMapping("/{id}")
	public String update(@PathVariable UUID id, @ModelAttribute("caseForm") CaseDraftForm form, Model model)
			throws IOException {
		CaseDraft existing = requireDraft(id);
		List<String> errors = caseDraftService.validate(form);
		if (!errors.isEmpty()) {
			model.addAttribute("errors", errors);
			populateForm(model, form, "/cases/" + id, "Save changes");
			model.addAttribute("editing", true);
			return "cases/form";
		}

		caseDraftService.update(existing, form);
		return "redirect:/cases/" + id;
	}

	@GetMapping("/{id}/delete")
	public String confirmDelete(@PathVariable UUID id, Model model) throws IOException {
		model.addAttribute("draft", requireDraft(id));
		return "cases/delete";
	}

	@PostMapping("/{id}/delete")
	public String delete(@PathVariable UUID id, RedirectAttributes redirectAttributes) throws IOException {
		if (!caseDraftService.delete(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		redirectAttributes.addFlashAttribute("message", "Draft deleted.");
		return "redirect:/cases";
	}

	private CaseDraft requireDraft(UUID id) throws IOException {
		return caseDraftService.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
	}

	private static void populateForm(Model model, CaseDraftForm form, String formAction, String buttonLabel) {
		model.addAttribute("caseForm", form);
		model.addAttribute("formAction", formAction);
		model.addAttribute("buttonLabel", buttonLabel);
	}

	private static CaseDraftForm toForm(CaseDraft draft) {
		CaseDraftForm form = new CaseDraftForm();
		form.setTitle(draft.title());
		form.setFacts(draft.facts());
		form.setGrounds(draft.grounds());
		form.setProcedure(draft.procedure());
		form.setRequestedRelief(draft.requestedRelief());
		return form;
	}
}
