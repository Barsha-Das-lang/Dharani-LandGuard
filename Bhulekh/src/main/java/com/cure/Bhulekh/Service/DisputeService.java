
package com.cure.Bhulekh.Service;

import com.cure.Bhulekh.Model.Dispute;
import com.cure.Bhulekh.Model.Alert;

import com.cure.Bhulekh.Repository.DisputeRepository;
import com.cure.Bhulekh.Repository.AlertRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DisputeService {

    private final DisputeRepository disputeRepository;
    private final AlertRepository alertRepository;

    // Get all disputes
    public List<Dispute> getAllDisputes() {
        return disputeRepository.findAll();
    }

    // Get dispute by ID
    public Dispute getDisputeById(Long id) {
        return disputeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Dispute not found"));
    }

    // Create dispute
    public Dispute createDispute(Dispute dispute) {

        Long alertId = dispute.getAlert().getId();

        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Alert not found"));

        if (disputeRepository.existsByAlert_Id(alertId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A dispute already exists for this alert");
        }

        dispute.setAlert(alert);
        dispute.setCreatedAt(java.time.LocalDateTime.now());
        return disputeRepository.save(dispute);
    }

    // Update dispute draft
    public Dispute updateDispute(Long id, Dispute updatedDispute) {

        Dispute dispute = getDisputeById(id);

        dispute.setDraft(updatedDispute.getDraft());

        return disputeRepository.save(dispute);
    }

    // Delete dispute
    public void deleteDispute(Long id) {

        Dispute dispute = getDisputeById(id);

        disputeRepository.delete(dispute);
    }

    // Find dispute by alert ID
    public Dispute getDisputeByAlert(Long alertId) {

        return disputeRepository.findByAlert_Id(alertId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Dispute not found"));
    }
}
