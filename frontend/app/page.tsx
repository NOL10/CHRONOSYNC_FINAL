'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './context/auth_context';

// Icons from react-icons
import { FiActivity, FiClock, FiMoon, FiUpload } from 'react-icons/fi';


type AnalysisType = 'sleep' | 'emotion' | 'circadian';

interface AnalysisCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  type: AnalysisType;
  onAnalyze: (type: AnalysisType) => void;
}

const AnalysisCard = ({ title, description, icon, color, type, onAnalyze }: AnalysisCardProps) => (
  <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
    <div className={`w-12 h-12 ${color} rounded-full flex items-center justify-center mb-4`}>
      {icon}
    </div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-gray-600 mb-4">{description}</p>
    <button
      onClick={() => onAnalyze(type)}
      className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
    >
      Analyze now
      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
      </svg>
    </button>
  </div>
);

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const [recentAnalyses, setRecentAnalyses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchRecentAnalyses();
    }
  }, [user]);

  const fetchRecentAnalyses = async () => {
    try {
      const response = await fetch('http://localhost:8000/history');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data && data.status === 'success') {
        setRecentAnalyses(Array.isArray(data.history) ? data.history.slice(0, 3) : []);
      } else {
        setRecentAnalyses([]);
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching recent analyses:', err);
      setError('Failed to load recent analyses. Please try again later.');
      setRecentAnalyses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyze = (type: AnalysisType) => {
    switch (type) {
      case 'sleep':
        router.push('/analyze/sleep');
        break;
      case 'emotion':
        router.push('/analyze/emotion');
        break;
      case 'circadian':
        router.push('/analyze/circadian');
        break;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Welcome to Chro
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Your personal health analytics platform for sleep, emotions, and circadian rhythms.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <AnalysisCard
          title="Sleep Analysis"
          description="Track and analyze your sleep patterns for better rest and recovery."
          icon={<FiMoon className="w-6 h-6 text-white" />}
          color="bg-blue-500"
          type="sleep"
          onAnalyze={handleAnalyze}
        />
        <AnalysisCard
          title="Emotion Tracking"
          description="Monitor your emotional well-being and identify patterns over time."
          icon={<FiActivity className="w-6 h-6 text-white" />}
          color="bg-purple-500"
          type="emotion"
          onAnalyze={handleAnalyze}
        />
        <AnalysisCard
          title="Circadian Rhythm"
          description="Understand your body's natural clock for optimal performance."
          icon={<FiClock className="w-6 h-6 text-white" />}
          color="bg-green-500"
          type="circadian"
          onAnalyze={handleAnalyze}
        />
      </div>

      {/* Recent Activity */}
      <div className="mb-16">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
          <button 
            onClick={() => router.push('/history')}
            className="text-indigo-600 hover:text-indigo-800 font-medium"
            aria-label="View all activities"
          >
            View All
          </button>
        </div>
        
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : recentAnalyses.length > 0 ? (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <ul className="divide-y divide-gray-200">
              {recentAnalyses.map((analysis) => (
                <li key={analysis.id} className="p-4 hover:bg-gray-50 cursor-pointer"
                    onClick={() => router.push(`/analysis/${analysis.id}`)}>
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                      {analysis.file_type === 'sleep' ? (
                        <FiMoon className="h-5 w-5 text-indigo-600" />
                      ) : analysis.file_type === 'emotion' ? (
                        <FiActivity className="h-5 w-5 text-purple-600" />
                      ) : (
                        <FiClock className="h-5 w-5 text-green-600" />
                      )}
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">
                        {analysis.file_type.charAt(0).toUpperCase() + analysis.file_type.slice(1)} Analysis
                      </p>
                      <p className="text-sm text-gray-500">
                        {analysis.summary?.overview || 'No summary available'}
                      </p>
                    </div>
                    <div className="ml-auto text-sm text-gray-500">
                      {formatDate(analysis.created_at)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No analyses yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by uploading your first data file.
            </p>
            <div className="mt-6">
              <button
                onClick={() => router.push('/upload')}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <FiUpload className="-ml-1 mr-2 h-5 w-5" />
                Upload Data
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Stats Overview */}
      <div className="bg-white rounded-lg shadow p-6 mb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Health Overview</h2>
        <p className="text-gray-500 mb-6">
          Track your health metrics and get personalized insights based on your data.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                <FiMoon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Avg. Sleep</p>
                <p className="text-2xl font-semibold text-gray-900">7.2h</p>
                <p className="text-sm text-green-600">+0.5h from last week</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                <FiActivity className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Mood</p>
                <p className="text-2xl font-semibold text-gray-900">Positive</p>
                <p className="text-sm text-green-600">Stable this week</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600">
                <FiClock className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Sleep Consistency</p>
                <p className="text-2xl font-semibold text-gray-900">85%</p>
                <p className="text-sm text-green-600">Good consistency</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
