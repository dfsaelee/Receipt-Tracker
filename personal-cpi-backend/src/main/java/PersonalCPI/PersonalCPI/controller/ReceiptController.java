package PersonalCPI.PersonalCPI.controller;

import PersonalCPI.PersonalCPI.dto.MonthlySpendingDto;
import PersonalCPI.PersonalCPI.dto.ReceiptCreateDto;
import PersonalCPI.PersonalCPI.dto.ReceiptResponseDto;
import PersonalCPI.PersonalCPI.dto.SpendingSummaryDto;
import PersonalCPI.PersonalCPI.dto.UpdateCategoryDto;
import PersonalCPI.PersonalCPI.model.Receipt;
import PersonalCPI.PersonalCPI.model.User;
import PersonalCPI.PersonalCPI.service.JwtService;
import PersonalCPI.PersonalCPI.service.ReceiptService;
import PersonalCPI.PersonalCPI.service.S3Service;
import PersonalCPI.PersonalCPI.validation.FileUploadValidator;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/api/receipts")
public class ReceiptController {
    private static final Logger logger = LoggerFactory.getLogger(ReceiptController.class);
    
    private final ReceiptService receiptService;
    private final JwtService jwtService;
    private final S3Service s3Service;

    @Autowired
    public ReceiptController(ReceiptService receiptService, JwtService jwtService, S3Service s3Service) {
        this.jwtService = jwtService;
        this.receiptService = receiptService;
        this.s3Service = s3Service;
    }

    // get user id from jwt token
    private Long getUserIdFromRequest(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Missing or invalid Authorization header");
        }

        String jwt = authHeader.substring(7); // Remove "Bearer " prefix
        String username = jwtService.extractUsername(jwt);

        if (username == null) {
            throw new IllegalArgumentException("Invalid JWT token");
        }

