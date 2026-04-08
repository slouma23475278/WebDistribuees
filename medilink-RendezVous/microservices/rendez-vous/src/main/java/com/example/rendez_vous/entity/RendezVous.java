package com.example.rendez_vous.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
public class RendezVous {
    @Id
    @GeneratedValue
    private Long id;

    private String patientName;
    private String doctorName;
    private LocalDateTime date;
    private String time;

    @Enumerated(EnumType.STRING)
    private Status status;

    public RendezVous() {
        this.date = LocalDateTime.now();
        this.status = Status.PENDING;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    public LocalDateTime getDate() { return date; }
    public void setDate(LocalDateTime date) { this.date = date; }

    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public enum Status {
        PENDING,
        CONFIRMED,
        CANCELED
    }
}
