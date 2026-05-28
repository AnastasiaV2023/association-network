// Application Configuration - Mock Only Setup

export const config = {
  // Application settings
  APP_NAME: 'AlumniHub',
  APP_VERSION: '1.0.0',
  MOCK_ONLY: true,
  
  // UI Configuration
  
  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZES: [5, 10, 20, 50],
  },
  
  // File upload (mock)
  UPLOAD: {
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
  
  // Notification settings
  NOTIFICATIONS: {
    DEFAULT_DURATION: 5000, // 5 seconds
    MAX_NOTIFICATIONS: 5,
  },
  
  // Mock data settings
  MOCK: {
    ENABLE_DELAY: true, // Simulate network delay for realism
    DELAY_DURATION: 500, // ms
    ENABLE_RANDOM_ERRORS: false, // Set to true for testing error handling
  },
  
  // Search settings
  SEARCH: {
    DEBOUNCE_DELAY: 300,
    MIN_QUERY_LENGTH: 2,
  },
} as const;
