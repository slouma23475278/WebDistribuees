 package com.example.user.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;
import java.util.Map;

/**
 * Feign Client for Paiement Service Communication
 * 
 * IMPORTANT: Since Eureka is disabled in this setup, we use explicit URL.
 * In production with Eureka enabled, remove the 'url' parameter and enable Eureka.
 * 
 * For Eureka-enabled setup:
 * @FeignClient(name = "paiement", url = "http://paiement:8070")
 */
@FeignClient(name = "paiement", url = "http://paiement:8070")
public interface PaiementClient {

    @GetMapping(value = "/paiements", produces = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<List<Map<String, Object>>> getAllPaiements();

    @GetMapping(value = "/paiements/user/{userId}", produces = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<List<Map<String, Object>>> getPaiementsByUser(@PathVariable("userId") Long userId);

    @GetMapping(value = "/paiements/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<Map<String, Object>> getPaiementById(@PathVariable("id") Long id);

    @PostMapping(value = "/paiements", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<Map<String, Object>> createPaiement(@RequestBody Map<String, Object> paiement);
}
