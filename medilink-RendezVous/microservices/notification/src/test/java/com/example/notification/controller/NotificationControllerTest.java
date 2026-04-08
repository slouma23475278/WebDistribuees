package com.example.notification.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(NotificationController.class)
class NotificationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void testPing() throws Exception {
        mockMvc.perform(get("/notification/ping"))
                .andExpect(status().isOk())
                .andExpect(content().string("notification-ok"));
    }

    @Test
    void testSendNotification() throws Exception {
        String requestBody = """
            {
                "type": "EMAIL",
                "recipient": "patient@example.com",
                "patientName": "John Doe",
                "doctorName": "Dr. Smith",
                "date": "2026-04-10",
                "time": "14:00"
            }
            """;

        mockMvc.perform(post("/notification/send")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Notification sent successfully"))
                .andExpect(jsonPath("$.notificationId").exists())
                .andExpect(jsonPath("$.type").value("EMAIL"))
                .andExpect(jsonPath("$.recipient").value("patient@example.com"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void testSendNotificationWithDefaults() throws Exception {
        String requestBody = """
            {}
            """;

        mockMvc.perform(post("/notification/send")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.type").value("UNKNOWN"))
                .andExpect(jsonPath("$.recipient").value("unknown"));
    }
}