import { NextResponse } from 'next/server';
import axios from 'axios';

const API_BASE_URL = 'https://assessment.ksensetech.com/api';
const API_KEY = process.env.KSENSE_API_KEY; 

interface Patient {
  patient_id: string;
  name: string;
  age: number | string | null;
  gender: string;
  blood_pressure: string | null;
  temperature: number | string | null;
  visit_date: string;
  diagnosis: string;
  medications: string;
}

interface PaginationResponse {
  data: Patient[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

// Helper function to sleep/delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Fetch with retry logic for handling 429, 500, 503 errors with exponential backoff
async function fetchWithRetry(url: string, maxRetries = 10): Promise<any> {
  let lastError: any = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await axios.get(url, {
        headers: {
          'x-api-key': API_KEY,
        },
        timeout: 15000, // 15 second timeout
      });
      
      // Log success if this was a retry
      if (attempt > 0) {
        console.log(`✅ Success on attempt ${attempt + 1}`);
      }
      
      return response.data;
    } catch (error: any) {
      lastError = error;
      const status = error.response?.status;
      
      // Retry on rate limit (429) or server errors (500, 503)
      if (status === 429 || status === 500 || status === 503) {
        let waitTime: number;
        
        // For 429 rate limiting, check for Retry-After header
        if (status === 429) {
          const retryAfter = error.response?.headers['retry-after'];
          if (retryAfter) {
            // Retry-After can be in seconds or a date
            waitTime = isNaN(retryAfter) ? 2000 : parseInt(retryAfter) * 1000;
            console.log(`⚠️  Rate limited (429). Retry-After header says wait ${waitTime}ms`);
          } else {
            // No Retry-After header, use exponential backoff starting at 2s
            waitTime = Math.min(2000 * Math.pow(2, attempt), 16000);
          }
        } else {
          // For 500/503, use exponential backoff starting at 1s
          waitTime = Math.min(1000 * Math.pow(2, attempt), 16000);
        }
        
        console.log(`⚠️  Attempt ${attempt + 1}/${maxRetries} failed with status ${status}. Retrying in ${waitTime}ms...`);
        await sleep(waitTime);
        continue;
      }
      
      // For other errors (like 401, 403), don't retry
      console.error(`❌ Non-retryable error (status ${status}):`, error.response?.statusText);
      throw error;
    }
  }
  
  // If we get here, all retries failed (very unlikely with 10 retries and 8% failure rate)
  const errorMessage = lastError?.response?.data?.message || lastError?.message || 'Unknown error';
  throw new Error(`Failed after ${maxRetries} retries. Last error: ${errorMessage}`);
}

// Fetch all patients with pagination
async function fetchAllPatients(): Promise<Patient[]> {
  const allPatients: Patient[] = [];
  let page = 1;
  let hasNext = true;
  let totalPages: number | undefined;
  const maxPages = 15; // Safety limit

  while (hasNext && page <= maxPages) {
    console.log(`Fetching page ${page}...`);
    const data: PaginationResponse = await fetchWithRetry(
      `${API_BASE_URL}/patients?page=${page}&limit=10`
    );

    // If we get an empty page, stop
    if (!data.data || data.data.length === 0) {
      console.log(`Page ${page} is empty, stopping pagination`);
      break;
    }

    allPatients.push(...data.data);
    
    // Store totalPages from first response
    if (!totalPages && data.pagination.totalPages) {
      totalPages = data.pagination.totalPages;
      console.log(`Total pages: ${totalPages}, Total patients: ${data.pagination.total}`);
    }
    
    // Continue if:
    // 1. API says hasNext is true, OR
    // 2. We haven't reached totalPages yet, OR
    // 3. We got a full page of results (might be more)
    hasNext = data.pagination.hasNext;
    
    if (!hasNext && totalPages && page < totalPages) {
      console.log(`hasNext is false but we're on page ${page}/${totalPages}, continuing...`);
      hasNext = true;
    }
    
    if (!hasNext && data.data.length === 10) {
      console.log(`Got full page of 10 patients, checking if there's more...`);
      hasNext = true;
    }
    
    page++;

    // Add a small delay between requests to avoid rate limiting
    if (hasNext) {
      await sleep(300); // Reduced delay since we have robust retry logic
    }
  }

  console.log(`✅ Fetched ${allPatients.length} patients total`);
  return allPatients;
}

// Parse blood pressure string into systolic and diastolic
function parseBloodPressure(bp: string | null): { systolic: number | null; diastolic: number | null } {
  if (!bp || typeof bp !== 'string' || bp.trim() === '') {
    return { systolic: null, diastolic: null };
  }

  const parts = bp.split('/');
  if (parts.length !== 2) {
    return { systolic: null, diastolic: null };
  }

  // Handle cases like "150/" or "/90" - trim and check for empty strings
  const systolicStr = parts[0].trim();
  const diastolicStr = parts[1].trim();

  const systolic = systolicStr === '' ? null : parseFloat(systolicStr);
  const diastolic = diastolicStr === '' ? null : parseFloat(diastolicStr);

  return {
    systolic: (systolic === null || isNaN(systolic)) ? null : systolic,
    diastolic: (diastolic === null || isNaN(diastolic)) ? null : diastolic,
  };
}

