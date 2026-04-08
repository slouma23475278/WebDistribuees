package com.example.user.controller;

import com.example.user.client.PaiementClient;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/users")
public class UserController {

    private final PaiementClient paiementClient;
    
    // Simulated database
    private final List<Map<String, Object>> users = new ArrayList<>();
    private Long nextId = 1L;

    public UserController(PaiementClient paiementClient) {
        this.paiementClient = paiementClient;
        
        // Add some sample data
        Map<String, Object> user1 = new HashMap<>();
        user1.put("id", 1L);
        user1.put("name", "Jean Dupont");
        user1.put("email", "jean.dupont@example.com");
        user1.put("phone", "+33 6 12 34 56 78");
        user1.put("role", "PATIENT");
        users.add(user1);

        Map<String, Object> user2 = new HashMap<>();
        user2.put("id", 2L);
        user2.put("name", "Dr. Marie Martin");
        user2.put("email", "dr.martin@medilink.com");
        user2.put("phone", "+33 6 98 76 54 32");
        user2.put("role", "DOCTOR");
        users.add(user2);
        
        nextId = 3L;
    }

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<Map<String, Object>>> listUsers() {
        return ResponseEntity.ok(users);
    }

    @GetMapping(value = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> getUserById(@PathVariable Long id) {
        return users.stream()
                .filter(u -> u.get("id").equals(id))
                .findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> createUser(@RequestBody Map<String, Object> user) {
        user.put("id", nextId++);
        users.add(user);
        return ResponseEntity.ok(user);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> user) {
        for (int i = 0; i < users.size(); i++) {
            if (users.get(i).get("id").equals(id)) {
                user.put("id", id);
                users.set(i, user);
                return ResponseEntity.ok(user);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        boolean removed = users.removeIf(u -> u.get("id").equals(id));
        return removed ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/hello")
    public String sayHello() {
        return "User Service is running!";
    }

    // AUTH: Login endpoint (mapped to /users/auth/login)
    @PostMapping(value = "/auth/login", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> credentials) {
        return doLogin(credentials);
    }
    
    // AUTH: Login endpoint for /api/auth/login (Gateway routes here)
    @PostMapping(value = "/api/auth/login", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> loginApi(@RequestBody Map<String, String> credentials) {
        return doLogin(credentials);
    }
    
    // Shared login logic
    private ResponseEntity<Map<String, Object>> doLogin(Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        
        Map<String, Object> user = users.stream()
                .filter(u -> u.get("email").equals(email))
                .findFirst()
                .orElse(null);
        
        if (user != null) {
            String token = "jwt_token_" + System.currentTimeMillis();
            
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("user", user);
            response.put("message", "Login successful");
            
            return ResponseEntity.ok(response);
        }
        
        return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }

    // FEIGN SCENARIO 2: User -> Paiement
    // Get user with their payment history via Feign
    @GetMapping(value = "/{id}/paiements", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> getUserWithPaiements(@PathVariable Long id) {
        Map<String, Object> user = users.stream()
                .filter(u -> u.get("id").equals(id))
                .findFirst()
                .orElse(null);
        
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        
        try {
            ResponseEntity<List<Map<String, Object>>> paiementResponse = 
                    paiementClient.getPaiementsByUser(id);
            
            Map<String, Object> result = new HashMap<>();
            result.put("user", user);
            result.put("paiements", paiementResponse.getBody());
            result.put("paiementsCount", paiementResponse.getBody() != null ? paiementResponse.getBody().size() : 0);
            
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("user", user);
            result.put("paiements", List.of());
            result.put("paiementsCount", 0);
            result.put("error", "Paiement service unavailable: " + e.getMessage());
            
            return ResponseEntity.ok(result);
        }
    }

    // Health check for Feign communication
    @GetMapping(value = "/paiements/health", produces = MediaType.TEXT_PLAIN_VALUE)
    public String checkPaiementServiceHealth() {
        try {
            ResponseEntity<List<Map<String, Object>>> response = paiementClient.getAllPaiements();
            if (response.getStatusCode().is2xxSuccessful()) {
                return "OK - Paiement service is reachable via Feign";
            }
            return "ERROR - Paiement service returned: " + response.getStatusCode();
        } catch (Exception e) {
            return "ERROR - Cannot reach Paiement service: " + e.getMessage();
        }
    }
}
