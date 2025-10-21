'use client';

import { useState } from 'react';
import { useOpsStore } from '@/stores/useOpsStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronRight, Copy, CheckCircle, Clock, Send } from 'lucide-react';
import { IntegrationTranscript, WebhookEntry } from '@/stores/useOpsStore';

interface IntegrationTranscriptProps {
  transcript: IntegrationTranscript;
}

export function IntegrationTranscriptPanel({ transcript }: IntegrationTranscriptProps) {
  const [copiedWebhookId, setCopiedWebhookId] = useState<string | null>(null);
  const toggleTranscriptCollapse = useOpsStore((state) => state.toggleTranscriptCollapse);
  const simulateDownstreamAck = useOpsStore((state) => state.simulateDownstreamAck);

  const copyToClipboard = async (webhook: WebhookEntry) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(webhook.payload, null, 2));
      setCopiedWebhookId(webhook.id);
      setTimeout(() => setCopiedWebhookId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getStatusIcon = (status: WebhookEntry['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-3 w-3 text-amber-500" />;
      case 'sent':
        return <Send className="h-3 w-3 text-blue-500" />;
      case 'acknowledged':
        return <CheckCircle className="h-3 w-3 text-green-500" />;
      default:
        return <Clock className="h-3 w-3 text-gray-500" />;
    }
  };

  const getStatusColor = (status: WebhookEntry['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'sent':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'acknowledged':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getMethodColor = (method: WebhookEntry['method']) => {
    switch (method) {
      case 'POST':
        return 'bg-green-100 text-green-800';
      case 'PUT':
        return 'bg-blue-100 text-blue-800';
      case 'PATCH':
        return 'bg-yellow-100 text-yellow-800';
      case 'DELETE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="mt-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 shadow-sm">
      {/* Header */}
      <div 
        className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700"
        onClick={() => toggleTranscriptCollapse(transcript.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {transcript.isCollapsed ? (
              <ChevronRight className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-500" />
            )}
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-200">
                🔗 Simulated Integration Transcript
              </h4>
              <Badge variant="outline" className="text-xs px-2 py-0.5">
                {transcript.webhooks.length} webhook{transcript.webhooks.length !== 1 ? 's' : ''}
              </Badge>
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            {transcript.planName}
          </div>
        </div>
      </div>

      {/* Content */}
      {!transcript.isCollapsed && (
        <div className="p-4 space-y-4">
          {transcript.webhooks.map((webhook, index) => (
            <div 
              key={webhook.id}
              className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden"
            >
              {/* Webhook Header */}
              <div className="px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-600">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className={`text-xs font-medium px-2 py-1 ${getMethodColor(webhook.method)}`}>
                      {webhook.method}
                    </Badge>
                    <code className="text-sm font-mono text-gray-700 dark:text-gray-300 font-medium">
                      {webhook.endpoint}
                    </code>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline" 
                      className={`text-xs font-medium px-2 py-1 ${getStatusColor(webhook.status)}`}
                    >
                      {getStatusIcon(webhook.status)}
                      <span className="ml-1.5 capitalize">{webhook.status}</span>
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => copyToClipboard(webhook)}
                      title="Copy JSON payload"
                    >
                      {copiedWebhookId === webhook.id ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* JSON Payload */}
              <div className="px-4 py-3">
                <div className="bg-gray-100 dark:bg-gray-900 rounded-md p-3 text-xs font-mono text-gray-700 dark:text-gray-300 overflow-x-auto">
                  <pre className="whitespace-pre-wrap">{JSON.stringify(webhook.payload, null, 2)}</pre>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {webhook.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}

          {/* Simulate ACK Button */}
          {!transcript.hasAcknowledged && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateDownstreamAck(transcript.id)}
                className="text-xs font-medium px-4 py-2 h-8"
              >
                <Send className="h-3 w-3 mr-2" />
                Simulate downstream ACK
              </Button>
            </div>
          )}

          {/* Success Note */}
          {transcript.hasAcknowledged && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-medium">
                <CheckCircle className="h-4 w-4" />
                <span>All webhooks acknowledged by downstream systems</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
