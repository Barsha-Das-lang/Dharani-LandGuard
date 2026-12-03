
package com.cure.Bhulekh.Service;

import com.cure.Bhulekh.Model.Owner;
import com.cure.Bhulekh.Model.Plot;
import com.cure.Bhulekh.Model.Alert;

import com.cure.Bhulekh.Repository.OwnerRepository;
import com.cure.Bhulekh.Repository.PlotRepository;
import com.cure.Bhulekh.Repository.AlertRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OwnerService {

    private final OwnerRepository ownerRepository;
    private final PlotRepository plotRepository;
    private final AlertRepository alertRepository;

    // Get all owners
    public List<Owner> getAllOwners() {
        return ownerRepository.findAll();
    }

    // Get owner by ID
    public Owner getOwnerById(Long id) {
        return ownerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner not found"));
    }

    // Create owner
    public Owner createOwner(Owner owner) {
        return ownerRepository.save(owner);
    }

    // Update owner
    public Owner updateOwner(Long id, Owner updatedOwner) {

        Owner owner = getOwnerById(id);

        owner.setName(updatedOwner.getName());
        owner.setPhone(updatedOwner.getPhone());
        owner.setLanguage(updatedOwner.getLanguage());

        return ownerRepository.save(owner);
    }

    // Delete owner
    public void deleteOwner(Long id) {

        Owner owner = getOwnerById(id);

        if (plotRepository.existsByOwner_Id(id) ||
            alertRepository.existsByOwner_Id(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Owner has associated plots or alerts");
        }

        ownerRepository.delete(owner);
    }

    // Get owner's plots
    public List<Plot> getOwnerPlots(Long id) {

        getOwnerById(id);

        return plotRepository.findByOwner_Id(id);
    }

    // Get owner's alerts
    public List<Alert> getOwnerAlerts(Long id) {

        getOwnerById(id);

        return alertRepository.findByOwner_Id(id);
    }
}
