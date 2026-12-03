package com.cure.Bhulekh.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cure.Bhulekh.Model.Plot;

public interface PlotRepository extends JpaRepository<Plot, Long> {

    List<Plot> findByOwner_Id(Long ownerId);

    boolean existsByOwner_Id(Long ownerId);

    @Query("""
        SELECT p FROM Plot p
        WHERE (:khata IS NULL OR LOWER(p.khata) LIKE LOWER(CONCAT('%', :khata, '%')))
        AND (:plotNo IS NULL OR LOWER(p.plotNo) LIKE LOWER(CONCAT('%', :plotNo, '%')))
        AND (:village IS NULL OR LOWER(p.village) LIKE LOWER(CONCAT('%', :village, '%')))
        AND (:tahasil IS NULL OR LOWER(p.tahasil) LIKE LOWER(CONCAT('%', :tahasil, '%')))
        AND (:district IS NULL OR LOWER(p.district) LIKE LOWER(CONCAT('%', :district, '%')))
        AND (:ownerName IS NULL OR LOWER(p.owner.name) LIKE LOWER(CONCAT('%', :ownerName, '%')))
    """)
    List<Plot> searchPlots(
            @Param("khata") String khata,
            @Param("plotNo") String plotNo,
            @Param("village") String village,
            @Param("tahasil") String tahasil,
            @Param("district") String district,
            @Param("ownerName") String ownerName
    );
}