import { NextResponse } from 'next/server';
import axios from 'axios';

const API_BASE_URL = 'https://assessment.ksensetech.com/api';
const API_KEY = process.env.KSENSE_API_KEY; 

export async function GET() {
  const results: any = {
    apiKey: API_KEY === 'YOUR_API_KEY_HERE' ? '❌ NOT SET' : '✅ Set',
    tests: []
  };

  // Test 1: Simple GET request
  console.log('Test 1: Testing basic API connectivity...');
  try {
    const response = await axios.get(`${API_BASE_URL}/patients?page=1&limit=5`, {
      headers: {
        'x-api-key': API_KEY,
      },
      validateStatus: () => true, // Don't throw on any status
    });

    results.tests.push({
      test: 'Basic GET Request',
      status: response.status,
      statusText: response.statusText,
      success: response.status === 200,
      data: response.status === 200 ? 'Data received successfully' : null,
      error: response.status !== 200 ? response.data : null,
      headers: {
        'content-type': response.headers['content-type'],
        'x-rate-limit': response.headers['x-ratelimit-remaining'],
      }
    });

    if (response.status === 200) {
      console.log('✅ API is accessible');
      console.log('Sample data:', JSON.stringify(response.data, null, 2));
    } else {
      console.log('❌ API returned status:', response.status);
      console.log('Response:', JSON.stringify(response.data, null, 2));
    }
  } catch (error: any) {
    console.error('❌ Request failed:', error.message);
    results.tests.push({
      test: 'Basic GET Request',
      success: false,
      error: error.message,
      details: error.response?.data || error.toString(),
    });
  }

  // Test 2: Check if API key is valid format
  results.tests.push({
    test: 'API Key Format',
    success: API_KEY.length > 10,
    message: API_KEY === 'YOUR_API_KEY_HERE' 
      ? '❌ API key not set! Please update the API_KEY variable in the code.'
      : `✅ API key is set (length: ${API_KEY.length})`
  });

  // Test 3: Check network connectivity
  console.log('Test 3: Testing domain connectivity...');
  try {
    const response = await fetch('https://assessment.ksensetech.com', {
      method: 'HEAD',
    });
    results.tests.push({
      test: 'Domain Connectivity',
      success: true,
      status: response.status,
      message: '✅ Can reach assessment.ksensetech.com'
    });
  } catch (error: any) {
    results.tests.push({
      test: 'Domain Connectivity',
      success: false,
      error: error.message,
      message: '❌ Cannot reach assessment.ksensetech.com'
    });
  }

  return NextResponse.json(results);
}