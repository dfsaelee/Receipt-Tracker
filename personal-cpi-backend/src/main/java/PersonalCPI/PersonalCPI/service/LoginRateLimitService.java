package PersonalCPI.PersonalCPI.service;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginRateLimitService {
    
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();
    
    // Allow 5 login attempts per 15 minutes per IP address
    private static final int MAX_ATTEMPTS = 5;
    private static final Duration REFILL_DURATION = Duration.ofMinutes(15);
    
    public boolean tryConsume(String ipAddress) {
        Bucket bucket = buckets.computeIfAbsent(ipAddress, k -> createBucket());
        return bucket.tryConsume(1);
    }
    
    public long getAvailableTokens(String ipAddress) {
        Bucket bucket = buckets.computeIfAbsent(ipAddress, k -> createBucket());
        return bucket.getAvailableTokens();
    }
    
    public long getSecondsUntilRefill() {
        return REFILL_DURATION.getSeconds();
    }
    
    private Bucket createBucket() {
        Bandwidth limit = Bandwidth.classic(
            MAX_ATTEMPTS,
            Refill.intervally(MAX_ATTEMPTS, REFILL_DURATION)
        );
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }
}
