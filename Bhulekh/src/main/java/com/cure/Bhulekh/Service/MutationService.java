
package com.cure.Bhulekh.Service;

import com.cure.Bhulekh.Model.Mutation;
import com.cure.Bhulekh.Model.Plot;
import com.cure.Bhulekh.Model.Alert;

import com.cure.Bhulekh.Repository.MutationRepository;
import com.cure.Bhulekh.Repository.PlotRepository;
import com.cure.Bhulekh.Repository.AlertRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MutationService {

    private final MutationRepository mutationRepository;
    private final PlotRepository plotRepository;
    private final AlertRepository alertRepository;

    // Get all mutations
    public List<Mutation> getAllMutations() {
        return mutationRepository.findAll();
    }

    // Get mutation by ID
    public Mutation getMutationById(Long id) {
        return mutationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Mutation not found"));
    }

    // Create mutation
    @Transactional
    public Mutation createMutation(Mutation mutation) {

        Long plotId = mutation.getPlot().getId();

        Plot plot = plotRepository.findById(plotId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Plot not found"));

        mutation.setPlot(plot);
        mutation.setStatus("PENDING");

        calculateRisk(mutation);

        Mutation savedMutation = mutationRepository.save(mutation);

        // Automatically generate alert for high-risk mutation
        if ("HIGH".equals(savedMutation.getLevel())) {
            createHighRiskAlert(savedMutation);
        }

        return savedMutation;
    }

    // Update mutation
    @Transactional
    public Mutation updateMutation(Long id, Mutation updatedMutation) {

        Mutation mutation = getMutationById(id);

        mutation.setApplicantName(updatedMutation.getApplicantName());
        mutation.setFiledAt(updatedMutation.getFiledAt());
        mutation.setMutationType(updatedMutation.getMutationType());

        mutation.setOwnerAge(updatedMutation.getOwnerAge());
        mutation.setDaysDeedToFiling(updatedMutation.getDaysDeedToFiling());
        mutation.setFiledHour(updatedMutation.getFiledHour());
        mutation.setIsWeekendOrHoliday(updatedMutation.getIsWeekendOrHoliday());

        mutation.setApplicantRelation(updatedMutation.getApplicantRelation());
        mutation.setApplicantMutations48h(updatedMutation.getApplicantMutations48h());

        mutation.setAreaAcres(updatedMutation.getAreaAcres());
        mutation.setAreaChangePct(updatedMutation.getAreaChangePct());
        mutation.setApprovalDays(updatedMutation.getApprovalDays());

        mutation.setDocMismatch(updatedMutation.getDocMismatch());
        mutation.setOwnerDeceased(updatedMutation.getOwnerDeceased());

        if (updatedMutation.getPlot() != null) {

            Long plotId = updatedMutation.getPlot().getId();

            Plot plot = plotRepository.findById(plotId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Plot not found"));

            mutation.setPlot(plot);
        }

        calculateRisk(mutation);

        Mutation savedMutation = mutationRepository.save(mutation);

        if ("HIGH".equals(savedMutation.getLevel()) &&
                !alertRepository.existsByMutation_Id(id)) {

            createHighRiskAlert(savedMutation);
        }

        return savedMutation;
    }

    // Delete mutation
    @Transactional
    public void deleteMutation(Long id) {

        Mutation mutation = getMutationById(id);

        if (alertRepository.existsByMutation_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete mutation with associated alerts");
        }

        mutationRepository.delete(mutation);
    }

    // Get high-risk mutations
    public List<Mutation> getHighRiskMutations() {
        return mutationRepository.findByLevelIgnoreCase("HIGH");
    }

    // Get pending mutations
    public List<Mutation> getPendingMutations() {
        return mutationRepository.findByStatusIgnoreCase("PENDING");
    }

    // Get low-risk mutations
    public List<Mutation> getLowRiskMutations() {
        return mutationRepository.findByLevelIgnoreCase("LOW");
    }

    // Get mutations by plot
    public List<Mutation> getMutationsByPlot(Long plotId) {

        if (!plotRepository.existsById(plotId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Plot not found");
        }

        return mutationRepository.findByPlot_Id(plotId);
    }

    // Risk calculation using rule-based scoring
    private void calculateRisk(Mutation mutation) {

        double score = 0;
        List<String> reasons = new ArrayList<>();

        if (Boolean.TRUE.equals(mutation.getDocMismatch())) {
            score += 30;
            reasons.add("Document mismatch detected");
        }

        if (Boolean.TRUE.equals(mutation.getOwnerDeceased())) {
            score += 25;
            reasons.add("Owner reported deceased");
        }

        if (mutation.getOwnerAge() != null &&
                mutation.getOwnerAge() >= 80) {
            score += 10;
            reasons.add("Owner is above 80 years");
        }

        if (mutation.getDaysDeedToFiling() != null &&
                mutation.getDaysDeedToFiling() <= 2) {
            score += 15;
            reasons.add("Deed filed unusually quickly");
        }

        if (mutation.getApplicantMutations48h() != null &&
                mutation.getApplicantMutations48h() >= 3) {
            score += 15;
            reasons.add("Multiple mutations within 48 hours");
        }

        if (Boolean.TRUE.equals(mutation.getIsWeekendOrHoliday())) {
            score += 5;
            reasons.add("Application filed on weekend or holiday");
        }

        if (mutation.getAreaChangePct() != null &&
                mutation.getAreaChangePct() >= 20) {
            score += 15;
            reasons.add("Significant land area change");
        }

        score = Math.min(score, 100);

        mutation.setRisk(score);
        mutation.setRulesScore(score);

        // ML probability will be populated only after ML integration.
        mutation.setMlProbability(null);

        if (score >= 70) {
            mutation.setLevel("HIGH");
        } else if (score >= 40) {
            mutation.setLevel("MEDIUM");
        } else {
            mutation.setLevel("LOW");
        }

        mutation.setReasons(String.join(", ", reasons));
    }

    // Create alert automatically
    private void createHighRiskAlert(Mutation mutation) {

        Alert alert = new Alert();

        alert.setOwner(mutation.getPlot().getOwner());
        alert.setMutation(mutation);

        alert.setMessage(
                "High-risk mutation detected. Please review your land records.");

        alert.setChannel("SYSTEM");
        alert.setStatus("ACTIVE");
        alert.setCreatedAt(LocalDateTime.now());
        alert.setDeadline(LocalDateTime.now().plusDays(7));

        alertRepository.save(alert);
    }
}
