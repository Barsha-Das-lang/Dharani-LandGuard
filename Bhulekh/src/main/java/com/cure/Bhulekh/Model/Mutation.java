package com.cure.Bhulekh.Model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Mutation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "plot_id", nullable = false)
    private Plot plot;

    @NotBlank
    @Column(length = 255, nullable = false)
    private String applicantName;

    @NotNull
    private LocalDateTime filedAt;

    @NotBlank
    @Column(length = 100)
    private String mutationType;

    private Integer ownerAge;
    private Integer daysDeedToFiling;
    private Integer filedHour;

    private Boolean isWeekendOrHoliday;

    @Column(length = 100)
    private String applicantRelation;

    private Integer applicantMutations48h;
    private Double areaAcres;
    private Double areaChangePct;
    private Integer approvalDays;

    private Boolean docMismatch;
    private Boolean ownerDeceased;

    private Double risk;

    @Column(length = 50)
    private String level;

    @Column(columnDefinition = "TEXT")
    private String reasons;

    private Double mlProbability;
    private Double rulesScore;
    
    @Column(length = 50)
    private String status;
}