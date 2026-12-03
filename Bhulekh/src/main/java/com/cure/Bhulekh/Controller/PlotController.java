
package com.cure.Bhulekh.Controller;

import com.cure.Bhulekh.Model.Mutation;
import com.cure.Bhulekh.Model.Plot;
import com.cure.Bhulekh.Service.PlotService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/plots")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class PlotController {

    private final PlotService plotService;

    // Get all plots
    @GetMapping
    public ResponseEntity<List<Plot>> getAllPlots() {
        return ResponseEntity.ok(plotService.getAllPlots());
    }

    // Get plot by ID
    @GetMapping("/{id}")
    public ResponseEntity<Plot> getPlotById(@PathVariable Long id) {
        return ResponseEntity.ok(plotService.getPlotById(id));
    }

    // Create plot
    @PostMapping
    public ResponseEntity<Plot> createPlot(@Valid @RequestBody Plot plot) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(plotService.createPlot(plot));
    }

    // Update plot
    @PutMapping("/{id}")
    public ResponseEntity<Plot> updatePlot(
            @PathVariable Long id,
            @Valid @RequestBody Plot plot) {

        return ResponseEntity.ok(plotService.updatePlot(id, plot));
    }

    // Delete plot
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePlot(@PathVariable Long id) {

        plotService.deletePlot(id);
        return ResponseEntity.noContent().build();
    }

    // Search plots
    @GetMapping("/search")
    public ResponseEntity<List<Plot>> searchPlots(
            @RequestParam(required = false) String khata,
            @RequestParam(required = false) String plotNo,
            @RequestParam(required = false) String village,
            @RequestParam(required = false) String tahasil,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String ownerName) {

        return ResponseEntity.ok(
                plotService.searchPlots(
                        khata, plotNo, village,
                        tahasil, district, ownerName
                )
        );
    }

    // Get plot coordinates for map
    @GetMapping("/map")
    public ResponseEntity<List<Plot>> getMapPlots() {
        return ResponseEntity.ok(plotService.getMapPlots());
    }
    
    @GetMapping("/{id}/mutations")
    public ResponseEntity<List<Mutation>> getPlotMutations(
            @PathVariable Long id) {

        return ResponseEntity.ok(plotService.getPlotMutations(id));
    }
}
