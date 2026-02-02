import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';

// style 분리전 임시 import
import { StyleSheet } from 'react-native';

interface DebugLog {
  timestamp: string;
  level: 'log' | 'warn' | 'error';
  tag: string;
  message: string;
}

let debugLogs: DebugLog[] = [];

// 원본 콘솔 함수 저장
const originalLog = console.log;
const originalWarn = console.warn;
const originalError = console.error;

// 콘솔 함수 오버라이드
console.log = (...args) => {
  originalLog(...args);
  const message = args.map(arg => 
    typeof arg === 'string' ? arg : JSON.stringify(arg)
  ).join(' ');
  
  const match = message.match(/^\[([^\]]+)\]/);
  const tag = match ? match[1] : 'LOG';
  
  debugLogs.push({
    timestamp: new Date().toLocaleTimeString(),
    level: 'log',
    tag,
    message,
  });
};

console.warn = (...args) => {
  originalWarn(...args);
  const message = args.map(arg => 
    typeof arg === 'string' ? arg : JSON.stringify(arg)
  ).join(' ');
  
  const match = message.match(/^\[([^\]]+)\]/);
  const tag = match ? match[1] : 'WARN';
  
  debugLogs.push({
    timestamp: new Date().toLocaleTimeString(),
    level: 'warn',
    tag,
    message,
  });
};

console.error = (...args) => {
  originalError(...args);
  const message = args.map(arg => 
    typeof arg === 'string' ? arg : JSON.stringify(arg)
  ).join(' ');
  
  const match = message.match(/^\[([^\]]+)\]/);
  const tag = match ? match[1] : 'ERROR';
  
  debugLogs.push({
    timestamp: new Date().toLocaleTimeString(),
    level: 'error',
    tag,
    message,
  });
};

export function DebugConsole() {
  const [logs, setLogs] = useState<DebugLog[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLogs([...debugLogs]);
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const nfcLogs = logs.filter(l => l.tag === 'NFC');
  const apiLogs = logs.filter(l => l.tag === 'API');
  const stompLogs = logs.filter(l => l.tag === 'STOMP');
  const fcmLogs = logs.filter(l => l.tag === 'FCM');

  const getLogColor = (level: string) => {
    switch (level) {
      case 'error': return '#FF6B6B';
      case 'warn': return '#FFD93D';
      case 'log': return '#6BCB77';
      default: return '#FFF';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🐛 Debug Console</Text>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>NFC: {nfcLogs.length}</Text>
        <Text style={styles.summaryText}>API: {apiLogs.length}</Text>
        <Text style={styles.summaryText}>STOMP: {stompLogs.length}</Text>
        <Text style={styles.summaryText}>FCM: {fcmLogs.length}</Text>
      </View>

      <ScrollView style={styles.logContainer}>
        {logs.length === 0 ? (
          <Text style={styles.emptyText}>대기 중...</Text>
        ) : (
          logs.map((log, idx) => (
            <View
              key={idx}
              style={[
                styles.logItem,
                { borderLeftColor: getLogColor(log.level) },
              ]}
            >
              <View style={styles.logHeader}>
                <Text style={styles.timestamp}>{log.timestamp}</Text>
                <Text style={[styles.tag, { color: getLogColor(log.level) }]}>
                  {log.tag}
                </Text>
              </View>
              <Text style={styles.logText}>{log.message}</Text>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => {
            debugLogs = [];
            setLogs([]);
          }}
        >
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#222',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  summary: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#222',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  summaryText: {
    flex: 1,
    fontSize: 12,
    color: '#999',
    marginRight: 8,
  },
  logContainer: {
    flex: 1,
    paddingHorizontal: 8,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
  },
  logItem: {
    marginVertical: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: '#222',
    borderLeftWidth: 3,
    borderRadius: 4,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 10,
    color: '#666',
    fontFamily: 'monospace',
  },
  tag: {
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  logText: {
    fontSize: 11,
    color: '#CCC',
    fontFamily: 'monospace',
  },
  footer: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#222',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  clearButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
