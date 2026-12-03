package com.cure.Bhulekh.Model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Dispute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "alert_id", nullable = false, unique = true)
    private Alert alert;

    @Column(columnDefinition = "TEXT")
    private String draft;

    private LocalDateTime createdAt;
}