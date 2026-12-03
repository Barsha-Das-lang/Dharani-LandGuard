package com.cure.Bhulekh.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cure.Bhulekh.Model.Dispute;

public interface DisputeRepository extends JpaRepository<Dispute, Long> {

    boolean existsByAlert_Id(Long alertId);

    Optional<Dispute> findByAlert_Id(Long alertId);
}