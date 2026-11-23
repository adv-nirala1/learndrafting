package com.example.legal_drafter;

import java.io.IOException;

import com.example.legal_drafter.security.OwnerSetupService;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class WebPagesController {

	private final OwnerSetupService ownerSetupService;

	public WebPagesController(OwnerSetupService ownerSetupService) {
		this.ownerSetupService = ownerSetupService;
	}

	@GetMapping({"/", "/Library.html"})
	public String library() {
		return "library";
	}

	@GetMapping("/dashboard")
	public String dashboard() {
		return "redirect:/";
	}

	@GetMapping("/login")
	public String login() {
		if (!ownerSetupService.isConfigured()) {
			return "redirect:/setup";
		}
		return "login";
	}

	@GetMapping("/setup")
	public String setupPage() {
		if (ownerSetupService.isConfigured()) {
			return "redirect:/login";
		}
		return "setup";
	}

	@PostMapping("/setup")
	public String configureOwner(@RequestParam String username, @RequestParam String password,
			RedirectAttributes redirectAttributes) throws IOException {
		try {
			ownerSetupService.configure(username, password);
		} catch (IllegalArgumentException | IllegalStateException exception) {
			redirectAttributes.addFlashAttribute("setupError", exception.getMessage());
			return "redirect:/setup";
		}
		return "redirect:/login?setupComplete";
	}
}
