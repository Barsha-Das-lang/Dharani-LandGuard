
package com.cure.Bhulekh.Service;

import com.cure.Bhulekh.Model.Plot;
import com.cure.Bhulekh.Model.Owner;
import com.cure.Bhulekh.Model.Mutation;

import com.cure.Bhulekh.Repository.PlotRepository;
import com.cure.Bhulekh.Repository.OwnerRepository;
import com.cure.Bhulekh.Repository.MutationRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlotService {

    private final PlotRepository plotRepository;
    private final OwnerRepository ownerRepository;
    private final MutationRepository mutationRepository;

    // Get all plots
    public List<Plot> getAllPlots() {
        return plotRepository.findAll();
    }

    // Get plot by ID
    public Plot getPlotById(Long id) {
        return plotRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Plot not found"));
    }

    // Create plot
    public Plot createPlot(Plot plot) {

        Long ownerId = plot.getOwner().getId();

        Owner owner = ownerRepository.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner not found"));

        plot.setOwner(owner);

        return plotRepository.save(plot);
    }

    // Update plot
    public Plot updatePlot(Long id, Plot updatedPlot) {

        Plot plot = getPlotById(id);

        plot.setKhata(updatedPlot.getKhata());
        plot.setPlotNo(updatedPlot.getPlotNo());
        plot.setVillage(updatedPlot.getVillage());
        plot.setTahasil(updatedPlot.getTahasil());
        plot.setDistrict(updatedPlot.getDistrict());
        plot.setLat(updatedPlot.getLat());
        plot.setLng(updatedPlot.getLng());

        if (updatedPlot.getOwner() != null) {

            Long ownerId = updatedPlot.getOwner().getId();

            Owner owner = ownerRepository.findById(ownerId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Owner not found"));

            plot.setOwner(owner);
        }

        return plotRepository.save(plot);
    }

    // Delete plot
    public void deletePlot(Long id) {

        Plot plot = getPlotById(id);

        if (mutationRepository.existsByPlot_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete plot with associated mutations");
        }

        plotRepository.delete(plot);
    }

    // Search plots
    public List<Plot> searchPlots(
            String khata,
            String plotNo,
            String village,
            String tahasil,
            String district,
            String ownerName) {

        return plotRepository.searchPlots(
                khata, plotNo, village,
                tahasil, district, ownerName);
    }

    // Get plots for map
    public List<Plot> getMapPlots() {
        return plotRepository.findAll();
    }

    // Get mutations of a plot
    public List<Mutation> getPlotMutations(Long id) {

        getPlotById(id);

        return mutationRepository.findByPlot_Id(id);
    }
}
