package com.cure.Bhulekh.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cure.Bhulekh.Model.Alert;

public interface AlertRepository extends JpaRepository<Alert, Long> {

    List<Alert> findByOwner_Id(Long ownerId);

    List<Alert> findByStatusIgnoreCase(String status);

    boolean existsByOwner_Id(Long ownerId);

    boolean existsByMutation_Id(Long mutationId);

    long countByStatusIgnoreCase(String status);

    List<Alert> findTop5ByOrderByCreatedAtDesc();

    List<Alert> findTop10ByOrderByCreatedAtDesc();
}