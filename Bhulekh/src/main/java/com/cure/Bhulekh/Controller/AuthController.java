package com.cure.Bhulekh.Controller;
import com.cure.Bhulekh.Security.OfficerAuthFilter;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;
@RestController
public class AuthController {
    @GetMapping("/api/auth/me")
    public ResponseEntity<?> me(HttpServletRequest request) {
        if (!(request.getAttribute(OfficerAuthFilter.IDENTITY) instanceof OfficerAuthFilter.Identity user))
            return ResponseEntity.status(401).body(Map.of("error","Authentication required"));
        return ResponseEntity.ok(Map.of("id",user.id(),"email",user.email(),"role","officer"));
    }
}