        return jwtService.extractUserId(jwt); // You'll need to implement this method
    }
    
    @PostMapping
    public ResponseEntity<?> createReceipt(@Valid @RequestBody ReceiptCreateDto receiptDto) {
        try {
            Long userId = getAuthenticatedUserId();
            ReceiptResponseDto createdReceipt = receiptService.createReceipt(userId, receiptDto);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdReceipt);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            logger.error("Failed to create receipt", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to create receipt"));
        }
    }

     /**
      * Get all receipts for the authenticated user
      * Supports pagination with optional query parameters:
      */
    @GetMapping("/all")
    public ResponseEntity<?> getUserReceipts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "purchaseDate") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        try {
            Long userId = getAuthenticatedUserId();
            
            // Create pageable object
            Sort.Direction direction = sortDir.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
            Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
            
            // Get paginated receipts
            Page<ReceiptResponseDto> receipts = receiptService.getUserReceipts(userId, pageable);
            return ResponseEntity.ok(receipts);
        } catch (Exception e) {
            System.out.println("Controller error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve receipts"));
        }
    }

     /**
      * Get receipts by date range (with pagination)
      */
    @GetMapping("/date-range")
    public ResponseEntity<?> getUserReceiptsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            Long userId = getAuthenticatedUserId();
            Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "purchaseDate"));
            Page<ReceiptResponseDto> receipts = receiptService.getUserReceiptsByDateRange(userId, startDate, endDate, pageable);
            return ResponseEntity.ok(receipts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve receipts"));
        }
    }

    /**
     * Get receipts by category (with pagination)
     */
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<?> getUserReceiptsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            Long userId = getAuthenticatedUserId();
            Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "purchaseDate"));
            Page<ReceiptResponseDto> receipts = receiptService.getUserReceiptsByCategory(userId, categoryId, pageable);
            return ResponseEntity.ok(receipts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve receipts"));
        }
    }

    // Get a specific receipt by ID
    @GetMapping("/{receiptId}")
    public ResponseEntity<?> getReceiptById(@PathVariable Long receiptId) {
        try {
            Long userId = getAuthenticatedUserId();
            ReceiptResponseDto receipt = receiptService.getReceiptById(userId, receiptId);
            return ResponseEntity.ok(receipt);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve receipt"));
        }
    }

    // Update an existing receipt
    @PutMapping("/{receiptId}")
    public ResponseEntity<?> updateReceipt(@PathVariable Long receiptId, @RequestBody ReceiptCreateDto receiptDto) {
        try {
            Long userId = getAuthenticatedUserId();
            ReceiptResponseDto updatedReceipt = receiptService.updateReceipt(userId, receiptId, receiptDto);
            return ResponseEntity.ok(updatedReceipt);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            // Log the actual error for debugging
            e.printStackTrace();
            System.err.println("Error updating receipt: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to update receipt", "details", e.getMessage()));
        }
    }

     // Delete a receipt
    @DeleteMapping("/{receiptId}")
    public ResponseEntity<?> deleteReceipt(@PathVariable Long receiptId) {
        try {
            Long userId = getAuthenticatedUserId();
            receiptService.deleteReceipt(userId, receiptId);
            return ResponseEntity.ok(Map.of("message", "Receipt deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete receipt"));
        }
    }

    // Update receipt category
    @PatchMapping("/{receiptId}/category")
    public ResponseEntity<?> updateReceiptCategory(
            @PathVariable Long receiptId,
            @RequestBody UpdateCategoryDto updateCategoryDto) {
        try {
            Long userId = getAuthenticatedUserId();
            
            // Update the category using ReceiptService
            Receipt updatedReceipt = receiptService.updateReceiptCategory(
                    userId, 
                    receiptId, 
                    updateCategoryDto.getCategoryId()
            );
            
            // Return success response
            return ResponseEntity.ok(Map.of(
                    "message", "Category updated successfully",
                    "receiptId", updatedReceipt.getReceiptId(),
                    "categoryId", updatedReceipt.getCategoryId()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to update category: " + e.getMessage()));
        }
    }

    /**
     * Get current month spending by category
     */
    @GetMapping("/summary/current-month")
    public ResponseEntity<?> getCurrentMonthSpending() {
        try {
            Long userId = getAuthenticatedUserId();
            List<SpendingSummaryDto> summary = receiptService.getCurrentMonthSpendingByCategory(userId);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve spending summary"));
        }
    }

    /**
     * Get spending by category for a specific period
     */
    @GetMapping("/summary/period")
    public ResponseEntity<?> getSpendingByPeriod(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Long userId = getAuthenticatedUserId();
            List<SpendingSummaryDto> summary = receiptService.getSpendingByCategoryForPeriod(userId, startDate, endDate);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve spending summary"));
        }
    }

    /**
     * Get monthly spending summary
     */
    @GetMapping("/summary/monthly")
    public ResponseEntity<?> getMonthlySpending() {
        try {
            Long userId = getAuthenticatedUserId();
            List<MonthlySpendingDto> summary = receiptService.getMonthlySpendingSummary(userId);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve monthly spending summary"));
        }
    }

    // Get total spending for the user
    @GetMapping("/total")
    public ResponseEntity<?> getTotalSpending() {
        try {
            Long userId = getAuthenticatedUserId();
            BigDecimal total = receiptService.getTotalSpending(userId);
            return ResponseEntity.ok(Map.of("totalSpending", total));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve total spending"));
        }
    }

     // Get recent receipts
    @GetMapping("/recent")
    public ResponseEntity<?> getRecentReceipts() {
        try {
            Long userId = getAuthenticatedUserId();
            List<ReceiptResponseDto> receipts = receiptService.getRecentReceipts(userId);
            return ResponseEntity.ok(receipts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve recent receipts"));
        }
    }

    public Long getAuthenticatedUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("User is not authenticated");
        }

        User user = (User) authentication.getPrincipal();
        System.out.println("User ID: " + user.getId());
        return user.getId();
    }

    @GetMapping("/test-auth")
    public ResponseEntity<?> testAuth() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            return ResponseEntity.ok("Authentication works! User: " + auth.getName());
        } else {
            return ResponseEntity.status(401).body("Not authenticated");
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(
            @RequestParam("file") MultipartFile file
    ) {
        try {
            // Validate file before upload
            FileUploadValidator.validate(file);
            
            // Get authenticated user ID
            Long userId = getAuthenticatedUserId();
            
            // Generate unique S3 key: receipts/{userId}/{timestamp}_{filename}
            String timestamp = String.valueOf(System.currentTimeMillis());
            String originalFilename = file.getOriginalFilename();
            String sanitizedFilename = FileUploadValidator.sanitizeFilename(originalFilename);
            String key = String.format("receipts/%d/%s_%s", userId, timestamp, sanitizedFilename);
            
            // Upload to S3
            s3Service.putObject(key, file);
            
            logger.info("File uploaded successfully: {} by user {}", key, userId);
            
            // Return S3 key - receipt will be created asynchronously by Lambda + SQS consumer
            return ResponseEntity.ok(Map.of(
                "key", key,
                "message", "File uploaded successfully. Receipt data will be extracted and available shortly.",
                "status", "processing"
            ));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User not authenticated"));
        } catch (Exception e) {
            logger.error("Failed to upload file", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to upload to bucket: " + e.getMessage()));
        }
    }

    @GetMapping("/receipt-image")
    public ResponseEntity<?> getReceiptImage(@RequestParam String key) {
        try {
            // Verify user is authenticated
            Long userId = getAuthenticatedUserId();
            
            // Verify the key belongs to this user (keys are in format: receipts/{userId}/...)
            if (!key.startsWith("receipts/" + userId + "/")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Access denied to this image"));
            }
            
            // Generate presigned URL
            String url = s3Service.createPresignedGetUrl(key);
            return ResponseEntity.ok(Map.of("url", url));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User not authenticated"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to generate image URL: " + e.getMessage()));
        }
    }

    @GetMapping("/by-key")
    public ResponseEntity<?> getReceiptByKey(@RequestParam String key) {
        try {
            // Verify user is authenticated
            Long userId = getAuthenticatedUserId();
            
            // Verify the key belongs to this user (keys are in format: receipts/{userId}/...)
            if (!key.startsWith("receipts/" + userId + "/")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Access denied to this receipt"));
            }
            
            // Get receipt by image key
            ReceiptResponseDto receipt = receiptService.getReceiptByImageKey(userId, key);
            return ResponseEntity.ok(receipt);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User not authenticated"));
        } catch (Exception e) {
            logger.error("Failed to retrieve receipt by key", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve receipt: " + e.getMessage()));
        }
    }

}

