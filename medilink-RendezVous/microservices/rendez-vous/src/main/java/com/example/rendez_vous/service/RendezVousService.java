package com.example.rendez_vous.service;

import com.example.rendez_vous.client.NotificationClient;
import com.example.rendez_vous.entity.RendezVous;
import com.example.rendez_vous.repository.RendezVousRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class RendezVousService {
    @Autowired
    private RendezVousRepository rendezVousRepository;

    @Autowired(required = false)
    private NotificationClient notificationClient;

    public List<RendezVous> findAll() {
        return rendezVousRepository.findAll();
    }

    public Optional<RendezVous> findById(Long id) {
        return rendezVousRepository.findById(id);
    }

    public RendezVous save(RendezVous rendezVous) {
        // Ensure status is PENDING for new appointments
        if (rendezVous.getStatus() == null) {
            rendezVous.setStatus(RendezVous.Status.PENDING);
        }
        
        RendezVous created = rendezVousRepository.save(rendezVous);
        
        // Send notification to the doctor
        sendNotification(created);
        
        return created;
    }

    public Optional<RendezVous> update(Long id, RendezVous payload) {
        return rendezVousRepository.findById(id).map(existing -> {
            existing.setDate(payload.getDate());
            existing.setStatus(payload.getStatus());
            RendezVous updated = rendezVousRepository.save(existing);
            sendNotification(updated);
            return updated;
        });
    }

    public boolean deleteById(Long id) {
        if (!rendezVousRepository.existsById(id)) {
            return false;
        }
        rendezVousRepository.deleteById(id);
        return true;
    }

    public String checkNotificationService() {
        try {
            if (notificationClient != null) {
                String result = notificationClient.ping();
                return "notification-ok: " + result;
            }
            return "notification-client-not-configured";
        } catch (Exception ex) {
            return "notification-error: " + ex.getMessage();
        }
    }

    public void sendNotification(RendezVous rendezVous) {
        if (notificationClient != null) {
            try {
                // Create notification payload
                Map<String, Object> notification = new HashMap<>();
                notification.put("type", "NEW_APPOINTMENT");
                notification.put("patientName", rendezVous.getPatientName());
                notification.put("doctorName", rendezVous.getDoctorName());
                notification.put("date", rendezVous.getDate() != null ? rendezVous.getDate().toString() : "");
                notification.put("time", rendezVous.getTime());
                notification.put("status", rendezVous.getStatus().name());
                notification.put("appointmentId", rendezVous.getId());
                
                // Send notification
                notificationClient.sendNotification(notification);
                System.out.println("Notification sent successfully for appointment ID: " + rendezVous.getId());
            } catch (Exception e) {
                System.err.println("Failed to send notification: " + e.getMessage());
                e.printStackTrace();
            }
        } else {
            System.out.println("Notification client not available, skipping notification");
        }
    }

    // Accept appointment (PENDING -> CONFIRMED)
    public Optional<RendezVous> accept(Long id) {
        return rendezVousRepository.findById(id).map(rv -> {
            rv.setStatus(RendezVous.Status.CONFIRMED);
            RendezVous saved = rendezVousRepository.save(rv);
            sendNotification(saved);
            return saved;
        });
    }

    // Reject appointment (PENDING -> CANCELED)
    public Optional<RendezVous> reject(Long id) {
        return rendezVousRepository.findById(id).map(rv -> {
            rv.setStatus(RendezVous.Status.CANCELED);
            RendezVous saved = rendezVousRepository.save(rv);
            sendNotification(saved);
            return saved;
        });
    }

    // Cancel appointment (any status -> CANCELED)
    public Optional<RendezVous> cancel(Long id) {
        return rendezVousRepository.findById(id).map(rv -> {
            rv.setStatus(RendezVous.Status.CANCELED);
            RendezVous saved = rendezVousRepository.save(rv);
            sendNotification(saved);
            return saved;
        });
    }

    // Find appointments by status (for pending requests)
    public List<RendezVous> findPending() {
        return rendezVousRepository.findByStatus(RendezVous.Status.PENDING);
    }

    // Find appointments by doctor name
    public List<RendezVous> findByDoctorName(String doctorName) {
        return rendezVousRepository.findByDoctorName(doctorName);
    }
    
    // Find appointments by patient name (NEW)
    public List<RendezVous> findByPatientName(String patientName) {
        return rendezVousRepository.findByPatientName(patientName);
    }
    
    // Find appointments by doctor name and status (NEW)
    public List<RendezVous> findByDoctorNameAndStatus(String doctorName, RendezVous.Status status) {
        return rendezVousRepository.findByDoctorNameAndStatus(doctorName, status);
    }
    
    // Find appointments by patient name and status (NEW)
    public List<RendezVous> findByPatientNameAndStatus(String patientName, RendezVous.Status status) {
        return rendezVousRepository.findByPatientNameAndStatus(patientName, status);
    }
}
