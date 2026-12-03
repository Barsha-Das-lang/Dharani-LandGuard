package com.cure.Bhulekh.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cure.Bhulekh.Model.Mutation;

public interface MutationRepository extends JpaRepository<Mutation, Long> {

    List<Mutation> findByPlot_Id(Long plotId);

    boolean existsByPlot_Id(Long plotId);

    List<Mutation> findByLevelIgnoreCase(String level);

    List<Mutation> findByStatusIgnoreCase(String status);

    long countByStatusIgnoreCase(String status);

    long countByLevelIgnoreCase(String level);

    List<Mutation> findTop5ByOrderByFiledAtDesc();

    List<Mutation> findTop10ByOrderByFiledAtDesc();
}