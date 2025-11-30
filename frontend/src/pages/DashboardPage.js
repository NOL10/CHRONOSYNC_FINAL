import React, { useEffect, useState } from 'react';
import { useAuth, useAnalysis } from '../App';
import { useNavigate } from 'react-router-dom';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, Area, AreaChart
} from 'recharts';
import { RefreshCw, Moon, Brain, Clock, Activity, TrendingUp, AlertTriangle } from 'lucide-react';

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#8b5cf6'];

const DashboardPage = () => {
  const navigate = useNavigate();
  const { token, BACKEND_URL } = useAuth();
  const { sleepData, emotionData, circadianData, fusionData, setFusionData, setSleepData, setEmotionData, setCircadianData } = useAnalysis();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFusionData = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${BACKEND_URL}/fusion`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setFusionData(data);
        
        // Also update local state from fusion data
        if (data.fusion_summary) {
          if (data.fusion_summary.sleep) {
            setSleepData(data.fusion_summary.sleep);
          }
          if (data.fusion_summary.emotion) {
            setEmotionData(data.fusion_summary.emotion);
          }
          if (data.fusion_summary.circadian) {
            setCircadianData(data.fusion_summary.circadian);
          }
        }
      }
    } catch (err) {
      setError('Failed to fetch fusion data');
      console.error('Fusion fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch fusion data on mount (to get data from backend)
  useEffect(() => {
    fetchFusionData();
  }, [token]);

  // Also refetch when local data changes (after new upload)
  useEffect(() => {
    if (sleepData || emotionData || circadianData) {
      fetchFusionData();
    }
  }, [sleepData?.timestamp, emotionData?.timestamp, circadianData?.timestamp]);

  const hasAnyData = sleepData || emotionData || circadianData || (fusionData?.fusion_summary && Object.keys(fusionData.fusion_summary).length > 0);

  // Prepare chart data
  const sleepStageData = sleepData?.main_sleep_metrics?.stage_percentages ? 
    Object.entries(sleepData.main_sleep_metrics.stage_percentages).map(([name, value]) => ({
      name,
      value: parseFloat(value),
      fill: name === 'REM' ? '#ec4899' : name === 'N3' ? '#6366f1' : name === 'N2' ? '#8b5cf6' : name === 'N1' ? '#a78bfa' : '#64748b'
    })) : [];

  const sleepScoresData = sleepData?.main_sleep_metrics?.scores ? [
    { metric: 'Efficiency', score: sleepData.main_sleep_metrics.scores.efficiency_score },
    { metric: 'Deep Sleep', score: sleepData.main_sleep_metrics.scores.deep_sleep_score },
    { metric: 'REM', score: sleepData.main_sleep_metrics.scores.rem_sleep_score },
    { metric: 'Continuity', score: sleepData.main_sleep_metrics.scores.continuity_score },
    { metric: 'Overall', score: sleepData.main_sleep_metrics.scores.overall_score }
  ] : [];

  const emotionDistData = emotionData?.summary?.distribution ?
    Object.entries(emotionData.summary.distribution).map(([name, value]) => ({
      name,
      value,
      fill: name === 'Stress' ? '#ef4444' : '#10b981'
    })) : [];

  const overallHealthScore = () => {
    let score = 0;
    let count = 0;
    
    if (sleepData?.main_sleep_metrics?.scores?.overall_score) {
      score += sleepData.main_sleep_metrics.scores.overall_score;
      count++;
    }
    if (emotionData?.summary?.dominant_confidence) {
      const emotionScore = emotionData.summary.dominant_emotion === 'Neutral' 
        ? emotionData.summary.dominant_confidence 
        : 100 - emotionData.summary.stress_ratio * 100;
      score += emotionScore;
      count++;
    }
    if (circadianData?.amplitude) {
      score += Math.min(100, circadianData.amplitude * 2);
      count++;
    }
    
    return count > 0 ? Math.round(score / count) : 0;
  };

  const radarData = [
    { subject: 'Sleep Quality', A: sleepData?.main_sleep_metrics?.scores?.overall_score || 0, fullMark: 100 },
    { subject: 'Deep Sleep', A: sleepData?.main_sleep_metrics?.scores?.deep_sleep_score || 0, fullMark: 100 },
    { subject: 'REM Sleep', A: sleepData?.main_sleep_metrics?.scores?.rem_sleep_score || 0, fullMark: 100 },
    { subject: 'Emotional Balance', A: emotionData ? (emotionData.summary?.dominant_emotion === 'Neutral' ? 80 : 40) : 0, fullMark: 100 },
    { subject: 'Circadian Alignment', A: circadianData ? Math.min(100, Math.abs(circadianData.amplitude || 0) * 2) : 0, fullMark: 100 },
    { subject: 'Sleep Efficiency', A: sleepData?.main_sleep_metrics?.['sleep_efficiency_%'] || 0, fullMark: 100 }
  ];

  if (loading && !hasAnyData) {
    return (
      <div className="dashboard-page" data-testid="dashboard-page">
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Your comprehensive health analytics overview</p>
        </div>
        <div className="no-data-message">
          <RefreshCw size={48} className="spin" style={{ color: '#d4a254' }} />
          <h2>Loading Analysis Data...</h2>
          <p>Fetching your health analytics from the server.</p>
        </div>
      </div>
    );
  }

  if (!hasAnyData) {
    return (
      <div className="dashboard-page" data-testid="dashboard-page">
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Your comprehensive health analytics overview</p>
        </div>
        <div className="no-data-message">
          <AlertTriangle size={48} />
          <h2>No Analysis Data Available</h2>
          <p>Upload your biometric data files to see detailed insights and visualizations.</p>
          <button 
            className="primary-btn" 
            onClick={() => navigate('/app/input')}
            data-testid="go-to-input-btn"
          >
            Upload Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page" data-testid="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Your comprehensive health analytics overview</p>
        </div>
        <button 
          className="refresh-btn" 
          onClick={fetchFusionData}
          disabled={loading}
          data-testid="refresh-dashboard-btn"
        >
          <RefreshCw size={18} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Overall Health Score */}
      <div className="health-score-section">
        <div className="health-score-card">
          <div className="score-circle" style={{ '--score': overallHealthScore() }}>
            <span className="score-value">{overallHealthScore()}</span>
            <span className="score-label">Health Score</span>
          </div>
          <div className="score-breakdown">
            <h3>Health Overview</h3>
            <div className="breakdown-items">
              {sleepData && (
                <div className="breakdown-item">
                  <Moon size={16} />
                  <span>Sleep: {sleepData.main_sleep_metrics?.scores?.overall_score?.toFixed(1)}%</span>
                </div>
              )}
              {emotionData && (
                <div className="breakdown-item">
                  <Brain size={16} />
                  <span>Emotion: {emotionData.summary?.dominant_emotion}</span>
                </div>
              )}
              {circadianData && (
                <div className="breakdown-item">
                  <Clock size={16} />
                  <span>Chronotype: {circadianData.chronotype}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Radar Chart - Overall Metrics */}
      <div className="chart-section">
        <h2><Activity size={20} /> Overall Health Metrics</h2>
        <div className="chart-container radar-chart">
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#333" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#888', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#666' }} />
              <Radar name="Your Metrics" dataKey="A" stroke="#d4a254" fill="#d4a254" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sleep Analysis Section */}
      {sleepData && (
        <div className="analysis-section sleep-section">
          <h2><Moon size={20} /> Sleep Analysis</h2>
          <div className="charts-row">
            {/* Sleep Stages Pie Chart */}
            <div className="chart-card">
              <h3>Sleep Stage Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={sleepStageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                  >
                    {sleepStageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Sleep Scores Bar Chart */}
            <div className="chart-card">
              <h3>Sleep Quality Scores</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={sleepScoresData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="metric" tick={{ fill: '#888' }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#888' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }} />
                  <Bar dataKey="score" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sleep Metrics Cards */}
          <div className="metrics-grid">
            <div className="metric-card">
              <span className="metric-value">{sleepData.main_sleep_metrics?.total_sleep_minutes?.toFixed(0)} min</span>
              <span className="metric-label">Total Sleep</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{sleepData.main_sleep_metrics?.['sleep_efficiency_%']?.toFixed(1)}%</span>
              <span className="metric-label">Sleep Efficiency</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{sleepData.main_sleep_metrics?.sleep_onset_latency_minutes?.toFixed(1)} min</span>
              <span className="metric-label">Sleep Onset</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{sleepData.main_sleep_metrics?.estimated_cycles}</span>
              <span className="metric-label">Sleep Cycles</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{sleepData.main_sleep_metrics?.waso_minutes?.toFixed(1)} min</span>
              <span className="metric-label">WASO</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{sleepData.main_sleep_metrics?.transitions}</span>
              <span className="metric-label">Stage Transitions</span>
            </div>
          </div>
        </div>
      )}

      {/* Emotion Analysis Section */}
      {emotionData && (
        <div className="analysis-section emotion-section">
          <h2><Brain size={20} /> Emotion Analysis</h2>
          <div className="charts-row">
            {/* Emotion Distribution */}
            <div className="chart-card">
              <h3>Emotional State Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={emotionDistData}
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {emotionDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Emotion Summary */}
            <div className="chart-card emotion-summary-card">
              <h3>Analysis Summary</h3>
              <div className="emotion-stats">
                <div className="emotion-stat dominant">
                  <span className="stat-label">Dominant State</span>
                  <span className={`stat-value ${emotionData.summary?.dominant_emotion?.toLowerCase()}`}>
                    {emotionData.summary?.dominant_emotion}
                  </span>
                </div>
                <div className="emotion-stat">
                  <span className="stat-label">Confidence</span>
                  <span className="stat-value">{emotionData.summary?.dominant_confidence?.toFixed(1)}%</span>
                </div>
                <div className="emotion-stat">
                  <span className="stat-label">Samples Analyzed</span>
                  <span className="stat-value">{emotionData.summary?.samples_analyzed}</span>
                </div>
                <div className="emotion-stat">
                  <span className="stat-label">Stress Ratio</span>
                  <span className="stat-value">{(emotionData.summary?.stress_ratio * 100)?.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Circadian Analysis Section */}
      {circadianData && (
        <div className="analysis-section circadian-section">
          <h2><Clock size={20} /> Circadian Rhythm Analysis</h2>
          <div className="charts-row">
            {/* Circadian Metrics */}
            <div className="chart-card circadian-metrics-card">
              <h3>Rhythm Parameters</h3>
              <div className="circadian-stats">
                <div className="circadian-stat">
                  <span className="stat-label">Chronotype</span>
                  <span className="stat-value chronotype">{circadianData.chronotype}</span>
                </div>
                <div className="circadian-stat">
                  <span className="stat-label">Mesor</span>
                  <span className="stat-value">{circadianData.mesor?.toFixed(2)}</span>
                </div>
                <div className="circadian-stat">
                  <span className="stat-label">Amplitude</span>
                  <span className="stat-value">{circadianData.amplitude?.toFixed(2)}</span>
                </div>
                <div className="circadian-stat">
                  <span className="stat-label">Acrophase</span>
                  <span className="stat-value">{circadianData.acrophase_shift?.toFixed(0)} min</span>
                </div>
                <div className="circadian-stat">
                  <span className="stat-label">RMSE</span>
                  <span className="stat-value">{circadianData.rmse?.toFixed(4)}</span>
                </div>
              </div>
            </div>

            {/* Chronotype Visual */}
            <div className="chart-card chronotype-visual">
              <h3>Your Chronotype Profile</h3>
              <div className="chronotype-display">
                <div className={`chronotype-badge ${circadianData.chronotype?.toLowerCase()}`}>
                  {circadianData.chronotype === 'Morning' && '🌅'}
                  {circadianData.chronotype === 'Intermediate' && '☀️'}
                  {circadianData.chronotype === 'Evening' && '🌙'}
                  <span>{circadianData.chronotype} Type</span>
                </div>
                <p className="chronotype-description">
                  {circadianData.chronotype === 'Morning' && 'You are an early bird! Your body naturally wakes up early and you are most productive in the morning hours.'}
                  {circadianData.chronotype === 'Intermediate' && 'You have a balanced circadian rhythm with flexibility in your sleep-wake schedule.'}
                  {circadianData.chronotype === 'Evening' && 'You are a night owl! Your peak performance comes later in the day and you naturally stay up late.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
