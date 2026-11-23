package com.example.legal_drafter.usage;

import java.time.Instant;
import java.util.concurrent.atomic.AtomicLong;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Lightweight, in-memory request counters for small demo deployments. */
@Component
public class RequestVolumeMetrics extends OncePerRequestFilter {

	private final Instant startedAt = Instant.now();
	private final AtomicLong totalRequests = new AtomicLong();
	private final AtomicLong apiRequests = new AtomicLong();
	private final AtomicLong uploadRequests = new AtomicLong();
	private final long[] minuteSlots = new long[60];
	private final long[] minuteCounts = new long[60];

	public RequestVolumeMetrics() {
		java.util.Arrays.fill(minuteSlots, Long.MIN_VALUE);
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, java.io.IOException {
		String path = request.getRequestURI();
		if (!"/api/usage".equals(path)) {
			record(path, request.getMethod());
		}
		chain.doFilter(request, response);
	}

	private void record(String path, String method) {
		totalRequests.incrementAndGet();
		if (path.startsWith("/api/")) {
			apiRequests.incrementAndGet();
		}
		if ("POST".equalsIgnoreCase(method)
				&& (path.endsWith("/import") || path.equals("/api/drafts/import-text"))) {
			uploadRequests.incrementAndGet();
		}
		long minute = Instant.now().getEpochSecond() / 60;
		int slot = Math.floorMod(minute, minuteSlots.length);
		synchronized (minuteSlots) {
			if (minuteSlots[slot] != minute) {
				minuteSlots[slot] = minute;
				minuteCounts[slot] = 0;
			}
			minuteCounts[slot]++;
		}
	}

	public Snapshot snapshot() {
		long currentMinute = Instant.now().getEpochSecond() / 60;
		long recent = 0;
		synchronized (minuteSlots) {
			for (int i = 0; i < minuteSlots.length; i++) {
				if (minuteSlots[i] >= currentMinute - 59 && minuteSlots[i] <= currentMinute) {
					recent += minuteCounts[i];
				}
			}
		}
		return new Snapshot(startedAt, totalRequests.get(), apiRequests.get(), uploadRequests.get(), recent);
	}

	public record Snapshot(Instant startedAt, long totalRequests, long apiRequests,
			long uploadRequests, long requestsLastHour) { }
}
