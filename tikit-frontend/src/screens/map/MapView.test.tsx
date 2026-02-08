import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Button, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { mapViewStyles as styles } from '@/styles/screens/map/mapView.styles';
import Toast from 'react-native-toast-message';
interface MapViewTestProps {
  onBack?: () => void;
}

/**
 * 카카오 맵 API 디버깅용 테스트 컴포넌트
 * 1. 기본 HTML 렌더링 테스트
 * 2. 카카오 SDK 로드 테스트
 * 3. 실제 지도 렌더링 테스트
 */
const MapViewTest = ({ onBack }: MapViewTestProps) => {
  const [testMode, setTestMode] = useState<'basic' | 'kakao-sdk' | 'full-map'>('basic');
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    console.log('[MapTest]', msg);
  };

  // 1. 기본 HTML 테스트
  const basicHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { 
          margin: 0; 
          padding: 20px; 
          font-family: sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
        }
        .content {
          text-align: center;
        }
        button {
          background: white;
          color: #667eea;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 16px;
          margin-top: 20px;
          cursor: pointer;
        }
      </style>
    </head>
    <body>
      <div class="content">
        <h1>✅ WebView 작동 확인!</h1>
        <p>이 화면이 보인다면 WebView가 정상적으로 작동하고 있습니다.</p>
        <button onclick="sendMessage()">React Native로 메시지 전송</button>
      </div>
      <script>
        function sendMessage() {
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'test',
              message: 'WebView에서 메시지 전송 성공!'
            }));
          } else {
            alert('ReactNativeWebView가 없습니다!');
          }
        }
        
        // 로드 완료 알림
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'log',
            message: '기본 HTML 로드 완료'
          }));
        }
      </script>
    </body>
    </html>
  `;

  // 2. 카카오 SDK 로드 테스트
  const kakaoSdkHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { 
          margin: 0; 
          padding: 20px; 
          font-family: sans-serif;
        }
        .log {
          background: #f3f4f6;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 10px;
        }
        .success { background: #d1fae5; color: #065f46; }
        .error { background: #fee2e2; color: #991b1b; }
      </style>
    </head>
    <body>
      <h2>카카오 SDK 로드 테스트</h2>
      <div id="results"></div>
      
      <script type="text/javascript" src="//dapi.kakao.com/v2/maps/sdk.js?appkey=11f1fb21aacdf2cd4a16e78a537615a4&autoload=false"></script>
      <script>
        const results = document.getElementById('results');
        
        function addResult(message, isSuccess) {
          const div = document.createElement('div');
          div.className = 'log ' + (isSuccess ? 'success' : 'error');
          div.textContent = message;
          results.appendChild(div);
          
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'log',
              message: message,
              isSuccess: isSuccess
            }));
          }
        }
        
        addResult('HTML 로드 완료', true);
        
        if (typeof kakao === 'undefined') {
          addResult('❌ 카카오 SDK 로드 실패', false);
        } else {
          addResult('✅ kakao 객체 확인', true);
          
          if (typeof kakao.maps === 'undefined') {
            addResult('❌ kakao.maps 없음', false);
          } else {
            addResult('✅ kakao.maps 확인', true);
            
            kakao.maps.load(function() {
              addResult('✅ 카카오 Maps API 로드 완료', true);
              addResult('✅ LatLng: ' + typeof kakao.maps.LatLng, true);
              addResult('✅ Map: ' + typeof kakao.maps.Map, true);
              addResult('✅ Marker: ' + typeof kakao.maps.Marker, true);
            });
          }
        }
      </script>
    </body>
    </html>
  `;

  // 3. 실제 지도 렌더링 테스트
  const fullMapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
      <style>
        body, html {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
        }
        #map {
          width: 100%;
          height: 100%;
        }
        .status {
          position: absolute;
          top: 10px;
          left: 10px;
          background: white;
          padding: 10px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          z-index: 1000;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="status" id="status">로딩 중...</div>
      <div id="map"></div>
      
      <script type="text/javascript" src="//dapi.kakao.com/v2/maps/sdk.js?appkey=11f1fb21aacdf2cd4a16e78a537615a4&autoload=false"></script>
      <script>
        const status = document.getElementById('status');
        
        function updateStatus(msg) {
          status.textContent = msg;
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'log',
              message: msg
            }));
          }
        }
        
        updateStatus('HTML 로드됨');
        
        if (typeof kakao === 'undefined') {
          updateStatus('❌ 카카오 SDK 없음');
        } else {
          updateStatus('카카오 SDK 확인됨, 초기화 중...');
          
          kakao.maps.load(function() {
            updateStatus('Maps API 로드 완료, 지도 생성 중...');
            
            try {
              const container = document.getElementById('map');
              const options = {
                center: new kakao.maps.LatLng(37.5665, 126.9780), // 서울 시청
                level: 3
              };
              
              const map = new kakao.maps.Map(container, options);
              updateStatus('✅ 지도 생성 완료!');
              
              // 테스트 마커 추가
              const markerPosition = new kakao.maps.LatLng(37.5665, 126.9780);
              const marker = new kakao.maps.Marker({
                position: markerPosition,
                map: map
              });
              
              updateStatus('✅ 지도 + 마커 표시 성공!');
              
            } catch (error) {
              updateStatus('❌ 에러: ' + error.message);
            }
          });
        }
      </script>
    </body>
    </html>
  `;

  const getHtml = () => {
    switch (testMode) {
      case 'basic': return basicHtml;
      case 'kakao-sdk': return kakaoSdkHtml;
      case 'full-map': return fullMapHtml;
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      addLog(`[WebView] ${data.message}`);
    } catch (error) {
      addLog(`메시지 파싱 실패: ${event.nativeEvent.data}`);
    }
  };

  return (
    <View style={styles.container}>
      {/* 컨트롤 패널 */}
      <View style={{ position: 'absolute', top: 10, right: 10, zIndex: 1000, gap: 5 }}>
        <Button 
          title="1단계: 기본 HTML" 
          onPress={() => {
            setTestMode('basic');
            setLogs([]);
            addLog('기본 HTML 테스트 시작');
          }}
        />
        <Button 
          title="2단계: 카카오 SDK" 
          onPress={() => {
            setTestMode('kakao-sdk');
            setLogs([]);
            addLog('카카오 SDK 로드 테스트 시작');
          }}
        />
        <Button 
          title="3단계: 실제 지도" 
          onPress={() => {
            setTestMode('full-map');
            setLogs([]);
            addLog('실제 지도 렌더링 테스트 시작');
          }}
        />
        {onBack && <Button title="← 돌아가기" onPress={onBack} />}
      </View>

      {/* WebView */}
      <WebView
        originWhitelist={['*']}
        source={{
          html: getHtml(),
          baseUrl: 'https://map.kakao.com'
        }}
        style={{ flex: 1 }}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        allowUniversalAccessFromFileURLs={true}
        mixedContentMode="always"
        onError={(e) => addLog(`❌ WebView 에러: ${e.nativeEvent.description}`)}
        onHttpError={(e) => addLog(`❌ HTTP 에러: ${e.nativeEvent.statusCode}`)}
        onLoadStart={() => addLog('🔄 로드 시작')}
        onLoadEnd={() => addLog('✅ 로드 완료')}
      />

      {/* 로그 패널 */}
      <View style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: 200,
        backgroundColor: 'rgba(0,0,0,0.9)',
        padding: 10
      }}>
        <Text style={{ color: 'white', fontWeight: 'bold', marginBottom: 5 }}>
          디버그 로그 (모드: {testMode})
        </Text>
        {logs.slice(-10).map((log, idx) => (
          <Text key={idx} style={{ color: '#00ff00', fontSize: 10, fontFamily: 'monospace' }}>
            {log}
          </Text>
        ))}
      </View>
    </View>
  );
};

export default MapViewTest;
