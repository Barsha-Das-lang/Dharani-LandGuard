
package com.cure.Bhulekh.Service;

import com.cure.Bhulekh.Model.AuditLog;
import com.cure.Bhulekh.Repository.AuditLogRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    private static final String GENESIS = "GENESIS";

    // Get all logs
    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByIdAsc();
    }

    // Get log by ID
    public AuditLog getLogById(Long id) {
        return auditLogRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Audit log not found"));
    }

    // Create audit log with SHA-256 hash
    @Transactional
    public AuditLog createLog(AuditLog auditLog) {

        AuditLog previous = auditLogRepository
                .findTopByOrderByIdDesc()
                .orElse(null);

        String previousHash = previous == null
                ? GENESIS : previous.getHash();

        auditLog.setPrevHash(previousHash);

        String hash = generateHash(
                auditLog.getEvent(),
                auditLog.getPayload(),
                previousHash
        );

        auditLog.setHash(hash);

        return auditLogRepository.save(auditLog);
    }

    // Verify entire hash chain
    public Map<String, Object> verifyHashChain() {

        List<AuditLog> logs =
                auditLogRepository.findAllByOrderByIdAsc();

        String expectedPreviousHash = GENESIS;

        for (AuditLog log : logs) {

            if (!expectedPreviousHash.equals(log.getPrevHash())) {
                return verificationResult(
                        false, log.getId(),
                        "Previous hash mismatch");
            }

            String calculatedHash = generateHash(
                    log.getEvent(),
                    log.getPayload(),
                    log.getPrevHash()
            );

            if (!calculatedHash.equals(log.getHash())) {
                return verificationResult(
                        false, log.getId(),
                        "Hash mismatch detected");
            }

            expectedPreviousHash = log.getHash();
        }

        return verificationResult(
                true, null, "Hash chain verified successfully");
    }

    // SHA-256 generation
    private String generateHash(
            String event,
            String payload,
            String previousHash) {

        try {

            String data = event + "|" +
                    (payload == null ? "" : payload) +
                    "|" + previousHash;

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashBytes = digest.digest(
                    data.getBytes(StandardCharsets.UTF_8));

            return HexFormat.of().formatHex(hashBytes);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Unable to generate hash", e);
        }
    }

    // Verification response
    private Map<String, Object> verificationResult(
            boolean valid, Long failedLogId, String message) {

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("valid", valid);
        result.put("failedLogId", failedLogId);
        result.put("message", message);

        return result;
    }
}
