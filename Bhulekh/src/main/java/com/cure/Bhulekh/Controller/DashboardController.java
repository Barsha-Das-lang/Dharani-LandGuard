
package com.cure.Bhulekh.Controller;

import com.cure.Bhulekh.Service.DashboardService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/recent-mutations")
    public ResponseEntity<List<?>> getRecentMutations() {
        return ResponseEntity.ok(dashboardService.getRecentMutations());
    }

    @GetMapping("/recent-alerts")
    public ResponseEntity<List<?>> getRecentAlerts() {
        return ResponseEntity.ok(dashboardService.getRecentAlerts());
    }

    @GetMapping("/risk-summary")
    public ResponseEntity<Map<String, Object>> getRiskSummary() {
        return ResponseEntity.ok(dashboardService.getRiskSummary());
    }

    @GetMapping("/activity")
    public ResponseEntity<List<Map<String, Object>>> getActivity() {
        return ResponseEntity.ok(dashboardService.getActivity());
    }
}
