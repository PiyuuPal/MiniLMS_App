import React, { useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { WebView } from 'react-native-webview';

export default function CourseWebViewScreen() {
    const { courseId, title } = useLocalSearchParams<{ courseId: string; title: string }>();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);

    // HTML content with course information
    const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <title>${title || 'Course Content'}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 20px;
          line-height: 1.6;
          color: #333;
        }
        
        .container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          overflow: hidden;
        }
        
        .header {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          color: white;
          padding: 30px;
          text-align: center;
        }
        
        .header h1 {
          font-size: 28px;
          margin-bottom: 10px;
        }
        
        .header p {
          opacity: 0.9;
          font-size: 16px;
        }
        
        .content {
          padding: 30px;
        }
        
        .module {
          background: #f8fafc;
          border-left: 4px solid #2563eb;
          padding: 20px;
          margin-bottom: 20px;
          border-radius: 8px;
        }
        
        .module h2 {
          color: #2563eb;
          font-size: 20px;
          margin-bottom: 10px;
        }
        
        .module p {
          color: #64748b;
          margin-bottom: 15px;
        }
        
        .lesson-list {
          list-style: none;
        }
        
        .lesson-item {
          background: white;
          padding: 12px 16px;
          margin-bottom: 8px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid #e2e8f0;
        }
        
        .lesson-item:hover {
          background: #eff6ff;
          border-color: #2563eb;
          transform: translateX(4px);
        }
        
        .lesson-icon {
          width: 32px;
          height: 32px;
          background: #dbeafe;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 12px;
          color: #2563eb;
          font-weight: bold;
        }
        
        .video-placeholder {
          background: #1e293b;
          height: 300px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-center;
          color: white;
          font-size: 48px;
          margin: 20px 0;
        }
        
        .progress-bar {
          background: #e2e8f0;
          height: 8px;
          border-radius: 4px;
          overflow: hidden;
          margin: 20px 0;
        }
        
        .progress-fill {
          background: linear-gradient(90deg, #2563eb 0%, #10b981 100%);
          height: 100%;
          width: 35%;
          transition: width 0.3s;
        }
        
        .stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin-top: 20px;
        }
        
        .stat-card {
          background: white;
          padding: 15px;
          border-radius: 8px;
          text-align: center;
          border: 1px solid #e2e8f0;
        }
        
        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 5px;
        }
        
        .stat-label {
          font-size: 12px;
          color: #64748b;
          text-transform: uppercase;
        }
        
        @media (max-width: 600px) {
          .stats {
            grid-template-columns: 1fr;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${title || 'Course Content'}</h1>
          <p>Learn at your own pace</p>
        </div>
        
        <div class="content">
          <div class="progress-bar">
            <div class="progress-fill"></div>
          </div>
          
          <div class="stats">
            <div class="stat-card">
              <div class="stat-value">12</div>
              <div class="stat-label">Lessons</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">4.2h</div>
              <div class="stat-label">Duration</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">35%</div>
              <div class="stat-label">Progress</div>
            </div>
          </div>
          
          <div class="video-placeholder">
            ▶️
          </div>
          
          <div class="module">
            <h2>Module 1: Getting Started</h2>
            <p>Introduction to the course fundamentals and setting up your environment</p>
            <ul class="lesson-list">
              <li class="lesson-item">
                <span class="lesson-icon">1</span>
                <span>Welcome to the Course</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">2</span>
                <span>Course Overview</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">3</span>
                <span>Setting Up Your Environment</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">4</span>
                <span>Your First Project</span>
              </li>
            </ul>
          </div>
          
          <div class="module">
            <h2>Module 2: Core Concepts</h2>
            <p>Deep dive into the fundamental concepts you need to master</p>
            <ul class="lesson-list">
              <li class="lesson-item">
                <span class="lesson-icon">5</span>
                <span>Understanding the Basics</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">6</span>
                <span>Advanced Techniques</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">7</span>
                <span>Best Practices</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">8</span>
                <span>Common Pitfalls</span>
              </li>
            </ul>
          </div>
          
          <div class="module">
            <h2>Module 3: Practical Application</h2>
            <p>Apply what you've learned with hands-on projects and exercises</p>
            <ul class="lesson-list">
              <li class="lesson-item">
                <span class="lesson-icon">9</span>
                <span>Project Setup</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">10</span>
                <span>Building Features</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">11</span>
                <span>Testing & Debugging</span>
              </li>
              <li class="lesson-item">
                <span class="lesson-icon">12</span>
                <span>Final Project Review</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      
      <script>
        // Receive messages from React Native
        document.addEventListener('message', function(event) {
          console.log('Received message from React Native:', event.data);
        });
        
        // Send message to React Native
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'loaded',
            courseId: '${courseId}',
            title: '${title}'
          }));
        }
        
        // Add click handlers for lessons
        document.querySelectorAll('.lesson-item').forEach((item, index) => {
          item.addEventListener('click', function() {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'lesson_clicked',
                lessonNumber: index + 1,
                courseId: '${courseId}'
              }));
            }
          });
        });
      </script>
    </body>
    </html>
  `;

    const handleWebViewMessage = (event: any) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            console.log('Message from WebView:', data);

            if (data.type === 'lesson_clicked') {
                Alert.alert('Lesson Selected', `You clicked on Lesson ${data.lessonNumber}`);
            }
        } catch (error) {
            console.error('Error parsing WebView message:', error);
        }
    };

    const handleError = () => {
        setError(true);
        setIsLoading(false);
        Alert.alert('WebView Error', 'Failed to load course content. Please try again.');
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            {isLoading && (
                <View className="absolute top-0 left-0 right-0 bottom-0 items-center justify-center z-10 bg-white">
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text className="text-gray-600 mt-4">Loading course content...</Text>
                </View>
            )}

            {error ? (
                <View className="flex-1 items-center justify-center px-6">
                    <Text className="text-red-500 text-lg font-semibold mb-2">Failed to load content</Text>
                    <Text className="text-gray-600 text-center">
                        There was an error loading the course content. Please check your connection and try again.
                    </Text>
                </View>
            ) : (
                <WebView
                    source={{ html: htmlContent }}
                    onMessage={handleWebViewMessage}
                    onLoad={() => setIsLoading(false)}
                    onError={handleError}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    startInLoadingState={false}
                    scalesPageToFit={true}
                    style={{ flex: 1 }}
                />
            )}
        </SafeAreaView>
    );
}
