
package com.cure.Bhulekh.Controller;

import com.cure.Bhulekh.Model.AuditLog;
import com.cure.Bhulekh.Service.AuditLogService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping
    public ResponseEntity<List<AuditLog>> getAllLogs() {
        return ResponseEntity.ok(auditLogService.getAllLogs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuditLog> getLogById(@PathVariable Long id) {
        return ResponseEntity.ok(auditLogService.getLogById(id));
    }

    @PostMapping
    public ResponseEntity<AuditLog> createLog(
            @RequestBody AuditLog auditLog) {

        return ResponseEntity.status(201)
                .body(auditLogService.createLog(auditLog));
    }

    @GetMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyHashChain() {
        return ResponseEntity.ok(auditLogService.verifyHashChain());
    }
}
