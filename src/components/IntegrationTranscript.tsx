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
        return <Clock className="h-3.5 w-3.5 text-amber-200" />;
      case 'sent':
        return <Send className="h-3.5 w-3.5 text-blue-200" />;
      case 'acknowledged':
        return <CheckCircle className="h-3.5 w-3.5 text-green-200" />;
      default:
        return <Clock className="h-3.5 w-3.5 text-gray-200" />;
    }
  };

  const getStatusColor = (status: WebhookEntry['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-500/30 text-amber-100 border-amber-400/50';
      case 'sent':
        return 'bg-blue-500/30 text-blue-100 border-blue-400/50';
      case 'acknowledged':
        return 'bg-green-500/30 text-green-100 border-green-400/50';
      default:
        return 'bg-gray-500/30 text-gray-100 border-gray-400/50';
    }
  };

  const getMethodColor = (method: WebhookEntry['method']) => {
    switch (method) {
      case 'POST':
        return 'bg-green-500/30 text-green-100';
      case 'PUT':
        return 'bg-blue-500/30 text-blue-100';
      case 'PATCH':
        return 'bg-yellow-500/30 text-yellow-100';
      case 'DELETE':
        return 'bg-red-500/30 text-red-100';
      default:
        return 'bg-gray-500/30 text-gray-100';
    }
  };

  return (
    <div className="mt-4 glass-panel rounded-lg shadow-sm">
      {/* Header - Multi-line Layout */}
      <div 
        className="px-4 py-3 cursor-pointer hover:bg-white/10 transition-colors border-b border-white/20"
        onClick={() => toggleTranscriptCollapse(transcript.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {transcript.isCollapsed ? (
              <ChevronRight className="h-4 w-4 text-stratosphere-secondary" />
            ) : (
              <ChevronDown className="h-4 w-4 text-stratosphere-secondary" />
            )}
            <div>
              <h4 className="font-semibold text-sm text-stratosphere-primary">
                🔗 Simulated Integration Transcript
              </h4>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-white/20 border-white/30 text-white">
                  {transcript.webhooks.length} webhook{transcript.webhooks.length !== 1 ? 's' : ''}
                </Badge>
                <span className="text-xs text-stratosphere-secondary">{transcript.planName}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {!transcript.isCollapsed && (
        <div className="p-4 space-y-3">
          {transcript.webhooks.map((webhook, index) => (
            <div 
              key={webhook.id}
              className="glass-panel-subtle rounded-lg overflow-hidden"
            >
              {/* Webhook Header - Two Line Layout */}
              <div className="px-3 py-2 bg-white/5 border-b border-white/20">
                <div className="flex items-center gap-2 mb-1">
                  <Badge className={`text-xs font-medium px-2 py-0.5 ${getMethodColor(webhook.method)}`}>
                    {webhook.method}
                  </Badge>
                  <code className="text-xs font-mono text-stratosphere-primary">
                    {webhook.endpoint}
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 ml-auto btn-stratosphere"
                    onClick={() => copyToClipboard(webhook)}
                    title="Copy JSON payload"
                  >
                    {copiedWebhookId === webhook.id ? (
                      <CheckCircle className="h-3 w-3 text-green-200" />
                    ) : (
                      <Copy className="h-3 w-3 text-gray-200" />
                    )}
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant="outline" 
                    className={`text-xs font-medium px-2 py-0.5 ${getStatusColor(webhook.status)}`}
                  >
                    {getStatusIcon(webhook.status)}
                    <span className="ml-1.5 capitalize">{webhook.status}</span>
                  </Badge>
                </div>
              </div>

              {/* JSON Payload */}
              <div className="px-3 py-2">
                <div className="bg-gray-100 dark:bg-gray-900 rounded p-2 text-xs font-mono text-gray-700 dark:text-gray-300 overflow-x-auto">
                  <pre className="whitespace-pre-wrap">{JSON.stringify(webhook.payload, null, 2)}</pre>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {webhook.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
            {!transcript.hasAcknowledged ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateDownstreamAck(transcript.id)}
                className="text-xs font-medium px-3 py-1.5 h-7"
              >
                <Send className="h-3 w-3 mr-1.5" />
                Simulate downstream ACK
              </Button>
            ) : (
              <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400 font-medium">
                <CheckCircle className="h-3 w-3" />
                <span>All webhooks acknowledged by downstream systems</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
