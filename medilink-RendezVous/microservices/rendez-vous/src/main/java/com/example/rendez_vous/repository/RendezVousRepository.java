package com.example.rendez_vous.repository;

import com.example.rendez_vous.entity.RendezVous;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RendezVousRepository extends JpaRepository<RendezVous, Long> {
    // Find by status (e.g., PENDING)
    List<RendezVous> findByStatus(RendezVous.Status status);
    
    // Find by doctor name
    List<RendezVous> findByDoctorName(String doctorName);
    
    // Find by patient name (NEW)
    List<RendezVous> findByPatientName(String patientName);
    
    // Find by doctor name and status (NEW)
    List<RendezVous> findByDoctorNameAndStatus(String doctorName, RendezVous.Status status);
    
    // Find by patient name and status (NEW)
    List<RendezVous> findByPatientNameAndStatus(String patientName, RendezVous.Status status);
}
