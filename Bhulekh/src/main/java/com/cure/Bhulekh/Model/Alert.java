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
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "owner_id", nullable = false)
    private Owner owner;

    @ManyToOne
    @JoinColumn(name = "mutation_id", nullable = false)
    private Mutation mutation;

    @Column(columnDefinition = "TEXT")
    private String message;

    @Column(length = 50)
    private String channel;

    @Column(length = 50)
    private String status;

    private LocalDateTime deadline;
    private LocalDateTime createdAt;
}
