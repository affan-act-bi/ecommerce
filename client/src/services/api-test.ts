import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

interface HealthCheckResponse {
  success: boolean;
  message: string;
  timestamp: string;
}

class ApiTest {
  private apiClient = axios.create({
    baseURL: API_BASE_URL.replace('/api', ''), // Remove /api for health endpoint
    timeout: 5000,
  });

  async testConnection(): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      console.log('Testing API connection to:', API_BASE_URL.replace('/api', ''));

      const response = await this.apiClient.get<HealthCheckResponse>('/health');

      if (response.data.success) {
        return {
          success: true,
          message: 'Backend API is healthy and reachable',
          data: response.data
        };
      } else {
        return {
          success: false,
          message: 'Backend API returned unsuccessful response'
        };
      }
    } catch (error: any) {
      console.error('API Connection Test Failed:', error);

      if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
        return {
          success: false,
          message: 'Cannot connect to backend server. Is it running on port 3000?'
        };
      }

      if (error.response) {
        return {
          success: false,
          message: `Server responded with status: ${error.response.status}`
        };
      }

      return {
        success: false,
        message: `Connection error: ${error.message}`
      };
    }
  }

  async testAuthEndpoint(): Promise<{ success: boolean; message: string }> {
    try {
      // Test if auth endpoint exists (should return 400 for missing credentials, not 404)
      await this.apiClient.post(`${API_BASE_URL}/auth/login`, {});

      return {
        success: false,
        message: 'Unexpected: Login succeeded without credentials'
      };
    } catch (error: any) {
      if (error.response?.status === 400) {
        return {
          success: true,
          message: 'Auth endpoint is working (returned validation error as expected)'
        };
      }

      if (error.response?.status === 404) {
        return {
          success: false,
          message: 'Auth endpoint not found - check API routes'
        };
      }

      return {
        success: false,
        message: `Auth endpoint test failed: ${error.message}`
      };
    }
  }

  async runAllTests(): Promise<void> {
    console.log('🧪 Running API Connection Tests...');
    console.log('================================');

    // Test 1: Health Check
    console.log('1. Testing backend health...');
    const healthResult = await this.testConnection();
    console.log(healthResult.success ? '✅' : '❌', healthResult.message);
    if (healthResult.data) {
      console.log('   Server timestamp:', healthResult.data.timestamp);
    }

    // Test 2: Auth Endpoint
    console.log('\n2. Testing auth endpoint...');
    const authResult = await this.testAuthEndpoint();
    console.log(authResult.success ? '✅' : '❌', authResult.message);

    console.log('\n================================');

    if (healthResult.success && authResult.success) {
      console.log('🎉 All API tests passed! Backend is ready.');
    } else {
      console.log('⚠️  Some tests failed. Check backend server status.');
      console.log('\nTroubleshooting:');
      console.log('1. Make sure backend server is running: cd server && npm run dev');
      console.log('2. Check if backend is accessible at: http://localhost:3000');
      console.log('3. Verify CORS configuration allows frontend origin');
    }
  }
}

export const apiTest = new ApiTest();

// Auto-run tests in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // Run tests after a short delay to ensure components are loaded
  setTimeout(() => {
    apiTest.runAllTests().catch(console.error);
  }, 1000);
}
