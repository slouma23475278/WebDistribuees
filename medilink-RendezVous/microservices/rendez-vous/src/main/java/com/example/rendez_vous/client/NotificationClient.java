package com.example.rendez_vous.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@FeignClient(name = "notification", url = "http://notification:8050")
public interface NotificationClient {
    @GetMapping(value = "/notification/ping", produces = MediaType.TEXT_PLAIN_VALUE)
    String ping();
    
    @PostMapping(value = "/notification/send", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<Map<String, Object>> sendNotification(@RequestBody Map<String, Object> notification);
}
