package PersonalCPI.PersonalCPI.controller;

import PersonalCPI.PersonalCPI.dto.*;
import PersonalCPI.PersonalCPI.model.User;
import PersonalCPI.PersonalCPI.responses.LoginResponse;
import PersonalCPI.PersonalCPI.service.AuthenticationService;
import PersonalCPI.PersonalCPI.service.JwtService;
import PersonalCPI.PersonalCPI.service.LoginRateLimitService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RequestMapping("/api/auth")
@RestController
public class AuthenticationController {
    private final JwtService jwtService;
    private final AuthenticationService authenticationService;
    private final LoginRateLimitService loginRateLimitService;
    
    public AuthenticationController(
            JwtService jwtService, 
            AuthenticationService authenticationService,
            LoginRateLimitService loginRateLimitService) {
        this.jwtService = jwtService;
        this.authenticationService = authenticationService;
        this.loginRateLimitService = loginRateLimitService;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> register(@RequestBody RegisterUserDto registerUserDto) {
        try {
            UserResponseDto registeredUser = authenticationService.signup(registerUserDto); // Service returns User
            return ResponseEntity.ok(registeredUser);
        }
        catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT) // handle resend on frontend
                    .body(Map.of("error", "User already exists", "message", e.getMessage()));
        }
        catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Signup failed", "message", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticate(
            @RequestBody LoginUserDto loginUserDto, 
            HttpServletRequest request,
            HttpServletResponse response) {
        
        // Rate limiting by IP address
        String ipAddress = request.getRemoteAddr();
        if (!loginRateLimitService.tryConsume(ipAddress)) {
            long secondsUntilRefill = loginRateLimitService.getSecondsUntilRefill();
            response.setHeader("X-RateLimit-Retry-After", String.valueOf(secondsUntilRefill));
            return ResponseEntity.status(429).body(Map.of(
                "error", "Too many login attempts",
                "message", "Please try again in " + (secondsUntilRefill / 60) + " minutes",
                "retryAfter", secondsUntilRefill
            ));
        }
        
        try {
            User authenticatedUser = authenticationService.authenticate(loginUserDto);
            String jwtToken = jwtService.generateToken(authenticatedUser);
            
            // Create httpOnly cookie for JWT
            Cookie jwtCookie = new Cookie("jwt_token", jwtToken);
            jwtCookie.setHttpOnly(true);
            jwtCookie.setSecure(false); // Set to true in production with HTTPS
            jwtCookie.setPath("/");
            jwtCookie.setMaxAge(24 * 60 * 60); // 24 hours
            // jwtCookie.setAttribute("SameSite", "Strict"); // Add in Spring Boot 3.1+
            
            response.addCookie(jwtCookie);
            
            // Return user data without token
            return ResponseEntity.ok(Map.of(
                "userId", authenticatedUser.getId(),
                "email", authenticatedUser.getEmail(),
                "authenticated", true,
                "expiresIn", jwtService.getExpirationTime()
            ));
        }
        catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse response) {
        // Clear the JWT cookie
        Cookie cookie = new Cookie("jwt_token", null);
        cookie.setMaxAge(0);
        cookie.setPath("/");
        cookie.setHttpOnly(true);
        response.addCookie(cookie);
        
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyUser(@RequestBody VerifyUserDto verifyUserDto) {
        try {
            authenticationService.verifyUser(verifyUserDto);
            return ResponseEntity.ok("Account Verified Successfully");
        }
        catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/resend")
    public ResponseEntity<?> resendVerificationCode(@RequestBody ResendVerificationDto resendVerificationDto) {
        try {
            authenticationService.resendVerificationCode(resendVerificationDto.getEmail());
            return ResponseEntity.ok("verification code sent");
        }
        catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
