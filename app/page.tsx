"use client";

import { useState } from "react";
import { Rocket, Target, Users, TrendingUp, Zap, Brain } from "lucide-react";
import GTMAgent from "@/components/GTMAgent";
import ProductForm from "@/components/ProductForm";

export default function Home() {
  const [productInfo, setProductInfo] = useState<any>(null);
  const [showAgent, setShowAgent] = useState(false);

  const handleProductSubmit = (data: any) => {
    setProductInfo(data);
    setShowAgent(true);
  };

  const handleReset = () => {
    setProductInfo(null);
    setShowAgent(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Rocket className="w-12 h-12 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              GTM AI Agent
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Your AI-powered Go-To-Market strategist. Get comprehensive market analysis,
            competitive insights, and actionable launch plans for your product.
          </p>
        </header>

        {/* Features Section */}
        {!showAgent && (
          <div className="grid md:grid-cols-3 gap-6 mb-12 max-w-6xl mx-auto">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <Target className="w-10 h-10 text-indigo-600 dark:text-indigo-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Market Analysis</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Deep dive into target markets, customer segments, and market sizing
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <Users className="w-10 h-10 text-purple-600 dark:text-purple-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Competitor Research</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Identify competitors, analyze positioning, and find differentiation opportunities
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <TrendingUp className="w-10 h-10 text-blue-600 dark:text-blue-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Launch Strategy</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Develop channel strategies, pricing models, and comprehensive launch plans
              </p>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {!showAgent ? (
            <ProductForm onSubmit={handleProductSubmit} />
          ) : (
            <>
              <button
                onClick={handleReset}
                className="mb-6 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                ← Start Over
              </button>
              <GTMAgent productInfo={productInfo} />
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 dark:text-gray-400 text-sm">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Brain className="w-5 h-5" />
            <span>Powered by Advanced AI</span>
          </div>
          <p>Helping products reach their full market potential</p>
        </footer>
      </div>
    </main>
  );
}
