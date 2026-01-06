package PersonalCPI.PersonalCPI.service;

import PersonalCPI.PersonalCPI.model.OfficialCpiData;
import PersonalCPI.PersonalCPI.model.PersonalCpiMonthly;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Service for comparing personal CPI with official CPI data.
 * Calculates deltas and generates comparison insights.
 */
@Service
public class CPIComparisonService {
    
    private final PersonalCPIService personalCPIService;
    private final OfficialCPIService officialCPIService;
    
    @Autowired
    public CPIComparisonService(
            PersonalCPIService personalCPIService,
            OfficialCPIService officialCPIService) {
        this.personalCPIService = personalCPIService;
        this.officialCPIService = officialCPIService;
    }
    
    /**
     * Compare personal CPI to official CPI for a specific month
     * Returns a comparison object with deltas and insights
     * @param categoryId Optional category filter. If null, uses overall CPI. If provided, uses category-specific data.
     */
    public ComparisonResult compareToOfficialCPI(Long userId, Integer year, Integer month, Long categoryId) {
        // Get personal CPI data
        Optional<PersonalCpiMonthly> personalCpi = (categoryId == null) 
                ? personalCPIService.getOverallPersonalCPI(userId, year, month)
                : personalCPIService.getCategoryPersonalCPI(userId, year, month, categoryId);
        
        if (personalCpi.isEmpty()) {
            throw new IllegalArgumentException("No personal CPI data found for " + year + "-" + month 
                    + (categoryId != null ? " and category " + categoryId : ""));
        }
        
        // Get official CPI data
        Optional<OfficialCpiData> officialCpi = (categoryId == null)
                ? officialCPIService.getOverallOfficialCPI(year, month)
                : officialCPIService.getOfficialCPI(year, month, categoryId);
        
        if (officialCpi.isEmpty()) {
            throw new IllegalArgumentException("No official CPI data found for " + year + "-" + month
                    + (categoryId != null ? " and category " + categoryId : ""));
        }
        
        return buildComparisonResult(userId, year, month, personalCpi.get(), officialCpi.get());
    }
    
    /**
     * Get time series comparison data for a date range
     * Returns all months in range, personal CPI can be null if no data exists
     * @param categoryId Optional category filter. If null, uses overall CPI. If provided, uses category-specific data.
     */
    public List<ComparisonResult> getComparisonTimeSeries(Long userId, LocalDate startDate, LocalDate endDate, Long categoryId) {
        List<ComparisonResult> results = new ArrayList<>();
        
        YearMonth start = YearMonth.from(startDate);
        YearMonth end = YearMonth.from(endDate);
        
        YearMonth current = start;
        while (!current.isAfter(end)) {
            // Get personal CPI data (may be null)
            Optional<PersonalCpiMonthly> personalCpi = (categoryId == null) 
                    ? personalCPIService.getOverallPersonalCPI(userId, current.getYear(), current.getMonthValue())
                    : personalCPIService.getCategoryPersonalCPI(userId, current.getYear(), current.getMonthValue(), categoryId);
            
            // Get official CPI data (may be null)
            Optional<OfficialCpiData> officialCpi = (categoryId == null)
                    ? officialCPIService.getOverallOfficialCPI(current.getYear(), current.getMonthValue())
                    : officialCPIService.getOfficialCPI(current.getYear(), current.getMonthValue(), categoryId);
            
            // Always add a result, even if data is missing
            ComparisonResult result = buildComparisonResult(
                    userId, current.getYear(), current.getMonthValue(), 
                    personalCpi.orElse(null), officialCpi.orElse(null));
            results.add(result);
            
            current = current.plusMonths(1);
        }
        
        return results;
    }
    
