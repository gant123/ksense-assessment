# Healthcare Risk Assessment API

**Developer:** Robert Gant  
**Project:** KSense Technical Assessment - Patient Risk Scoring System

## Overview

This project implements a patient risk assessment system that fetches healthcare data from an API, calculates risk scores based on blood pressure, temperature, and age, and identifies high-risk patients, fever cases, and data quality issues.

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

1. **Clone or download this repository**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure your API key:**
   - Create a `.env` file in the root directory
   - Add your API key:
     ```
     KSENSE_API_KEY=your-actual-api-key-here
     ```
   - **Important:** Never commit your `.env.local` file to version control

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   - Navigate to `http://localhost:3000`
   - Click the "Run Assessment" button

## How It Works

The system performs the following steps:

1. **Fetches patient data** from the API with automatic pagination
2. **Calculates risk scores** for each patient based on:
   - Blood Pressure (0-3 points)
   - Temperature (0-2 points)
   - Age (0-2 points)
3. **Identifies patients** who meet specific criteria:
   - High-risk: Total score ≥ 4 points
   - Fever: Temperature ≥ 99.6°F
   - Data quality issues: Invalid/missing data
4. **Submits results** to the assessment API

## My Approach

### 1. Risk Scoring Implementation

I implemented the scoring system exactly according to the specification:

**Blood Pressure Risk (0-3 points):**
- Normal (<120/<80): 0 points
- Elevated (120-129/<80): 1 point
- Stage 1 (130-139/80-89): 2 points
- Stage 2 (≥140/≥90): 3 points

**Temperature Risk (0-2 points):**
- Normal (≤99.5°F): 0 points
- Low Fever (99.6-100.9°F): 1 point
- High Fever (≥101.0°F): 2 points

**Age Risk (0-2 points):**
- Under 40: 0 points
- 40-65: 1 point
- Over 65: 2 points

### 2. Data Quality Validation

I implemented comprehensive validation to catch all edge cases:
- Missing values (null, undefined, empty strings)
- Non-numeric strings ("INVALID", "N/A", "ERROR")
- Incomplete BP readings ("150/", "/90")
- Any malformed data that can't be processed

### 3. API Integration Best Practices

**Retry Logic with Exponential Backoff:**
- Handles 429 (rate limiting), 500, and 503 errors
- Implements exponential backoff: 1s → 2s → 4s → 8s → 16s
- Up to 10 retry attempts for ~99.999999% success rate
- Respects Retry-After headers for rate limits

**Robust Pagination:**
- Doesn't rely solely on `hasNext` flag
- Checks `totalPages` and actual data returned
- Continues fetching until empty page
- Safety limit to prevent infinite loops
- Ensures all patients are fetched (50 total)

### 4. Error Handling

- Validates API key before starting
- Handles network timeouts (15s per request)
- Distinguishes between retryable and non-retryable errors
- Comprehensive logging for debugging

### 5. User Experience

- Modern, responsive UI that works across all browsers
- Real-time progress indicators
- Clear visual feedback with color-coded results
- Detailed score breakdown and feedback
- Mobile-friendly design

## Key Challenges Solved

1. **API Inconsistencies:** The API intentionally returns errors ~8% of the time. I handled this with robust retry logic.

2. **Pagination Issues:** The `hasNext` flag was unreliable. I implemented multiple fallback strategies to ensure all patients are fetched.

3. **Data Quality:** Handled various edge cases including incomplete readings, non-numeric values, and missing data.

4. **Scoring Accuracy:** Carefully implemented the exact scoring rules, including the "use higher risk stage" rule for blood pressure.

## Project Structure

```
ksense-nextjs-assessment/
├── app/
│   ├── api/
│   │   └── run-assessment/
│   │       └── route.ts          # Main assessment logic
│   ├── page.tsx                  # Frontend UI
│   ├── layout.tsx                # Root layout
│   └── globals.css               # Styles
├── package.json
└── README.md
```

## Technologies Used

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety and better developer experience
- **Axios** - HTTP client for API requests
- **Tailwind CSS** - Utility-first CSS framework

## Features

✅ Exponential backoff retry logic  
✅ Comprehensive data validation  
✅ Robust pagination handling  
✅ Real-time progress updates  
✅ Responsive, modern UI  
✅ Cross-browser compatibility  
✅ Detailed error logging  
✅ Type-safe implementation  

## Results

The system successfully:
- Fetches all 50 patients across multiple pages
- Correctly calculates risk scores for each patient
- Identifies all high-risk patients, fever cases, and data quality issues
- Handles API errors gracefully with automatic retries
- Provides a professional user experience

## Notes

This assessment demonstrates real-world API integration skills including:
- Handling unreliable APIs with retry logic
- Defensive programming with multiple validation strategies
- Production-ready error handling
- Clean, maintainable code structure
- User-friendly interface design

---

**Developer:** Robert Gant  
**Date:** October 2025  
**Assessment:** KSense Healthcare Risk Analysis