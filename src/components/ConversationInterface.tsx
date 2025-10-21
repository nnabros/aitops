'use client';

import { useState } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { clsx } from 'clsx';

export function ConversationInterface() {
  const [input, setInput] = useState('');
  const { chatMessages, addChatMessage, systemMetrics, alerts } = useAppStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    addChatMessage({
      role: 'user',
      content: input,
    });

    // Simulate AI response based on input
    const response = generateResponse(input, { systemMetrics, alerts });
    
    setTimeout(() => {
      addChatMessage({
        role: 'assistant',
        content: response,
      });
    }, 500);

    setInput('');
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarFallback>AI</AvatarFallback>
          </Avatar>
          Day-of-Ops Assistant
          <Badge variant="secondary" className="ml-auto">
            {systemMetrics.cpu}% CPU
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <div className="flex-1 space-y-4 overflow-y-auto max-h-96">
          {chatMessages.map((message) => (
            <div
              key={message.id}
              className={clsx(
                'flex gap-3',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.role === 'assistant' && (
                <Avatar className="h-6 w-6 mt-1">
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
              )}
              <div
                className={clsx(
                  'max-w-[80%] rounded-lg px-3 py-2 text-sm',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                )}
              >
                {message.content}
              </div>
              {message.role === 'user' && (
                <Avatar className="h-6 w-6 mt-1">
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about system status, alerts, or metrics..."
            className="flex-1"
          />
          <Button type="submit" disabled={!input.trim()}>
            Send
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function generateResponse(input: string, context: { systemMetrics: { cpu: number; memory: number; disk: number; network: number }; alerts: Array<{ message: string; acknowledged: boolean }> }) {
  const lowerInput = input.toLowerCase();
  
  if (lowerInput.includes('cpu') || lowerInput.includes('performance')) {
    return `Current CPU usage is ${context.systemMetrics.cpu}%. This is within normal operating parameters. Would you like me to show you detailed performance metrics?`;
  }
  
  if (lowerInput.includes('alert') || lowerInput.includes('warning')) {
    const unacknowledged = context.alerts.filter(a => !a.acknowledged);
    if (unacknowledged.length > 0) {
      return `You have ${unacknowledged.length} unacknowledged alerts. The most recent is: "${unacknowledged[0].message}". Would you like me to show you all active alerts?`;
    }
    return 'No active alerts at the moment. All systems are operating normally.';
  }
  
  if (lowerInput.includes('memory') || lowerInput.includes('ram')) {
    return `Memory usage is currently at ${context.systemMetrics.memory}%. This is moderate usage. Would you like to see memory trends over time?`;
  }
  
  if (lowerInput.includes('status') || lowerInput.includes('overview')) {
    return `System Overview:
• CPU: ${context.systemMetrics.cpu}%
• Memory: ${context.systemMetrics.memory}%
• Disk: ${context.systemMetrics.disk}%
• Network: ${context.systemMetrics.network}%
• Active Alerts: ${context.alerts.filter(a => !a.acknowledged).length}

Everything looks stable. Is there anything specific you'd like me to investigate?`;
  }
  
  return 'I can help you monitor system performance, manage alerts, and analyze metrics. Try asking about CPU usage, memory status, active alerts, or system overview.';
}
