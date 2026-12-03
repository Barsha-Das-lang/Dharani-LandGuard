package com.cure.Bhulekh.Model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    
    private Long id;

    @Column(length = 255, nullable = false)
    private String event;

    @Column(columnDefinition = "TEXT")
    private String payload;

    @Column(length = 255)
    private String prevHash;

    @Column(length = 255)
    private String hash;
}