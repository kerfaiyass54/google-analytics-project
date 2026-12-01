package com.googleanalytics.analyticsforgoogle.services;

import static org.junit.jupiter.api.Assertions.*;

import com.googleanalytics.analyticsforgoogle.entities.GooglePlayApp;
import com.googleanalytics.analyticsforgoogle.enums.AppType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class GooglePlayAppCleanerTest {
    private GooglePlayAppCleaner cleaner;

    @BeforeEach
    void setUp() {
        cleaner = new GooglePlayAppCleaner();
    }

    @Test
    void cleanConvertsValidCsvValues() {
        GooglePlayApp app = cleaner.clean(
            " Calendar ", "TOOLS", "4.5", "1200", "12M", "1,000+", "Free",
            "0", "Everyone", "Tools", "January 7, 2018", "1.2.0", "4.0 and up"
        );

        assertNotNull(app);
        assertEquals("Calendar", app.getApp());
        assertEquals(4.5, app.getRating());
        assertEquals(1200L, app.getReviews());
        assertEquals(12.0, app.getSizeMb());
        assertEquals(AppType.FREE, app.getType());
        assertEquals("1,000+", app.getInstalls());
        assertEquals("2018-01-07", app.getLastUpdated().toString());
    }

    @Test
    void cleanConvertsKilobytesToMegabytes() {
        GooglePlayApp app = cleaner.clean(
            "Tiny", "TOOLS", "4.0", "10", "512K", "100+", "Paid",
            "1.99", "Everyone", "Tools", "January 7, 2018", "1.0", "4.0 and up"
        );
        assertNotNull(app);
        assertEquals(0.5, app.getSizeMb(), 0.000001);
        assertEquals(AppType.PAID, app.getType());
    }

    @Test
    void cleanRejectsMissingOrInvalidRows() {
        assertNull(cleaner.clean(
            "App", "TOOLS", "NaN", "10", "12M", "100+", "Free",
            "0", "Everyone", "Tools", "January 7, 2018", "1.0", "4.0"
        ));
        assertNull(cleaner.clean(
            "App", "TOOLS", "4.0", "10", "Varies with device", "100+", "Free",
            "0", "Everyone", "Tools", "January 7, 2018", "1.0", "4.0"
        ));
        assertNull(cleaner.clean(
            "App", "TOOLS", "4.0", "10", "12M", "100+", "Free",
            "-1", "Everyone", "Tools", "January 7, 2018", "1.0", "4.0"
        ));
    }

    @Test
    void cleanRejectsBlankRequiredFields() {
        assertNull(cleaner.clean(
            " ", "TOOLS", "4.0", "10", "12M", "100+", "Free",
            "0", "Everyone", "Tools", "January 7, 2018", "1.0", "4.0"
        ));
    }
}
