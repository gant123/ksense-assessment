'use client';

import { useState } from 'react';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string>('');

  const runAssessment = async () => {
    setLoading(true);
    setError(null);
    setResults(null);
    setProgress('Initializing assessment...');

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        const messages = [
          'Fetching patient data...',
          'Processing records...',
          'Calculating risk scores...',
          'Analyzing data quality...',
          'Submitting results...',
        ];
        setProgress(messages[Math.floor(Math.random() * messages.length)]);
      }, 2000);

      const response = await fetch('/api/run-assessment');
      const data = await response.json();

      clearInterval(progressInterval);

      if (data.success) {
        setResults(data);
        setProgress('Assessment complete!');
      } else {
        setError(data.error || 'Assessment failed');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Healthcare Risk Assessment
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                KSense Technical Assessment - Patient Risk Analysis
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">API Connected</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Action Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <svg
                className="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Ready to Process Patient Data
            </h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Click the button below to fetch patient records, calculate risk scores,
              and identify high-risk patients, fever cases, and data quality issues.
            </p>
            <button
              onClick={runAssessment}
              disabled={loading}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                  Run Assessment
                </>
              )}
            </button>
          </div>

          {/* Progress Indicator */}
          {loading && progress && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-center space-x-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <p className="text-blue-700 font-medium">{progress}</p>
              </div>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8 shadow-sm">
            <div className="flex items-start">
              <svg
                className="w-6 h-6 text-red-600 mt-0.5 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="text-lg font-semibold text-red-900">Error Occurred</h3>
                <p className="text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Display */}
        {results && (
          <div className="space-y-6">
            {/* Score Card */}
            {results.submission?.results && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl shadow-lg overflow-hidden">
                <div className="bg-white bg-opacity-50 backdrop-blur-sm p-6 border-b border-green-200">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Assessment Score</h2>
                  <p className="text-gray-600">Your submission has been evaluated</p>
                </div>
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex-1">
                      <div className="flex items-baseline space-x-3 mb-2">
                        <span className="text-6xl font-bold text-green-600">
                          {results.submission.results.percentage}%
                        </span>
                        <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                          results.submission.results.status === 'PASS'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {results.submission.results.status}
                        </span>
                      </div>
                      <p className="text-gray-600">
                        Score: {results.submission.results.score.toFixed(2)} / 100
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Attempt {results.submission.results.attempt_number} of 3
                        {results.submission.results.remaining_attempts > 0 && (
                          <> • {results.submission.results.remaining_attempts} remaining</>
                        )}
                      </p>
                    </div>
                    <div className="hidden sm:block">
                      <svg className="w-32 h-32 text-green-500" viewBox="0 0 100 100">
                        <circle
                          className="text-gray-200"
                          strokeWidth="10"
                          stroke="currentColor"
                          fill="transparent"
                          r="40"
                          cx="50"
                          cy="50"
                        />
                        <circle
                          className="text-green-600"
                          strokeWidth="10"
                          strokeDasharray={`${results.submission.results.percentage * 2.51}, 251.2`}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="transparent"
                          r="40"
                          cx="50"
                          cy="50"
                          transform="rotate(-90 50 50)"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Breakdown Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600">High-Risk Patients</span>
                        <span className="text-2xl font-bold text-gray-900">
                          {results.submission.results.breakdown.high_risk.score}/{results.submission.results.breakdown.high_risk.max}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${(results.submission.results.breakdown.high_risk.score / results.submission.results.breakdown.high_risk.max) * 100}%`
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {results.submission.results.breakdown.high_risk.matches} of {results.submission.results.breakdown.high_risk.correct} correct
                      </p>
                    </div>

                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600">Fever Patients</span>
                        <span className="text-2xl font-bold text-gray-900">
                          {results.submission.results.breakdown.fever.score}/{results.submission.results.breakdown.fever.max}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-600 h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${(results.submission.results.breakdown.fever.score / results.submission.results.breakdown.fever.max) * 100}%`
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {results.submission.results.breakdown.fever.matches} of {results.submission.results.breakdown.fever.correct} correct
                      </p>
                    </div>

                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600">Data Quality</span>
                        <span className="text-2xl font-bold text-gray-900">
                          {results.submission.results.breakdown.data_quality.score}/{results.submission.results.breakdown.data_quality.max}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${(results.submission.results.breakdown.data_quality.score / results.submission.results.breakdown.data_quality.max) * 100}%`
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {results.submission.results.breakdown.data_quality.matches} of {results.submission.results.breakdown.data_quality.correct} correct
                      </p>
                    </div>
                  </div>

                  {/* Feedback */}
                  {results.submission.results.feedback && (
                    <div className="space-y-3">
                      {results.submission.results.feedback.strengths && results.submission.results.feedback.strengths.length > 0 && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <h4 className="font-semibold text-green-900 mb-2 flex items-center">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Strengths
                          </h4>
                          {results.submission.results.feedback.strengths.map((s: string, i: number) => (
                            <p key={i} className="text-sm text-green-800 ml-7">{s}</p>
                          ))}
                        </div>
                      )}

                      {results.submission.results.feedback.issues && results.submission.results.feedback.issues.length > 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                          <h4 className="font-semibold text-yellow-900 mb-2 flex items-center">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Areas for Improvement
                          </h4>
                          {results.submission.results.feedback.issues.map((issue: string, i: number) => (
                            <p key={i} className="text-sm text-yellow-800 ml-7">{issue}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Patient Lists */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* High-Risk Patients */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    High-Risk Patients
                  </h3>
                  <p className="text-red-100 text-sm mt-1">
                    {results.results.high_risk_patients.length} patients identified
                  </p>
                </div>
                <div className="p-4 max-h-96 overflow-y-auto">
                  <div className="space-y-2">
                    {results.results.high_risk_patients.map((id: string, i: number) => (
                      <div key={i} className="flex items-center px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm">
                        <span className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3">
                          {i + 1}
                        </span>
                        <span className="font-mono text-gray-900">{id}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fever Patients */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                    </svg>
                    Fever Patients
                  </h3>
                  <p className="text-orange-100 text-sm mt-1">
                    {results.results.fever_patients.length} patients with fever
                  </p>
                </div>
                <div className="p-4 max-h-96 overflow-y-auto">
                  <div className="space-y-2">
                    {results.results.fever_patients.map((id: string, i: number) => (
                      <div key={i} className="flex items-center px-3 py-2 bg-orange-50 border border-orange-200 rounded-lg text-sm">
                        <span className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3">
                          {i + 1}
                        </span>
                        <span className="font-mono text-gray-900">{id}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Data Quality Issues */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    Data Quality Issues
                  </h3>
                  <p className="text-purple-100 text-sm mt-1">
                    {results.results.data_quality_issues.length} records with issues
                  </p>
                </div>
                <div className="p-4 max-h-96 overflow-y-auto">
                  <div className="space-y-2">
                    {results.results.data_quality_issues.map((id: string, i: number) => (
                      <div key={i} className="flex items-center px-3 py-2 bg-purple-50 border border-purple-200 rounded-lg text-sm">
                        <span className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3">
                          {i + 1}
                        </span>
                        <span className="font-mono text-gray-900">{id}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Raw Data Accordion */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <details className="group">
                <summary className="cursor-pointer px-6 py-4 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between">
                  <span className="font-semibold text-gray-900">View Raw Response Data</span>
                  <svg className="w-5 h-5 text-gray-600 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="p-6 bg-gray-900 overflow-x-auto">
                  <pre className="text-xs text-green-400 font-mono">
                    {JSON.stringify(results, null, 2)}
                  </pre>
                </div>
              </details>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            KSense Healthcare Assessment © 2025 • Built with Next.js & Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}