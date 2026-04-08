package com.example.rendez_vous.Controller;

import com.example.rendez_vous.entity.RendezVous;
import com.example.rendez_vous.service.RendezVousService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/rendezvous")
public class RendezVousController {
    @Autowired
    private RendezVousService rendezVousService;

    @GetMapping("/hello")
    public String sayHello() {
        return "Hello, Spring Boot!";
    }

    // Get ALL appointments (admin)
    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<RendezVous>> listRendezVous() {
        return new ResponseEntity<>(rendezVousService.findAll(), HttpStatus.OK);
    }

    // Get appointment by ID
    @GetMapping(value = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<RendezVous> getById(@PathVariable Long id) {
        return rendezVousService.findById(id)
                .map(rendezVous -> new ResponseEntity<>(rendezVous, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Create new appointment
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<RendezVous> create(@RequestBody RendezVous rendezVous) {
        // Ensure status is PENDING for new appointments
        if (rendezVous.getStatus() == null) {
            rendezVous.setStatus(RendezVous.Status.PENDING);
        }
        
        // Save the appointment
        RendezVous saved = rendezVousService.save(rendezVous);
        
        // Try to send notification via Feign
        try {
            rendezVousService.sendNotification(saved);
            System.out.println("Notification sent successfully for appointment ID: " + saved.getId());
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }
        
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    // Update appointment
    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<RendezVous> update(@PathVariable Long id, @RequestBody RendezVous rendezVous) {
        Optional<RendezVous> updated = rendezVousService.update(id, rendezVous);
        return updated
                .map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Health check for notification service
    @GetMapping(value = "/notification-health", produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<String> notificationHealth() {
        return new ResponseEntity<>(rendezVousService.checkNotificationService(), HttpStatus.OK);
    }

    // Delete appointment
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return rendezVousService.deleteById(id)
            ? new ResponseEntity<>(HttpStatus.NO_CONTENT)
            : new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    // Accept appointment (Doctor accepts PENDING -> CONFIRMED)
    @PutMapping("/{id}/accept")
    public ResponseEntity<RendezVous> accept(@PathVariable Long id) {
        Optional<RendezVous> result = rendezVousService.accept(id);
        return result.map(rv -> new ResponseEntity<>(rv, HttpStatus.OK))
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Reject appointment (Doctor rejects PENDING -> CANCELED)
    @PutMapping("/{id}/reject")
    public ResponseEntity<RendezVous> reject(@PathVariable Long id) {
        Optional<RendezVous> result = rendezVousService.reject(id);
        return result.map(rv -> new ResponseEntity<>(rv, HttpStatus.OK))
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Cancel appointment (Patient cancels -> CANCELED)
    @PutMapping("/{id}/cancel")
    public ResponseEntity<RendezVous> cancel(@PathVariable Long id) {
        Optional<RendezVous> result = rendezVousService.cancel(id);
        return result.map(rv -> new ResponseEntity<>(rv, HttpStatus.OK))
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get ALL pending appointments (for Doctor dashboard)
    @GetMapping("/pending")
    public ResponseEntity<List<RendezVous>> getPendingAppointments() {
        return new ResponseEntity<>(rendezVousService.findPending(), HttpStatus.OK);
    }

    // Get appointments by doctor name
    @GetMapping("/doctor/{doctorName}")
    public ResponseEntity<List<RendezVous>> getByDoctor(@PathVariable String doctorName) {
        return new ResponseEntity<>(rendezVousService.findByDoctorName(doctorName), HttpStatus.OK);
    }

    // Get appointments by patient name (NEW ENDPOINT)
    @GetMapping("/patient/{patientName}")
    public ResponseEntity<List<RendezVous>> getByPatient(@PathVariable String patientName) {
        return new ResponseEntity<>(rendezVousService.findByPatientName(patientName), HttpStatus.OK);
    }

    // Get pending appointments count for a specific doctor (for notification badge)
    @GetMapping("/doctor/{doctorName}/pending/count")
    public ResponseEntity<Map<String, Object>> getPendingCountByDoctor(@PathVariable String doctorName) {
        List<RendezVous> pending = rendezVousService.findByDoctorNameAndStatus(doctorName, RendezVous.Status.PENDING);
        Map<String, Object> response = new HashMap<>();
        response.put("doctorName", doctorName);
        response.put("pendingCount", pending.size());
        response.put("pendingAppointments", pending);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Get pending appointments count for a specific patient (for notification badge)
    @GetMapping("/patient/{patientName}/pending/count")
    public ResponseEntity<Map<String, Object>> getPendingCountByPatient(@PathVariable String patientName) {
        List<RendezVous> pending = rendezVousService.findByPatientNameAndStatus(patientName, RendezVous.Status.PENDING);
        Map<String, Object> response = new HashMap<>();
        response.put("patientName", patientName);
        response.put("pendingCount", pending.size());
        response.put("pendingAppointments", pending);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Get all appointments by patient name with status filter
    @GetMapping("/patient/{patientName}/status/{status}")
    public ResponseEntity<List<RendezVous>> getByPatientAndStatus(
            @PathVariable String patientName, 
            @PathVariable String status) {
        try {
            RendezVous.Status statusEnum = RendezVous.Status.valueOf(status.toUpperCase());
            return new ResponseEntity<>(rendezVousService.findByPatientNameAndStatus(patientName, statusEnum), HttpStatus.OK);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }
}
