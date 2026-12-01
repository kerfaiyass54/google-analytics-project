package com.googleanalytics.identity.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.googleanalytics.identity.client.KeycloakAdminClient;
import com.googleanalytics.identity.dto.ProfileResponse;
import com.googleanalytics.identity.dto.ProfileUpdateRequest;
import com.googleanalytics.identity.entity.IdentityUser;
import com.googleanalytics.identity.repository.IdentityUserRepository;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ProfileServiceTest {
    @Mock KeycloakAdminClient keycloak;
    @Mock IdentityUserRepository users;
    private ProfileService service;

    @BeforeEach
    void setUp() { service = new ProfileService(keycloak, users); }

    @Test
    void getProfileReturnsSynchronizedUser() {
        IdentityUser user = new IdentityUser("user-1");
        user.synchronize("yassine", "y@example.com", "Yassine", "K", true, true, null);
        when(users.findById("user-1")).thenReturn(Optional.of(user));

        ProfileResponse response = service.getProfile("user-1");

        assertEquals("y@example.com", response.email());
        assertTrue(response.emailVerified());
    }

    @Test
    void getProfileExplainsWhenUserHasNotBeenSynchronized() {
        when(users.findById("missing")).thenReturn(Optional.empty());
        assertThrows(IllegalStateException.class, () -> service.getProfile("missing"));
    }

    @Test
    void changingEmailMarksItUnverifiedAndRequestsVerification() throws Exception {
        IdentityUser user = new IdentityUser("user-1");
        user.synchronize("yassine", "old@example.com", "Old", "Name", true, true, null);
        when(users.findById("user-1")).thenReturn(Optional.of(user));
        JsonNode updated = new ObjectMapper().readTree("""
            {"username":"yassine","email":"new@example.com","firstName":"New","lastName":"Name","enabled":true,"emailVerified":false}
            """);
        when(keycloak.updateUser(eq("user-1"), anyMap())).thenReturn(updated);
        when(users.save(any(IdentityUser.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProfileResponse response = service.updateProfile(
            "user-1", new ProfileUpdateRequest("New", "Name", "new@example.com")
        );

        ArgumentCaptor<Map<String, Object>> captor = ArgumentCaptor.forClass(Map.class);
        verify(keycloak).updateUser(eq("user-1"), captor.capture());
        assertEquals(false, captor.getValue().get("emailVerified"));
        verify(keycloak).sendVerificationEmail("user-1");
        assertFalse(response.emailVerified());
        assertEquals("new@example.com", response.email());
    }

    @Test
    void unchangedEmailDoesNotSendVerificationAgain() throws Exception {
        IdentityUser user = new IdentityUser("user-1");
        user.synchronize("yassine", "same@example.com", "Y", "K", true, true, null);
        when(users.findById("user-1")).thenReturn(Optional.of(user));
        JsonNode updated = new ObjectMapper().readTree("""
            {"username":"yassine","email":"same@example.com","firstName":"Y2","lastName":"K","enabled":true,"emailVerified":true}
            """);
        when(keycloak.updateUser(eq("user-1"), anyMap())).thenReturn(updated);
        when(users.save(any(IdentityUser.class))).thenAnswer(invocation -> invocation.getArgument(0));

        service.updateProfile("user-1", new ProfileUpdateRequest("Y2", "K", "same@example.com"));

        verify(keycloak, never()).sendVerificationEmail(anyString());
    }

    @Test
    void passwordResetDelegatesToKeycloak() {
        service.requestPasswordReset("user-1");
        verify(keycloak).sendPasswordResetEmail("user-1");
    }
}
