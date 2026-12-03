
package com.cure.Bhulekh.Controller;

import com.cure.Bhulekh.Model.Alert;
import com.cure.Bhulekh.Model.Owner;
import com.cure.Bhulekh.Model.Plot;
import com.cure.Bhulekh.Service.OwnerService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owners")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class OwnerController {

    private final OwnerService ownerService;

    // Get all owners
    @GetMapping
    public ResponseEntity<List<Owner>> getAllOwners() {
        return ResponseEntity.ok(ownerService.getAllOwners());
    }

    // Get owner by ID
    @GetMapping("/{id}")
    public ResponseEntity<Owner> getOwnerById(@PathVariable Long id) {
        return ResponseEntity.ok(ownerService.getOwnerById(id));
    }

    // Register new owner
    @PostMapping
    public ResponseEntity<Owner> createOwner(
            @Valid @RequestBody Owner owner) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ownerService.createOwner(owner));
    }

    // Update owner
    @PutMapping("/{id}")
    public ResponseEntity<Owner> updateOwner(
            @PathVariable Long id,
            @Valid @RequestBody Owner owner) {

        return ResponseEntity.ok(ownerService.updateOwner(id, owner));
    }

    // Delete owner
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOwner(@PathVariable Long id) {

        ownerService.deleteOwner(id);
        return ResponseEntity.noContent().build();
    }

    // Get all plots of an owner
    @GetMapping("/{id}/plots")
    public ResponseEntity<List<Plot>> getOwnerPlots(
            @PathVariable Long id) {

        return ResponseEntity.ok(ownerService.getOwnerPlots(id));
    }
    
    @GetMapping("/{id}/alerts")
    public ResponseEntity<List<Alert>> getOwnerAlerts(
            @PathVariable Long id) {

        return ResponseEntity.ok(ownerService.getOwnerAlerts(id));
    }
}
