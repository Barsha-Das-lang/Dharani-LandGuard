
package com.cure.Bhulekh.Controller;

import com.cure.Bhulekh.Model.Mutation;
import com.cure.Bhulekh.Service.MutationService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mutations")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class MutationController {

    private final MutationService mutationService;

    @GetMapping
    public ResponseEntity<List<Mutation>> getAllMutations() {
        return ResponseEntity.ok(mutationService.getAllMutations());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Mutation> getMutationById(@PathVariable Long id) {
        return ResponseEntity.ok(mutationService.getMutationById(id));
    }

    @PostMapping
    public ResponseEntity<Mutation> createMutation(
            @Valid @RequestBody Mutation mutation) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mutationService.createMutation(mutation));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Mutation> updateMutation(
            @PathVariable Long id,
            @Valid @RequestBody Mutation mutation) {

        return ResponseEntity.ok(
                mutationService.updateMutation(id, mutation));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMutation(@PathVariable Long id) {
        mutationService.deleteMutation(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/high-risk")
    public ResponseEntity<List<Mutation>> getHighRiskMutations() {
        return ResponseEntity.ok(mutationService.getHighRiskMutations());
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Mutation>> getPendingMutations() {
        return ResponseEntity.ok(mutationService.getPendingMutations());
    }

    @GetMapping("/low-risk")
    public ResponseEntity<List<Mutation>> getLowRiskMutations() {
        return ResponseEntity.ok(mutationService.getLowRiskMutations());
    }

    @GetMapping("/plots/{plotId}")
    public ResponseEntity<List<Mutation>> getPlotMutations(
            @PathVariable Long plotId) {

        return ResponseEntity.ok(mutationService.getMutationsByPlot(plotId));
    }
}
