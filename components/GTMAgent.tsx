"use client";

import { useState, useEffect } from "react";
import {
  Target,
  Users,
  DollarSign,
  Megaphone,
  Calendar,
  CheckCircle,
  Loader2,
  TrendingUp,
  Shield,
  Lightbulb,
  BarChart
} from "lucide-react";

interface GTMAgentProps {
  productInfo: any;
}

interface GTMStrategy {
  marketAnalysis: string;
  targetSegments: string;
  competitorAnalysis: string;
  positioning: string;
  messaging: string;
  pricingStrategy: string;
  channels: string;
  launchPlan: string;
  metrics: string;
  risks: string;
}

export default function GTMAgent({ productInfo }: GTMAgentProps) {
  const [strategy, setStrategy] = useState<GTMStrategy | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { icon: Target, label: "Market Analysis", key: "marketAnalysis" },
    { icon: Users, label: "Target Segments", key: "targetSegments" },
    { icon: Shield, label: "Competitor Analysis", key: "competitorAnalysis" },
    { icon: Lightbulb, label: "Positioning & Messaging", key: "positioning" },
    { icon: Megaphone, label: "Marketing Messaging", key: "messaging" },
    { icon: DollarSign, label: "Pricing Strategy", key: "pricingStrategy" },
    { icon: TrendingUp, label: "Marketing Channels", key: "channels" },
    { icon: Calendar, label: "Launch Plan", key: "launchPlan" },
    { icon: BarChart, label: "Success Metrics", key: "metrics" },
    { icon: Shield, label: "Risk Assessment", key: "risks" },
  ];

  useEffect(() => {
    generateStrategy();
  }, []);

  const generateStrategy = async () => {
    try {
      const response = await fetch("/api/generate-strategy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productInfo }),
      });

      if (!response.ok) throw new Error("Failed to generate strategy");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedData: any = {};

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") {
                setLoading(false);
                continue;
              }

              try {
                const parsed = JSON.parse(data);
                if (parsed.step !== undefined) {
                  setCurrentStep(parsed.step);
                }
                if (parsed.data) {
                  accumulatedData = { ...accumulatedData, ...parsed.data };
                  setStrategy(accumulatedData);
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Error generating strategy:", error);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Product Summary Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-bold mb-4">Product Overview</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <span className="font-semibold">Name:</span> {productInfo.productName}
          </div>
          <div>
            <span className="font-semibold">Stage:</span> {productInfo.stage}
          </div>
          <div className="md:col-span-2">
            <span className="font-semibold">Target:</span> {productInfo.targetCustomer}
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold mb-4">Strategy Generation Progress</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;

            return (
              <div
                key={index}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg transition-all ${
                  isCompleted
                    ? "bg-green-100 dark:bg-green-900/30"
                    : isCurrent
                    ? "bg-indigo-100 dark:bg-indigo-900/30 animate-pulse"
                    : "bg-gray-100 dark:bg-gray-700"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                ) : isCurrent ? (
                  <Loader2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400 animate-spin" />
                ) : (
                  <Icon className="w-6 h-6 text-gray-400" />
                )}
                <span className="text-xs text-center font-medium">{step.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Strategy Sections */}
      {strategy && (
        <div className="space-y-6">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const content = strategy[step.key as keyof GTMStrategy];

            if (!content) return null;

            return (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 animate-fadeIn"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Icon className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="text-2xl font-bold">{step.label}</h3>
                </div>
                <div className="prose dark:prose-invert max-w-none">
                  <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                    {content}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {loading && !strategy && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin" />
        </div>
      )}
    </div>
  );
}
