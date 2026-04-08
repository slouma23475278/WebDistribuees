package com.example.user.controller;

import com.example.user.util.JwtUtil;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JwtUtil jwtUtil;
    private final List<Map<String, Object>> users = new ArrayList<>();

    public AuthController(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;

        Map<String, Object> user1 = new HashMap<>();
        user1.put("id", 1L);
        user1.put("name", "Jean Dupont");
        user1.put("email", "jean.dupont@example.com");
        user1.put("password", "password");
        user1.put("phone", "+33 6 12 34 56 78");
        user1.put("role", "PATIENT");
        users.add(user1);

        Map<String, Object> user2 = new HashMap<>();
        user2.put("id", 2L);
        user2.put("name", "Dr. Marie Martin");
        user2.put("email", "dr.martin@medilink.com");
        user2.put("password", "password");
        user2.put("phone", "+33 6 98 76 54 32");
        user2.put("role", "DOCTOR");
        users.add(user2);
    }

    @PostMapping(value = "/login",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> credentials) {

        String email = credentials.get("email");
        String password = credentials.get("password");

        Map<String, Object> user = users.stream()
                .filter(u ->
                        u.get("email").equals(email)
                        && u.get("password").equals(password)
                )
                .findFirst()
                .orElse(null);

        if (user != null) {
            // Generate real JWT token
            String token = jwtUtil.generateToken(email);

            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("role", user.get("role"));
            response.put("message", "Login successful");

            return ResponseEntity.ok(response);
        }

        return ResponseEntity.status(401)
                .body(Map.of("error", "Invalid email or password"));
    }
}
