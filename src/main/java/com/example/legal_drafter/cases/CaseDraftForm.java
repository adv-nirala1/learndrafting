package com.example.legal_drafter.cases;

public class CaseDraftForm {

	private String title = "";
	private String facts = "";
	private String grounds = "";
	private String procedure = "";
	private String requestedRelief = "";

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getFacts() {
		return facts;
	}

	public void setFacts(String facts) {
		this.facts = facts;
	}

	public String getGrounds() {
		return grounds;
	}

	public void setGrounds(String grounds) {
		this.grounds = grounds;
	}

	public String getProcedure() {
		return procedure;
	}

	public void setProcedure(String procedure) {
		this.procedure = procedure;
	}

	public String getRequestedRelief() {
		return requestedRelief;
	}

	public void setRequestedRelief(String requestedRelief) {
		this.requestedRelief = requestedRelief;
	}
}
