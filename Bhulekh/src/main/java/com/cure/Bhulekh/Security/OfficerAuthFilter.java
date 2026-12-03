package com.cure.Bhulekh.Security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class OfficerAuthFilter extends OncePerRequestFilter {
    public static final String IDENTITY = OfficerAuthFilter.class.getName() + ".identity";
    public record Identity(String id, String email) {}
    private final RestClient client;
    private final Set<String> officers;

    public OfficerAuthFilter(@Value("${landguard.auth.url}") String url,
        @Value("${landguard.auth.key}") String key,
        @Value("${landguard.auth.officer-uids:}") String allowed) {
        URI uri = URI.create(url);
        if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null || key.isBlank())
            throw new IllegalArgumentException("An HTTPS Supabase URL and publishable key are required");
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(4)).followRedirects(HttpClient.Redirect.NEVER).build());
        factory.setReadTimeout(Duration.ofSeconds(8));
        client = RestClient.builder().baseUrl(url.replaceAll("/+$", "") + "/auth/v1")
                .defaultHeader("apikey", key).requestFactory(factory).build();
        officers = Arrays.stream(allowed.split(",")).map(String::trim).filter(s -> !s.isEmpty())
                .map(s -> s.toLowerCase(Locale.ROOT)).collect(Collectors.toUnmodifiableSet());
    }
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if ("OPTIONS".equals(request.getMethod())) { chain.doFilter(request,response); return; }
        response.setHeader("Cache-Control", "no-store");
        String header = request.getHeader("Authorization");
        String token = header != null && header.startsWith("Bearer ") ? header.substring(7) : null;
        if (token == null || token.isBlank() || token.length() > 8192) { deny(response,401); return; }
        Map<?,?> user;
        try {
            user = client.get().uri("/user").headers(h -> h.setBearerAuth(token)).retrieve().body(Map.class);
        } catch (RestClientResponseException e) {
            int status=e.getStatusCode().value(); deny(response,status == 401 || status == 403 ? 401 : 503); return;
        } catch (RestClientException | IllegalArgumentException e) { deny(response,503); return; }
        if (user == null || !(user.get("id") instanceof String id) || id.isBlank()
            || !(user.get("email") instanceof String email) || email.isBlank()) { deny(response,401); return; }
        if (!(user.get("email_confirmed_at") instanceof String confirmed) || confirmed.isBlank()
            || !officers.contains(id.toLowerCase(Locale.ROOT))) { deny(response,403); return; }
        request.setAttribute(IDENTITY,new Identity(id,email));
        chain.doFilter(request,response);
    }
    private void deny(HttpServletResponse response,int status) throws IOException {
        response.setStatus(status); response.setContentType("application/json");
        if(status==401) response.setHeader("WWW-Authenticate","Bearer");
        response.getWriter().write(switch(status) {
            case 403 -> "{\"error\":\"Officer access required\"}";
            case 503 -> "{\"error\":\"Authentication service unavailable\"}";
            default -> "{\"error\":\"Authentication required\"}";
        });
    }
}
