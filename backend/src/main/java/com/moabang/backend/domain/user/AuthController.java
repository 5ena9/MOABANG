package com.moabang.backend.domain.user;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/google")
    public ResponseEntity<AuthDtos.AuthResponse> googleLogin(@Valid @RequestBody AuthDtos.GoogleLoginRequest request) {
        return ResponseEntity.ok(authService.googleLogin(request.getCredential()));
    }
}