    /**
     * Build comparison result object
     * Both personalCpi and officialCpi can be null
     */
    private ComparisonResult buildComparisonResult(
            Long userId, Integer year, Integer month,
            PersonalCpiMonthly personalCpi, OfficialCpiData officialCpi) {
        
        ComparisonResult result = new ComparisonResult();
        result.setUserId(userId);
        result.setYear(year);
        result.setMonth(month);
        
        // Personal CPI data (can be null)
        if (personalCpi != null) {
            result.setPersonalTotalSpending(personalCpi.getTotalSpending());
            result.setPersonalMomChangePercent(personalCpi.getMomChangePercent());
            result.setPersonalYoyChangePercent(personalCpi.getYoyChangePercent());
        }
        
        // Official CPI data (can be null)
        if (officialCpi != null) {
            result.setOfficialIndexValue(officialCpi.getIndexValue());
            result.setOfficialMomChangePercent(officialCpi.getMomChangePercent());
            result.setOfficialYoyChangePercent(officialCpi.getYoyChangePercent());
        }
        
        // Calculate deltas (only if both values exist)
        if (personalCpi != null && officialCpi != null) {
            if (personalCpi.getMomChangePercent() != null && officialCpi.getMomChangePercent() != null) {
                BigDecimal deltaMom = personalCpi.getMomChangePercent()
                        .subtract(officialCpi.getMomChangePercent())
                        .setScale(2, RoundingMode.HALF_UP);
                result.setDeltaMom(deltaMom);
            }
            
            if (personalCpi.getYoyChangePercent() != null && officialCpi.getYoyChangePercent() != null) {
                BigDecimal deltaYoy = personalCpi.getYoyChangePercent()
                        .subtract(officialCpi.getYoyChangePercent())
                        .setScale(2, RoundingMode.HALF_UP);
                result.setDeltaYoy(deltaYoy);
            }
        }
        
        // Generate message
        result.setMessage(generateComparisonMessage(result));
        
        return result;
    }
    
    /**
     * Generate human-readable comparison message
     */
    private String generateComparisonMessage(ComparisonResult result) {
        if (result.getDeltaYoy() == null) {
            return "Insufficient data for year-over-year comparison.";
        }
        
        BigDecimal deltaYoy = result.getDeltaYoy();
        
        if (deltaYoy.compareTo(BigDecimal.ZERO) > 0) {
            return String.format("Your personal inflation is running %.2f%% higher than the national average this year.",
                    deltaYoy.abs());
        } else if (deltaYoy.compareTo(BigDecimal.ZERO) < 0) {
            return String.format("Your personal inflation is running %.2f%% lower than the national average this year.",
                    deltaYoy.abs());
        } else {
            return "Your personal inflation matches the national average this year.";
        }
    }
    
    /**
     * Inner class to hold comparison results
     */
    public static class ComparisonResult {
        private Long userId;
        private Integer year;
        private Integer month;
        
        // Personal CPI
        private BigDecimal personalTotalSpending;
        private BigDecimal personalMomChangePercent;
        private BigDecimal personalYoyChangePercent;
        
        // Official CPI
        private BigDecimal officialIndexValue;
        private BigDecimal officialMomChangePercent;
        private BigDecimal officialYoyChangePercent;
        
        // Comparison
        private BigDecimal deltaMom;
        private BigDecimal deltaYoy;
        private String message;
        
        // Getters and setters
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        
        public Integer getYear() { return year; }
        public void setYear(Integer year) { this.year = year; }
        
        public Integer getMonth() { return month; }
        public void setMonth(Integer month) { this.month = month; }
        
        public BigDecimal getPersonalTotalSpending() { return personalTotalSpending; }
        public void setPersonalTotalSpending(BigDecimal personalTotalSpending) { 
            this.personalTotalSpending = personalTotalSpending; 
        }
        
        public BigDecimal getPersonalMomChangePercent() { return personalMomChangePercent; }
        public void setPersonalMomChangePercent(BigDecimal personalMomChangePercent) { 
            this.personalMomChangePercent = personalMomChangePercent; 
        }
        
        public BigDecimal getPersonalYoyChangePercent() { return personalYoyChangePercent; }
        public void setPersonalYoyChangePercent(BigDecimal personalYoyChangePercent) { 
            this.personalYoyChangePercent = personalYoyChangePercent; 
        }
        
        public BigDecimal getOfficialIndexValue() { return officialIndexValue; }
        public void setOfficialIndexValue(BigDecimal officialIndexValue) { 
            this.officialIndexValue = officialIndexValue; 
        }
        
        public BigDecimal getOfficialMomChangePercent() { return officialMomChangePercent; }
        public void setOfficialMomChangePercent(BigDecimal officialMomChangePercent) { 
            this.officialMomChangePercent = officialMomChangePercent; 
        }
        
        public BigDecimal getOfficialYoyChangePercent() { return officialYoyChangePercent; }
        public void setOfficialYoyChangePercent(BigDecimal officialYoyChangePercent) { 
            this.officialYoyChangePercent = officialYoyChangePercent; 
        }
        
        public BigDecimal getDeltaMom() { return deltaMom; }
        public void setDeltaMom(BigDecimal deltaMom) { this.deltaMom = deltaMom; }
        
        public BigDecimal getDeltaYoy() { return deltaYoy; }
        public void setDeltaYoy(BigDecimal deltaYoy) { this.deltaYoy = deltaYoy; }
        
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}