// Calculate blood pressure risk score
function calculateBPRisk(bp: string | null): number {
  const { systolic, diastolic } = parseBloodPressure(bp);

  // Invalid/Missing data
  if (systolic === null || diastolic === null) {
    return 0;
  }

  // Apply blood pressure risk rules (from official spec image)
  // Note: If systolic and diastolic fall into different categories, use the higher risk stage
  
  // Normal: Systolic <120 AND Diastolic <80 = 0 points
  if (systolic < 120 && diastolic < 80) {
    return 0;
  }
  
  // Elevated: Systolic 120-129 AND Diastolic <80 = 1 point
  if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
    return 1;
  }
  
  // Stage 1: Systolic 130-139 OR Diastolic 80-89 = 2 points
  if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
    return 2;
  }
  
  // Stage 2: Systolic ≥140 OR Diastolic ≥90 = 3 points
  if (systolic >= 140 || diastolic >= 90) {
    return 3;
  }

  return 0;
}

// Calculate temperature risk score
function calculateTempRisk(temp: number | string | null): number {
  if (temp === null || temp === undefined || temp === '') {
    return 0;
  }

  const tempNum = typeof temp === 'string' ? parseFloat(temp) : temp;

  if (isNaN(tempNum)) {
    return 0;
  }

  // Temperature risk scoring with proper boundary handling
  if (tempNum <= 99.5) {
    return 0; // Normal
  } else if (tempNum >= 101.0) {
    return 2; // High fever (check this first to avoid edge cases)
  } else if (tempNum >= 99.6) {
    return 1; // Low fever (this catches 99.6 to 100.9999...)
  }

  return 0; // Fallback for any edge cases
}

// Calculate age risk score
function calculateAgeRisk(age: number | string | null): number {
  if (age === null || age === undefined || age === '') {
    return 0;
  }

  const ageNum = typeof age === 'string' ? parseFloat(age) : age;

  if (isNaN(ageNum)) {
    return 0;
  }

  // Age risk scoring (from official spec image)
  if (ageNum < 40) {
    return 0; // Under 40: 0 points
  } else if (ageNum >= 40 && ageNum <= 65) {
    return 1; // 40-65 (inclusive): 1 point
  } else if (ageNum > 65) {
    return 2; // Over 65: 2 points
  }

  return 0;
}

// Check if patient has data quality issues
function hasDataQualityIssues(patient: Patient): boolean {
  // Check blood pressure
  const { systolic, diastolic } = parseBloodPressure(patient.blood_pressure);
  const bpInvalid = systolic === null || diastolic === null;

  // Check temperature
  const tempNum = typeof patient.temperature === 'string' 
    ? parseFloat(patient.temperature) 
    : patient.temperature;
  const tempInvalid = patient.temperature === null || 
                      patient.temperature === undefined || 
                      patient.temperature === '' ||
                      isNaN(tempNum as number);

  // Check age
  const ageNum = typeof patient.age === 'string' 
    ? parseFloat(patient.age as string) 
    : patient.age;
  const ageInvalid = patient.age === null || 
                     patient.age === undefined || 
                     patient.age === '' ||
                     isNaN(ageNum as number);

  return bpInvalid || tempInvalid || ageInvalid;
}

// Check if patient has fever (temp >= 99.6)
function hasFever(patient: Patient): boolean {
  if (patient.temperature === null || patient.temperature === undefined || patient.temperature === '') {
    return false;
  }

  const tempNum = typeof patient.temperature === 'string' 
    ? parseFloat(patient.temperature) 
    : patient.temperature;

  if (isNaN(tempNum)) {
    return false;
  }

  return tempNum >= 99.6;
}

// Main assessment logic
async function runAssessment() {
  console.log('Starting assessment...');
  
  // Check if API key is set
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    throw new Error('API_KEY is not set! Please update the API_KEY constant in route.ts');
  }
  
  console.log('API Key is set:', API_KEY.substring(0, 10) + '...');

  // Fetch all patients
  const patients = await fetchAllPatients();
  console.log(`Fetched ${patients.length} patients`);

  const highRiskPatients: string[] = [];
  const feverPatients: string[] = [];
  const dataQualityIssues: string[] = [];

  // Process each patient
  for (const patient of patients) {
    // Calculate total risk score
    const bpScore = calculateBPRisk(patient.blood_pressure);
    const tempScore = calculateTempRisk(patient.temperature);
    const ageScore = calculateAgeRisk(patient.age);
    const totalRisk = bpScore + tempScore + ageScore;

    console.log(`Patient ${patient.patient_id}: BP=${bpScore}, Temp=${tempScore}, Age=${ageScore}, Total=${totalRisk}`);

    // Check high risk (total >= 4)
    if (totalRisk >= 4) {
      highRiskPatients.push(patient.patient_id);
    }

    // Check fever
    if (hasFever(patient)) {
      feverPatients.push(patient.patient_id);
    }

    // Check data quality issues
    if (hasDataQualityIssues(patient)) {
      dataQualityIssues.push(patient.patient_id);
    }
  }

  console.log('\nResults:');
  console.log(`High-risk patients: ${highRiskPatients.length}`);
  console.log(`Fever patients: ${feverPatients.length}`);
  console.log(`Data quality issues: ${dataQualityIssues.length}`);

  return {
    high_risk_patients: highRiskPatients,
    fever_patients: feverPatients,
    data_quality_issues: dataQualityIssues,
  };
}

// Submit assessment results
async function submitAssessment(results: any) {
  console.log('\nSubmitting assessment...');
  
  try {
    const response = await axios.post(
      `${API_BASE_URL}/submit-assessment`,
      results,
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Submission error:', error.response?.data || error.message);
    throw error;
  }
}

// API route handler
export async function GET() {
  try {
    // Run the assessment
    const results = await runAssessment();

    // Submit the results
    const submission = await submitAssessment(results);

    return NextResponse.json({
      success: true,
      results,
      submission,
    });
  } catch (error: any) {
    console.error('Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}