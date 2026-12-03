
package com.cure.Bhulekh.Service;

import com.cure.Bhulekh.Model.Alert;
import com.cure.Bhulekh.Model.Owner;
import com.cure.Bhulekh.Model.Mutation;

import com.cure.Bhulekh.Repository.AlertRepository;
import com.cure.Bhulekh.Repository.OwnerRepository;
import com.cure.Bhulekh.Repository.MutationRepository;
import com.cure.Bhulekh.Repository.DisputeRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRepository alertRepository;
    private final OwnerRepository ownerRepository;
    private final MutationRepository mutationRepository;
    private final DisputeRepository disputeRepository;

    // Get all alerts
    public List<Alert> getAllAlerts() {
        return alertRepository.findAll();
    }

    // Get alert by ID
    public Alert getAlertById(Long id) {
        return alertRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Alert not found"));
    }

    // Create alert
    public Alert createAlert(Alert alert) {

        Long ownerId = alert.getOwner().getId();
        Long mutationId = alert.getMutation().getId();

        Owner owner = ownerRepository.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner not found"));

        Mutation mutation = mutationRepository.findById(mutationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Mutation not found"));

        alert.setOwner(owner);
        alert.setMutation(mutation);

        return alertRepository.save(alert);
    }

    // Update alert
    public Alert updateAlert(Long id, Alert updatedAlert) {

        Alert alert = getAlertById(id);

        alert.setMessage(updatedAlert.getMessage());
        alert.setChannel(updatedAlert.getChannel());
        alert.setStatus(updatedAlert.getStatus());
        alert.setDeadline(updatedAlert.getDeadline());

        return alertRepository.save(alert);
    }

    // Delete alert
    public void deleteAlert(Long id) {

        Alert alert = getAlertById(id);

        if (disputeRepository.existsByAlert_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete alert with associated dispute");
        }

        alertRepository.delete(alert);
    }

    // Get active alerts
    public List<Alert> getActiveAlerts() {
        return alertRepository.findByStatusIgnoreCase("ACTIVE");
    }

    // Get owner associated with alert
    public Owner getAlertOwner(Long id) {
        return getAlertById(id).getOwner();
    }
}
