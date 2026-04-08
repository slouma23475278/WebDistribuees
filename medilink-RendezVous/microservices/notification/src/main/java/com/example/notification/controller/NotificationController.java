package com.example.notification.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/notification")
public class NotificationController {

    @GetMapping(value = "/ping", produces = MediaType.TEXT_PLAIN_VALUE)
    public String ping() {
        return "notification-ok";
    }

    @PostMapping(value = "/send", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> sendNotification(@RequestBody Map<String, Object> notification) {
        // Simulate sending notification
        String type = (String) notification.getOrDefault("type", "UNKNOWN");
        String recipient = (String) notification.getOrDefault("recipient", "unknown");
        String patientName = (String) notification.getOrDefault("patientName", "Patient");
        
        System.out.println("=== NOTIFICATION SENT ===");
        System.out.println("Type: " + type);
        System.out.println("Recipient: " + recipient);
        System.out.println("Patient: " + patientName);
        
        if (notification.containsKey("doctorName")) {
            System.out.println("Doctor: " + notification.get("doctorName"));
        }
        if (notification.containsKey("date")) {
            System.out.println("Date: " + notification.get("date"));
        }
        if (notification.containsKey("time")) {
            System.out.println("Time: " + notification.get("time"));
        }
        System.out.println("=========================");
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Notification sent successfully");
        response.put("notificationId", UUID.randomUUID().toString());
        response.put("type", type);
        response.put("recipient", recipient);
        response.put("timestamp", java.time.Instant.now().toString());
        
        return ResponseEntity.ok(response);
    }
}
