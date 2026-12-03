package com.cure.Bhulekh.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.cure.Bhulekh.Model.Owner;

public interface OwnerRepository extends JpaRepository<Owner, Long> {
}