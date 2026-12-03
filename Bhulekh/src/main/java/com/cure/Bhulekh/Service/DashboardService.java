
package com.cure.Bhulekh.Service;

import com.cure.Bhulekh.Model.Mutation;
import com.cure.Bhulekh.Model.Alert;

import com.cure.Bhulekh.Repository.OwnerRepository;
import com.cure.Bhulekh.Repository.PlotRepository;
import com.cure.Bhulekh.Repository.MutationRepository;
import com.cure.Bhulekh.Repository.AlertRepository;
import com.cure.Bhulekh.Repository.DisputeRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;
import java.util.ArrayList;
import java.util.Comparator;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OwnerRepository ownerRepository;
    private final PlotRepository plotRepository;
    private final MutationRepository mutationRepository;
    private final AlertRepository alertRepository;
    private final DisputeRepository disputeRepository;

    // Dashboard statistics
    public Map<String, Object> getStats() {

        Map<String, Object> stats = new LinkedHashMap<>();

        stats.put("totalOwners", ownerRepository.count());
        stats.put("totalPlots", plotRepository.count());
        stats.put("totalMutations", mutationRepository.count());

        stats.put("pendingMutations",
                mutationRepository.countByStatusIgnoreCase("PENDING"));

        stats.put("highRiskMutations",
                mutationRepository.countByLevelIgnoreCase("HIGH"));

        stats.put("mediumRiskMutations",
                mutationRepository.countByLevelIgnoreCase("MEDIUM"));

        stats.put("lowRiskMutations",
                mutationRepository.countByLevelIgnoreCase("LOW"));

        stats.put("activeAlerts",
                alertRepository.countByStatusIgnoreCase("ACTIVE"));

        stats.put("totalDisputes", disputeRepository.count());

        return stats;
    }

    // Recent mutations
    public List<Mutation> getRecentMutations() {

        return mutationRepository
                .findTop5ByOrderByFiledAtDesc();
    }

    // Recent alerts
    public List<Alert> getRecentAlerts() {

        return alertRepository
                .findTop5ByOrderByCreatedAtDesc();
    }

    // Risk summary
    public Map<String, Object> getRiskSummary() {

        Map<String, Object> summary = new LinkedHashMap<>();

        summary.put("high",
                mutationRepository.countByLevelIgnoreCase("HIGH"));

        summary.put("medium",
                mutationRepository.countByLevelIgnoreCase("MEDIUM"));

        summary.put("low",
                mutationRepository.countByLevelIgnoreCase("LOW"));

        return summary;
    }

    // Recent system activity
    public List<Map<String, Object>> getActivity() {

        List<Map<String, Object>> activities =
                new ArrayList<>();

        List<Mutation> mutations =
                mutationRepository.findTop10ByOrderByFiledAtDesc();

        for (Mutation mutation : mutations) {

            Map<String, Object> item = new LinkedHashMap<>();

            item.put("type", "MUTATION");
            item.put("id", mutation.getId());
            item.put("description",
                    "Mutation application by " +
                    mutation.getApplicantName());

            item.put("timestamp", mutation.getFiledAt());

            activities.add(item);
        }

        List<Alert> alerts =
                alertRepository.findTop10ByOrderByCreatedAtDesc();

        for (Alert alert : alerts) {

            Map<String, Object> item = new LinkedHashMap<>();

            item.put("type", "ALERT");
            item.put("id", alert.getId());
            item.put("description", alert.getMessage());

            item.put("timestamp", alert.getCreatedAt());

            activities.add(item);
        }

        activities.sort(
                Comparator.comparing(
                        item -> (java.time.LocalDateTime)
                                item.get("timestamp"),
                        Comparator.nullsLast(Comparator.reverseOrder())
                )
        );

        return activities.stream()
                .limit(10)
                .toList();
    }
}
