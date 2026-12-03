
package com.cure.Bhulekh.Controller;

import com.cure.Bhulekh.Model.Dispute;
import com.cure.Bhulekh.Service.DisputeService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/disputes")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class DisputeController {

    private final DisputeService disputeService;

    @GetMapping
    public ResponseEntity<List<Dispute>> getAllDisputes() {
        return ResponseEntity.ok(disputeService.getAllDisputes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Dispute> getDisputeById(@PathVariable Long id) {
        return ResponseEntity.ok(disputeService.getDisputeById(id));
    }

    @PostMapping
    public ResponseEntity<Dispute> createDispute(
            @RequestBody Dispute dispute) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(disputeService.createDispute(dispute));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Dispute> updateDispute(
            @PathVariable Long id,
            @RequestBody Dispute dispute) {

        return ResponseEntity.ok(
                disputeService.updateDispute(id, dispute));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDispute(@PathVariable Long id) {
        disputeService.deleteDispute(id);
        return ResponseEntity.noContent().build();
    }
}
