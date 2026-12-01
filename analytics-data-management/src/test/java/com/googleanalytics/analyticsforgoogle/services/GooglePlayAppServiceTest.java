package com.googleanalytics.analyticsforgoogle.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.googleanalytics.analyticsforgoogle.dtos.GooglePlayAppRequest;
import com.googleanalytics.analyticsforgoogle.dtos.GooglePlayAppResponse;
import com.googleanalytics.analyticsforgoogle.entities.GooglePlayApp;
import com.googleanalytics.analyticsforgoogle.enums.AppType;
import com.googleanalytics.analyticsforgoogle.mapper.GooglePlayAppMapper;
import com.googleanalytics.analyticsforgoogle.repositories.GooglePlayAppRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.apache.kafka.common.errors.DuplicateResourceException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class GooglePlayAppServiceTest {
    @Mock GooglePlayAppRepository repository;
    @Mock NotificationEventPublisher events;
    private GooglePlayAppService service;

    @BeforeEach
    void setUp() {
        service = new GooglePlayAppService(repository, new GooglePlayAppMapper(), events);
    }

    private GooglePlayAppRequest request(String app) {
        return new GooglePlayAppRequest(
            app, "TOOLS", 4.5, 120L, 12.0, "1,000+", AppType.FREE,
            BigDecimal.ZERO, "Everyone", "Tools", LocalDate.of(2026, 1, 1),
            "1.0", "Android 8.0 and up"
        );
    }

    @Test
    void createAssignsOwnerAndPublishesCreationEvent() {
        when(repository.existsByAppIgnoreCase("Calendar")).thenReturn(false);
        when(repository.save(any(GooglePlayApp.class))).thenAnswer(invocation -> {
            GooglePlayApp app = invocation.getArgument(0);
            app.setId(42L);
            return app;
        });

        GooglePlayAppResponse response = service.create(request(" Calendar "), " owner@example.com ");

        assertEquals(42L, response.id());
        assertEquals("Calendar", response.app());
        assertEquals("owner@example.com", response.email());
        verify(repository).save(argThat(app -> "owner@example.com".equals(app.getEmail())));
        verify(events).publishAfterCommit("APP_CREATED", 42L, "Calendar");
    }

    @Test
    void createRejectsRequestsWithoutAnAuthenticatedOwner() {
        assertThrows(IllegalArgumentException.class, () -> service.create(request("Calendar"), " "));
        verifyNoInteractions(repository, events);
    }

    @Test
    void createRejectsDuplicateApplicationNamesIgnoringCase() {
        when(repository.existsByAppIgnoreCase("calendar")).thenReturn(true);

        assertThrows(DuplicateResourceException.class,
            () -> service.create(request(" Calendar "), "owner@example.com"));

        verify(repository, never()).save(any());
        verifyNoInteractions(events);
    }
}
