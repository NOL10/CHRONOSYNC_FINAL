import React, { useMemo, useEffect, useState } from 'react';
import { useAuth, useAnalysis } from '../App';
import { useNavigate } from 'react-router-dom';
import { 
  Lightbulb, Moon, Brain, Clock, TrendingUp, AlertTriangle, 
  CheckCircle, Target, Zap, Coffee, Bed, Activity, Heart, RefreshCw
} from 'lucide-react';

const AnalysisPage = () => {
  const navigate = useNavigate();
  const { token, BACKEND_URL } = useAuth();
  const { sleepData, emotionData, circadianData, setSleepData, setEmotionData, setCircadianData, setFusionData } = useAnalysis();
  const [loading, setLoading] = useState(true);

  // Fetch fusion data on mount to get data from backend
  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const response = await fetch(`${BACKEND_URL}/fusion`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setFusionData(data);
          if (data.fusion_summary) {
            if (data.fusion_summary.sleep) setSleepData(data.fusion_summary.sleep);
            if (data.fusion_summary.emotion) setEmotionData(data.fusion_summary.emotion);
            if (data.fusion_summary.circadian) setCircadianData(data.fusion_summary.circadian);
          }
        }
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const hasAnyData = sleepData || emotionData || circadianData;

  // Generate insights based on data
  const insights = useMemo(() => {
    const result = [];

    // Sleep insights
    if (sleepData?.main_sleep_metrics) {
      const metrics = sleepData.main_sleep_metrics;
      
      // Sleep efficiency insight
      if (metrics['sleep_efficiency_%'] >= 85) {
        result.push({
          type: 'positive',
          category: 'sleep',
          title: 'Excellent Sleep Efficiency',
          description: `Your sleep efficiency of ${metrics['sleep_efficiency_%']?.toFixed(1)}% is excellent! This means you spend most of your time in bed actually sleeping.`,
          icon: CheckCircle
        });
      } else if (metrics['sleep_efficiency_%'] < 75) {
        result.push({
          type: 'warning',
          category: 'sleep',
          title: 'Low Sleep Efficiency',
          description: `Your sleep efficiency is ${metrics['sleep_efficiency_%']?.toFixed(1)}%. Consider improving your sleep environment and habits to spend less time awake in bed.`,
          icon: AlertTriangle
        });
      }

      // Deep sleep insight
      if (metrics.stage_percentages?.N3 >= 20) {
        result.push({
          type: 'positive',
          category: 'sleep',
          title: 'Good Deep Sleep',
          description: `You achieved ${metrics.stage_percentages.N3?.toFixed(1)}% deep sleep (N3). This stage is crucial for physical recovery and immune function.`,
          icon: Moon
        });
      } else if (metrics.stage_percentages?.N3 < 15) {
        result.push({
          type: 'warning',
          category: 'sleep',
          title: 'Low Deep Sleep',
          description: `Your deep sleep is only ${metrics.stage_percentages?.N3?.toFixed(1)}%. Try exercising earlier in the day and avoiding alcohol before bed to improve deep sleep.`,
          icon: AlertTriangle
        });
      }

      // REM insight
      if (metrics.stage_percentages?.REM >= 20) {
        result.push({
          type: 'positive',
          category: 'sleep',
          title: 'Healthy REM Sleep',
          description: `Your REM sleep of ${metrics.stage_percentages.REM?.toFixed(1)}% is within the healthy range. REM is essential for memory consolidation and emotional processing.`,
          icon: Brain
        });
      }

      // Fragmentation insight
      if (metrics.fragmentation_index > 0.5) {
        result.push({
          type: 'warning',
          category: 'sleep',
          title: 'Fragmented Sleep',
          description: `Your sleep shows significant fragmentation with ${metrics.transitions} stage transitions. This may leave you feeling unrested. Consider reducing caffeine and screen time before bed.`,
          icon: AlertTriangle
        });
      }
    }

    // Emotion insights
    if (emotionData?.summary) {
      const summary = emotionData.summary;
      
      if (summary.dominant_emotion === 'Neutral') {
        result.push({
          type: 'positive',
          category: 'emotion',
          title: 'Balanced Emotional State',
          description: `Your dominant emotional state is Neutral with ${summary.dominant_confidence?.toFixed(1)}% confidence. This indicates good emotional regulation.`,
          icon: CheckCircle
        });
      } else if (summary.dominant_emotion === 'Stress' && summary.stress_ratio > 0.5) {
        result.push({
          type: 'warning',
          category: 'emotion',
          title: 'Elevated Stress Levels',
          description: `${(summary.stress_ratio * 100)?.toFixed(1)}% of your data shows stress patterns. Consider incorporating relaxation techniques like deep breathing or meditation.`,
          icon: AlertTriangle
        });
      }
    }

    // Circadian insights
    if (circadianData) {
      result.push({
        type: 'info',
        category: 'circadian',
        title: `${circadianData.chronotype} Chronotype Detected`,
        description: `Your circadian analysis reveals a ${circadianData.chronotype} chronotype. Understanding this can help you optimize your daily schedule for peak performance.`,
        icon: Clock
      });

      if (circadianData.amplitude > 30) {
        result.push({
          type: 'positive',
          category: 'circadian',
          title: 'Strong Circadian Rhythm',
          description: `Your circadian amplitude of ${circadianData.amplitude?.toFixed(2)} indicates a robust day-night activity pattern. This is associated with better health outcomes.`,
          icon: TrendingUp
        });
      }
    }

    return result;
  }, [sleepData, emotionData, circadianData]);

  // Generate personalized recommendations
  const recommendations = useMemo(() => {
    const result = [];

    // Sleep-based recommendations
    if (sleepData?.main_sleep_metrics) {
      const metrics = sleepData.main_sleep_metrics;

      if (metrics.sleep_onset_latency_minutes > 30) {
        result.push({
          priority: 'high',
          category: 'sleep',
          title: 'Improve Sleep Onset',
          description: 'Your sleep onset latency is high. Try these strategies:',
          actions: [
            'Maintain a consistent sleep schedule, even on weekends',
            'Create a relaxing pre-sleep routine 30-60 minutes before bed',
            'Avoid screens and blue light 1-2 hours before sleep',
            'Keep your bedroom cool (65-68°F / 18-20°C)',
            'Consider relaxation techniques like progressive muscle relaxation'
          ],
          icon: Bed
        });
      }

      if (metrics.waso_minutes > 30) {
        result.push({
          priority: 'medium',
          category: 'sleep',
          title: 'Reduce Nighttime Awakenings',
          description: 'You experience significant wake time after sleep onset. Try:',
          actions: [
            'Limit fluid intake 2-3 hours before bed',
            'Ensure your bedroom is dark and quiet',
            'Address any underlying health issues with your doctor',
            'Avoid large meals close to bedtime',
            'Consider white noise if environmental sounds wake you'
          ],
          icon: Moon
        });
      }

      if (metrics.stage_percentages?.N3 < 15) {
        result.push({
          priority: 'high',
          category: 'sleep',
          title: 'Boost Deep Sleep',
          description: 'Increase your restorative deep sleep with these tips:',
          actions: [
            'Exercise regularly, but finish workouts 4+ hours before bed',
            'Avoid alcohol and heavy meals before sleep',
            'Take a warm bath or shower before bed',
            'Keep a consistent sleep schedule',
            'Ensure adequate magnesium in your diet'
          ],
          icon: Zap
        });
      }
    }

    // Emotion-based recommendations
    if (emotionData?.summary?.stress_ratio > 0.3) {
      result.push({
        priority: 'high',
        category: 'emotion',
        title: 'Stress Management',
        description: 'Your data shows elevated stress levels. Consider:',
        actions: [
          'Practice daily meditation or mindfulness for 10-20 minutes',
          'Engage in regular physical activity',
          'Maintain social connections and seek support when needed',
          'Try deep breathing exercises during stressful moments',
          'Consider journaling to process emotions',
          'Ensure adequate sleep to support emotional regulation'
        ],
        icon: Heart
      });
    }

    // Circadian-based recommendations
    if (circadianData) {
      const chronotype = circadianData.chronotype;
      
      if (chronotype === 'Morning') {
        result.push({
          priority: 'low',
          category: 'circadian',
          title: 'Morning Chronotype Optimization',
          description: 'Maximize your early bird tendencies:',
          actions: [
            'Schedule demanding tasks in the morning when you\'re most alert',
            'Aim for an early bedtime (9-10 PM) to align with your rhythm',
            'Get morning sunlight exposure to reinforce your rhythm',
            'Avoid late-night social events that conflict with your natural schedule',
            'Front-load your exercise and important meetings'
          ],
          icon: Coffee
        });
      } else if (chronotype === 'Evening') {
        result.push({
          priority: 'low',
          category: 'circadian',
          title: 'Evening Chronotype Optimization',
          description: 'Work with your night owl tendencies:',
          actions: [
            'Schedule creative and complex tasks for later in the day',
            'If possible, negotiate flexible work hours',
            'Use bright light therapy in the morning to help with early starts',
            'Avoid bright screens late at night despite feeling alert',
            'Plan important decisions for your peak hours (afternoon/evening)'
          ],
          icon: Moon
        });
      } else {
        result.push({
          priority: 'low',
          category: 'circadian',
          title: 'Intermediate Chronotype Advantage',
          description: 'Leverage your flexible circadian rhythm:',
          actions: [
            'You can adapt to various schedules more easily than extreme types',
            'Maintain consistent sleep-wake times to optimize this flexibility',
            'Your peak performance is typically mid-morning to early afternoon',
            'Use your adaptability but don\'t overextend into extreme schedules',
            'Regular exercise helps maintain your balanced rhythm'
          ],
          icon: Activity
        });
      }
    }

    // Combined recommendations
    if (sleepData && emotionData && circadianData) {
      result.push({
        priority: 'medium',
        category: 'holistic',
        title: 'Integrated Health Optimization',
        description: 'Based on your complete profile, here\'s a holistic approach:',
        actions: [
          `Align your sleep schedule with your ${circadianData.chronotype} chronotype`,
          'Monitor and manage stress to improve sleep quality',
          'Create a consistent routine that supports all three systems',
          'Regular check-ins with these analyses to track progress',
          'Consider working with a sleep specialist for personalized guidance'
        ],
        icon: Target
      });
    }

    return result.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [sleepData, emotionData, circadianData]);

  if (loading && !hasAnyData) {
    return (
      <div className="analysis-page" data-testid="analysis-page">
        <div className="page-header">
          <h1>Analysis & Insights</h1>
          <p>Personalized recommendations based on your health data</p>
        </div>
        <div className="no-data-message">
          <RefreshCw size={48} className="spin" style={{ color: '#d4a254' }} />
          <h2>Loading Analysis Data...</h2>
          <p>Fetching your personalized insights from the server.</p>
        </div>
      </div>
    );
  }

  if (!hasAnyData) {
    return (
      <div className="analysis-page" data-testid="analysis-page">
        <div className="page-header">
          <h1>Analysis & Insights</h1>
          <p>Personalized recommendations based on your health data</p>
        </div>
        <div className="no-data-message">
          <AlertTriangle size={48} />
          <h2>No Analysis Data Available</h2>
          <p>Upload your biometric data files to receive personalized insights and recommendations.</p>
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
    <div className="analysis-page" data-testid="analysis-page">
      <div className="page-header">
        <h1>Analysis & Insights</h1>
        <p>Personalized recommendations based on your health data</p>
      </div>

      {/* Key Insights Section */}
      <section className="insights-section">
        <h2><Lightbulb size={20} /> Key Insights</h2>
        <div className="insights-grid">
          {insights.map((insight, index) => {
            const Icon = insight.icon;
            return (
              <div 
                key={index} 
                className={`insight-card ${insight.type}`}
                data-testid={`insight-${insight.category}-${index}`}
              >
                <div className="insight-header">
                  <Icon size={24} />
                  <span className="insight-category">{insight.category}</span>
                </div>
                <h3>{insight.title}</h3>
                <p>{insight.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Personalized Recommendations Section */}
      <section className="recommendations-section">
        <h2><Target size={20} /> Personalized Recommendations</h2>
        <div className="recommendations-list">
          {recommendations.map((rec, index) => {
            const Icon = rec.icon;
            return (
              <div 
                key={index} 
                className={`recommendation-card priority-${rec.priority}`}
                data-testid={`recommendation-${rec.category}-${index}`}
              >
                <div className="rec-header">
                  <div className="rec-icon">
                    <Icon size={24} />
                  </div>
                  <div className="rec-title-area">
                    <span className={`priority-badge ${rec.priority}`}>
                      {rec.priority.toUpperCase()} PRIORITY
                    </span>
                    <h3>{rec.title}</h3>
                  </div>
                </div>
                <p className="rec-description">{rec.description}</p>
                <ul className="rec-actions">
                  {rec.actions.map((action, i) => (
                    <li key={i}>
                      <CheckCircle size={14} />
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Summary */}
      <section className="summary-section">
        <h2><TrendingUp size={20} /> Quick Summary</h2>
        <div className="summary-cards">
          {sleepData && (
            <div className="summary-card sleep">
              <Moon size={32} />
              <h3>Sleep Quality</h3>
              <span className="summary-score">
                {sleepData.main_sleep_metrics?.scores?.overall_score?.toFixed(0)}/100
              </span>
              <p>
                {sleepData.main_sleep_metrics?.scores?.overall_score >= 70 
                  ? 'Good sleep quality overall'
                  : 'Room for improvement in sleep quality'}
              </p>
            </div>
          )}
          {emotionData && (
            <div className="summary-card emotion">
              <Brain size={32} />
              <h3>Emotional State</h3>
              <span className={`summary-status ${emotionData.summary?.dominant_emotion?.toLowerCase()}`}>
                {emotionData.summary?.dominant_emotion}
              </span>
              <p>
                {emotionData.summary?.stress_ratio < 0.3
                  ? 'Healthy emotional balance'
                  : 'Consider stress management techniques'}
              </p>
            </div>
          )}
          {circadianData && (
            <div className="summary-card circadian">
              <Clock size={32} />
              <h3>Circadian Health</h3>
              <span className="summary-chronotype">
                {circadianData.chronotype}
              </span>
              <p>
                {circadianData.amplitude > 25
                  ? 'Strong circadian rhythm'
                  : 'Circadian rhythm could be strengthened'}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AnalysisPage;
