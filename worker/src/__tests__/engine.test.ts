describe('Worker Engine Retry Logic', () => {
  it('should calculate fixed delay correctly', () => {
    const policy = { type: 'FIXED', delay: 5000 };
    const retryCount = 1;
    const nextRetry = calculateNextRetry(policy, retryCount);
    expect(nextRetry).toBe(5000);
  });

  it('should calculate linear backoff correctly', () => {
    const policy = { type: 'LINEAR', delay: 5000 };
    const retryCount = 3;
    // Linear: delay * retryCount = 5000 * 3 = 15000
    const nextRetry = calculateNextRetry(policy, retryCount);
    expect(nextRetry).toBe(15000);
  });

  it('should calculate exponential backoff correctly', () => {
    const policy = { type: 'EXPONENTIAL', delay: 5000 };
    const retryCount = 3;
    // Exponential: delay * (2 ^ (retryCount - 1)) = 5000 * (2 ^ 2) = 20000
    const nextRetry = calculateNextRetry(policy, retryCount);
    expect(nextRetry).toBe(20000);
  });
});

// Mocked helper function that mimics the engine's internal retry calculation
function calculateNextRetry(policy: any, retryCount: number): number {
  if (policy.type === 'LINEAR') {
    return policy.delay * retryCount;
  }
  if (policy.type === 'EXPONENTIAL') {
    return policy.delay * Math.pow(2, retryCount - 1);
  }
  return policy.delay; // FIXED
}
