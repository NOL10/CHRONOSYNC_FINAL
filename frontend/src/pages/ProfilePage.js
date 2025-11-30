import React, { useMemo } from 'react';
import { useAuth, useAnalysis } from '../App';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { 
  User, Mail, Calendar, Activity, TrendingUp, Award, Clock, 
  Moon, Brain, Trash2, BarChart2, Target, CheckCircle
} from 'lucide-react';
import { format } from 'date-fns';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { history, clearAllData, sleepData, emotionData, circadianData } = useAnalysis();

  // Calculate progress metrics
  const progressMetrics = useMemo(() => {
    const sleepHistory = history.filter(h => h.type === 'sleep');
    const emotionHistory = history.filter(h => h.type === 'emotion');
    const circadianHistory = history.filter(h => h.type === 'circadian');

    return {
      totalAnalyses: history.length,
      sleepAnalyses: sleepHistory.length,
      emotionAnalyses: emotionHistory.length,
      circadianAnalyses: circadianHistory.length,
      lastAnalysis: history.length > 0 ? history[0].timestamp : null
    };
  }, [history]);

  // Progress tracking data for chart
  const progressChartData = useMemo(() => {
    const sleepHistory = history.filter(h => h.type === 'sleep').slice(0, 10).reverse();
    return sleepHistory.map((entry, index) => ({
      name: `Analysis ${index + 1}`,
      sleepScore: entry.data?.main_sleep_metrics?.scores?.overall_score || 0,
      efficiency: entry.data?.main_sleep_metrics?.['sleep_efficiency_%'] || 0,
      date: format(new Date(entry.timestamp), 'MMM dd')
    }));
  }, [history]);

  // Calculate achievements
  const achievements = useMemo(() => {
    const result = [];
    
    if (history.length >= 1) {
      result.push({ title: 'First Analysis', description: 'Completed your first health analysis', earned: true, icon: Award });
    }
    if (history.length >= 5) {
      result.push({ title: 'Dedicated Tracker', description: 'Completed 5 analyses', earned: true, icon: Target });
    }
    if (history.length >= 10) {
      result.push({ title: 'Health Champion', description: 'Completed 10 analyses', earned: true, icon: TrendingUp });
    }
    if (sleepData && emotionData && circadianData) {
      result.push({ title: 'Complete Profile', description: 'Analyzed all three health metrics', earned: true, icon: CheckCircle });
    }
    if (sleepData?.main_sleep_metrics?.scores?.overall_score >= 80) {
      result.push({ title: 'Sleep Master', description: 'Achieved 80+ sleep score', earned: true, icon: Moon });
    }
    if (emotionData?.summary?.dominant_emotion === 'Neutral') {
      result.push({ title: 'Zen State', description: 'Achieved balanced emotional state', earned: true, icon: Brain });
    }

    // Add locked achievements
    if (history.length < 5) {
      result.push({ title: 'Dedicated Tracker', description: 'Complete 5 analyses', earned: false, icon: Target });
    }
    if (history.length < 10) {
      result.push({ title: 'Health Champion', description: 'Complete 10 analyses', earned: false, icon: TrendingUp });
    }
    if (!(sleepData && emotionData && circadianData)) {
      result.push({ title: 'Complete Profile', description: 'Analyze all three health metrics', earned: false, icon: CheckCircle });
    }

    return result.slice(0, 6);
  }, [history, sleepData, emotionData, circadianData]);

  // Current health status
  const healthStatus = useMemo(() => {
    let overall = 'Incomplete';
    let color = '#64748b';
    
    if (sleepData && emotionData && circadianData) {
      const sleepScore = sleepData.main_sleep_metrics?.scores?.overall_score || 0;
      const emotionScore = emotionData.summary?.dominant_emotion === 'Neutral' ? 80 : 40;
      const circadianScore = Math.min(100, (circadianData.amplitude || 0) * 2);
      const avg = (sleepScore + emotionScore + circadianScore) / 3;
      
      if (avg >= 75) {
        overall = 'Excellent';
        color = '#10b981';
      } else if (avg >= 60) {
        overall = 'Good';
        color = '#6366f1';
      } else if (avg >= 45) {
        overall = 'Fair';
        color = '#f59e0b';
      } else {
        overall = 'Needs Attention';
        color = '#ef4444';
      }
    } else if (sleepData || emotionData || circadianData) {
      overall = 'Partial Data';
      color = '#8b5cf6';
    }
    
    return { status: overall, color };
  }, [sleepData, emotionData, circadianData]);

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all analysis data? This action cannot be undone.')) {
      clearAllData();
    }
  };

  return (
    <div className="profile-page" data-testid="profile-page">
      <div className="page-header">
        <h1>User Profile</h1>
        <p>Track your progress and manage your health data</p>
      </div>

      {/* User Info Section */}
      <section className="user-info-section">
        <div className="user-profile-card">
          <div className="profile-avatar">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className="profile-details">
            <h2>{user?.username}</h2>
            <div className="profile-meta">
              <span><Mail size={16} /> {user?.email}</span>
              <span><Calendar size={16} /> Member since {format(new Date(), 'MMMM yyyy')}</span>
            </div>
          </div>
          <div className="health-status-badge" style={{ backgroundColor: `${healthStatus.color}20`, color: healthStatus.color }}>
            <Activity size={18} />
            <span>Health Status: {healthStatus.status}</span>
          </div>
        </div>
      </section>

      {/* Progress Stats */}
      <section className="progress-stats-section">
        <h2><BarChart2 size={20} /> Analysis Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon total">
              <Activity size={24} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{progressMetrics.totalAnalyses}</span>
              <span className="stat-label">Total Analyses</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon sleep">
              <Moon size={24} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{progressMetrics.sleepAnalyses}</span>
              <span className="stat-label">Sleep Analyses</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon emotion">
              <Brain size={24} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{progressMetrics.emotionAnalyses}</span>
              <span className="stat-label">Emotion Analyses</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon circadian">
              <Clock size={24} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{progressMetrics.circadianAnalyses}</span>
              <span className="stat-label">Circadian Analyses</span>
            </div>
          </div>
        </div>
      </section>

      {/* Progress Chart */}
      {progressChartData.length > 0 && (
        <section className="progress-chart-section">
          <h2><TrendingUp size={20} /> Sleep Score Progress</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={progressChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="date" tick={{ fill: '#888' }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#888' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                  labelStyle={{ color: '#d4a254' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sleepScore" 
                  stroke="#6366f1" 
                  fill="#6366f1" 
                  fillOpacity={0.3}
                  name="Sleep Score"
                />
                <Area 
                  type="monotone" 
                  dataKey="efficiency" 
                  stroke="#10b981" 
                  fill="#10b981" 
                  fillOpacity={0.3}
                  name="Efficiency %"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Achievements Section */}
      <section className="achievements-section">
        <h2><Award size={20} /> Achievements</h2>
        <div className="achievements-grid">
          {achievements.map((achievement, index) => {
            const Icon = achievement.icon;
            return (
              <div 
                key={index} 
                className={`achievement-card ${achievement.earned ? 'earned' : 'locked'}`}
                data-testid={`achievement-${index}`}
              >
                <div className="achievement-icon">
                  <Icon size={28} />
                </div>
                <h4>{achievement.title}</h4>
                <p>{achievement.description}</p>
                {achievement.earned && <span className="earned-badge">Earned!</span>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="recent-activity-section">
        <h2><Clock size={20} /> Recent Activity</h2>
        {history.length > 0 ? (
          <div className="activity-list">
            {history.slice(0, 10).map((entry, index) => (
              <div key={entry.id || index} className="activity-item">
                <div className={`activity-icon ${entry.type}`}>
                  {entry.type === 'sleep' && <Moon size={18} />}
                  {entry.type === 'emotion' && <Brain size={18} />}
                  {entry.type === 'circadian' && <Clock size={18} />}
                </div>
                <div className="activity-content">
                  <span className="activity-type">
                    {entry.type.charAt(0).toUpperCase() + entry.type.slice(1)} Analysis
                  </span>
                  <span className="activity-time">
                    {format(new Date(entry.timestamp), 'MMM dd, yyyy - HH:mm')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-activity">
            <p>No recent activity. Start by uploading your health data!</p>
            <button 
              className="primary-btn"
              onClick={() => navigate('/app/input')}
              data-testid="go-to-input-btn"
            >
              Upload Data
            </button>
          </div>
        )}
      </section>

      {/* Data Management */}
      <section className="data-management-section">
        <h2><Trash2 size={20} /> Data Management</h2>
        <div className="data-management-card">
          <div className="data-info">
            <h3>Clear All Analysis Data</h3>
            <p>Remove all stored analysis results and history. This action cannot be undone.</p>
          </div>
          <button 
            className="danger-btn" 
            onClick={handleClearData}
            data-testid="clear-data-btn"
          >
            <Trash2 size={18} />
            Clear Data
          </button>
        </div>
      </section>
    </div>
  );
};

export default ProfilePage;
