'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, HelpCircle } from 'lucide-react';

interface ExplainerCardProps {
  position?: 'fixed' | 'inline';
}

export function ExplainerCard({ position = 'fixed' }: ExplainerCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    const buttonClass = position === 'fixed' 
      ? "fixed top-16 right-4 z-50 h-10 w-10 p-0 btn-stratosphere-primary rounded-full shadow-lg"
      : "h-8 w-8 p-0 btn-stratosphere-primary rounded-full shadow-sm";
    
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className={buttonClass}
        title="What Stratosphere Enables"
      >
        <HelpCircle className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl glass-panel-strong border-2 border-white/30 shadow-2xl">
        <CardHeader className="pb-2 bg-gradient-to-r from-purple-600/20 to-sky-400/20">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
              <div className="w-6 h-6 bg-stratosphere-accent rounded-lg flex items-center justify-center text-white font-bold text-xs">
                S
              </div>
              What Stratosphere Enables
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="h-6 w-6 p-0 btn-stratosphere"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-3 p-4">
          {/* Key Benefits */}
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-green-200 text-xs font-bold">✓</span>
              </div>
              <div>
                <p className="text-sm text-white">
                  Unify flight, crew, tail, and maintenance data into one decision surface
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-200 text-xs font-bold">✓</span>
              </div>
              <div>
                <p className="text-sm text-white">
                  Integrate with your sources via adapters or APIs
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-purple-200 text-xs font-bold">✓</span>
              </div>
              <div>
                <p className="text-sm text-white">
                  Compose custom workflows (chat + visuals) for your ops
                </p>
              </div>
            </div>
          </div>

          {/* Integration Diagram */}
          <div className="glass-panel rounded-lg p-3">
            <h4 className="font-semibold text-white mb-2 text-center text-sm">
              Integration Architecture
            </h4>
            
            <div className="space-y-2">
              {/* Source Systems */}
              <div className="text-center">
                <div className="flex justify-center items-center gap-2 mb-1">
                  <div className="glass-panel-subtle rounded p-2 shadow-sm">
                    <div className="text-xs font-bold text-white">FIDS</div>
                  </div>
                  <div className="glass-panel-subtle rounded p-2 shadow-sm">
                    <div className="text-xs font-bold text-white">Crew</div>
                  </div>
                  <div className="glass-panel-subtle rounded p-2 shadow-sm">
                    <div className="text-xs font-bold text-white">Maint</div>
                  </div>
                  <div className="glass-panel-subtle rounded p-2 shadow-sm">
                    <div className="text-xs font-bold text-white">Weather</div>
                  </div>
                </div>
                <p className="text-xs text-gray-200">Your Existing Systems</p>
              </div>

              {/* Arrows */}
              <div className="flex justify-center">
                <div className="flex flex-col items-center">
                  <div className="text-xl text-purple-300">↓</div>
                  <p className="text-xs text-gray-200">APIs & Adapters</p>
                </div>
              </div>

              {/* Stratosphere Layer */}
              <div className="text-center">
                <div className="bg-stratosphere-accent rounded-lg p-2 shadow-lg">
                  <div className="flex items-center justify-center gap-2 text-white">
                    <div className="w-4 h-4 bg-white/20 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">S</span>
                    </div>
                    <span className="font-bold text-sm">Stratosphere Data Layer</span>
                  </div>
                </div>
                <p className="text-xs text-gray-200">Unified Integration Platform</p>
              </div>

              {/* Arrow */}
              <div className="flex justify-center">
                <div className="flex flex-col items-center">
                  <div className="text-xl text-purple-300">↓</div>
                  <p className="text-xs text-gray-200">Real-time Processing</p>
                </div>
              </div>

              {/* Conversational Cockpit */}
              <div className="text-center">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg p-2 shadow-lg">
                  <div className="flex items-center justify-center gap-2 text-white">
                    <span className="text-sm">💬</span>
                    <span className="font-bold text-sm">Conversational Cockpit</span>
                  </div>
                </div>
                <p className="text-xs text-gray-200">Unified Operations Interface</p>
              </div>
            </div>
          </div>

          {/* Demo Notice */}
          <div className="bg-amber-500/20 border border-amber-400/30 rounded p-2">
            <div className="flex items-center gap-2">
              <span className="text-amber-200 text-sm">⚠️</span>
              <p className="text-xs text-amber-100">
                This is a demonstration using simulated data. No real operational systems are connected.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-2 border-t border-white/20">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="btn-stratosphere text-xs h-7 px-3"
            >
              Got it
            </Button>
            <Button
              onClick={() => setIsOpen(false)}
              className="btn-stratosphere-primary text-xs h-7 px-3"
            >
              Start Exploring
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}