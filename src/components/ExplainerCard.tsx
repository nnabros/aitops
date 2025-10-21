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
      ? "fixed top-16 right-4 z-50 h-10 w-10 p-0 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg"
      : "h-8 w-8 p-0 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-sm";
    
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
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-white dark:bg-gray-900 border-2 border-blue-200 dark:border-blue-800 shadow-2xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-blue-900 dark:text-blue-100 flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                S
              </div>
              What Stratosphere Enables
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 p-0 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Key Benefits */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-green-600 dark:text-green-400 text-sm font-bold">✓</span>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  Unify flight, crew, tail, and maintenance data into one decision surface
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-600 dark:text-blue-400 text-sm font-bold">✓</span>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  Integrate with your sources via adapters or APIs
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-purple-600 dark:text-purple-400 text-sm font-bold">✓</span>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  Compose custom workflows (chat + visuals) for your ops
                </p>
              </div>
            </div>
          </div>

          {/* Integration Diagram */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3 text-center text-sm">
              Integration Architecture
            </h4>
            
            <div className="space-y-3">
              {/* Source Systems */}
              <div className="text-center">
                <div className="flex justify-center items-center gap-2 mb-2">
                  <div className="bg-white dark:bg-gray-700 rounded p-2 shadow-sm border">
                    <div className="text-xs font-bold text-gray-700 dark:text-gray-300">FIDS</div>
                  </div>
                  <div className="bg-white dark:bg-gray-700 rounded p-2 shadow-sm border">
                    <div className="text-xs font-bold text-gray-700 dark:text-gray-300">Crew</div>
                  </div>
                  <div className="bg-white dark:bg-gray-700 rounded p-2 shadow-sm border">
                    <div className="text-xs font-bold text-gray-700 dark:text-gray-300">Maint</div>
                  </div>
                  <div className="bg-white dark:bg-gray-700 rounded p-2 shadow-sm border">
                    <div className="text-xs font-bold text-gray-700 dark:text-gray-300">Weather</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Your Existing Systems</p>
              </div>

              {/* Arrows */}
              <div className="flex justify-center">
                <div className="flex flex-col items-center">
                  <div className="text-2xl text-blue-600 dark:text-blue-400">↓</div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">APIs & Adapters</p>
                </div>
              </div>

              {/* Stratosphere Layer */}
              <div className="text-center">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-3 shadow-lg">
                  <div className="flex items-center justify-center gap-2 text-white">
                    <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">S</span>
                    </div>
                    <span className="font-bold text-sm">Stratosphere Data Layer</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Unified Integration Platform</p>
              </div>

              {/* Arrow */}
              <div className="flex justify-center">
                <div className="flex flex-col items-center">
                  <div className="text-2xl text-blue-600 dark:text-blue-400">↓</div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Real-time Processing</p>
                </div>
              </div>

              {/* Conversational Cockpit */}
              <div className="text-center">
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg p-3 shadow-lg">
                  <div className="flex items-center justify-center gap-2 text-white">
                    <span className="text-sm">💬</span>
                    <span className="font-bold text-sm">Conversational Cockpit</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Unified Operations Interface</p>
              </div>
            </div>
          </div>

          {/* Demo Notice */}
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <span className="text-amber-600 dark:text-amber-400 text-sm">⚠️</span>
              <p className="text-xs text-amber-800 dark:text-amber-200 font-medium">
                This is a demonstration using simulated data. No real operational systems are connected.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="text-sm"
            >
              Got it
            </Button>
            <Button
              onClick={() => setIsOpen(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm"
            >
              Start Exploring
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
