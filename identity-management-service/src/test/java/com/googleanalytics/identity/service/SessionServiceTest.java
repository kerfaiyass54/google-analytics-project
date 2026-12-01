package com.googleanalytics.identity.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.googleanalytics.identity.entity.IdentitySession;
import com.googleanalytics.identity.repository.IdentitySessionRepository;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SessionServiceTest {
    @Mock IdentitySessionRepository sessions;

    @Test
    void mapsSessionsForTheRequestedUser() {
        IdentitySession session = new IdentitySession("session-1");
        Instant started = Instant.parse("2026-01-01T10:00:00Z");
        session.markActive("user-1", "127.0.0.1", started, started, "google-analytics");
        when(sessions.findByUserIdOrderByStartedAtDesc("user-1")).thenReturn(List.of(session));

        var result = new SessionService(sessions).findUserSessions("user-1");

        assertEquals(1, result.size());
        assertEquals("session-1", result.get(0).id());
        assertEquals("ACTIVE", result.get(0).status());
        assertEquals("127.0.0.1", result.get(0).ipAddress());
    }

    @Test
    void summaryContainsSevenDailyBucketsAndCurrentTotals() {
        when(sessions.countByStatus("ACTIVE")).thenReturn(2L);
        when(sessions.countByStatus("CLOSED")).thenReturn(5L);
        when(sessions.countByStatusAndStartedAtGreaterThanEqualAndStartedAtLessThan(
            eq("ACTIVE"), any(Instant.class), any(Instant.class))).thenReturn(1L);
        when(sessions.countByStatusAndStartedAtGreaterThanEqualAndStartedAtLessThan(
            eq("CLOSED"), any(Instant.class), any(Instant.class))).thenReturn(1L);
        when(sessions.findByStatus("CLOSED")).thenReturn(List.of());

        var result = new SessionService(sessions).summary();

        assertEquals(2L, result.active());
        assertEquals(5L, result.closed());
        assertEquals(7, result.daily().size());
        assertTrue(result.daily().stream().allMatch(day -> day.started() == 2L && day.closed() == 0L));
    }
}
