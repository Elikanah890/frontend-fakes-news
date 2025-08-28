import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Loader2, Send, FileText, Clock } from 'lucide-react';

interface PredictionResult {
  news_text: string;
  prediction: string;
  timestamp: string;
}

interface ApiError {
  message: string;
  details?: string;
}

function App() {
  const [newsText, setNewsText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const handlePredict = async () => {
    if (!newsText.trim()) {
      setError({ message: 'Please enter some news text to analyze.' });
      return;
    }

    if (newsText.length < 10) {
      setError({ message: 'Please enter at least 10 characters for accurate analysis.' });
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('http://127.0.0.1:8001/predict/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          news_text: newsText.trim()
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data: PredictionResult = await response.json();
      setResult(data);
    } catch (err) {
      if (err instanceof Error) {
        if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
          setError({
            message: 'Unable to connect to the backend server.',
            details: 'Please ensure your FastAPI server is running at http://127.0.0.1:8001'
          });
        } else {
          setError({
            message: 'Prediction failed',
            details: err.message
          });
        }
      } else {
        setError({
          message: 'An unexpected error occurred',
          details: 'Please try again later'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handlePredict();
    }
  };

  const clearAll = () => {
    setNewsText('');
    setResult(null);
    setError(null);
  };

  const getPredictionColor = (prediction: string) => {
    const pred = prediction.toLowerCase();
    if (pred.includes('fake') || pred.includes('false')) {
      return 'text-red-600 bg-red-50 border-red-200';
    } else if (pred.includes('real') || pred.includes('true')) {
      return 'text-green-600 bg-green-50 border-green-200';
    }
    return 'text-blue-600 bg-blue-50 border-blue-200';
  };

  const getPredictionIcon = (prediction: string) => {
    const pred = prediction.toLowerCase();
    if (pred.includes('fake') || pred.includes('false')) {
      return <AlertCircle className="w-5 h-5 text-red-500" />;
    } else if (pred.includes('real') || pred.includes('true')) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    return <FileText className="w-5 h-5 text-blue-500" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Fake News Detector
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Analyze news articles and headlines to detect potential misinformation using advanced AI detection algorithms.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="p-8">
            {/* Input Section */}
            <div className="mb-8">
              <label htmlFor="newsText" className="block text-lg font-semibold text-gray-900 mb-3">
                News Text
              </label>
              <div className="relative">
                <textarea
                  id="newsText"
                  value={newsText}
                  onChange={(e) => {
                    setNewsText(e.target.value);
                    setError(null);
                  }}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter a news headline or article text to analyze for authenticity..."
                  className="w-full h-32 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 text-gray-900 placeholder-gray-500"
                  disabled={isLoading}
                />
                <div className="absolute bottom-3 right-3 text-sm text-gray-400">
                  {newsText.length}/1000
                </div>
              </div>
              {newsText.length > 0 && newsText.length < 10 && (
                <p className="mt-2 text-sm text-amber-600">
                  Enter at least 10 characters for better analysis accuracy
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={handlePredict}
                disabled={isLoading || !newsText.trim()}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Analyze News
                  </>
                )}
              </button>
              
              {(result || error || newsText) && (
                <button
                  onClick={clearAll}
                  disabled={isLoading}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-red-800 font-semibold">{error.message}</h3>
                    {error.details && (
                      <p className="text-red-600 text-sm mt-1">{error.details}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Results Display */}
            {result && (
              <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" />
                  Analysis Results
                </h2>
                
                <div className="space-y-6">
                  {/* News Text */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Analyzed Text
                    </label>
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <p className="text-gray-900 leading-relaxed">
                        "{result.news_text}"
                      </p>
                    </div>
                  </div>

                  {/* Prediction Result */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prediction Result
                    </label>
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${getPredictionColor(result.prediction)}`}>
                      {getPredictionIcon(result.prediction)}
                      <span className="font-semibold text-lg capitalize">
                        {result.prediction}
                      </span>
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Analysis Timestamp
                    </label>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">
                        {new Date(result.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>
            Powered by AI • Always verify information from multiple sources
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;