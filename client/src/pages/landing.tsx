import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Heart, TrendingUp, Users, Upload, Crown, Star, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-purple-950 dark:via-gray-900 dark:to-pink-950">
      {/* Navigation */}
      <nav className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Heart className="w-8 h-8 text-pink-500" />
              <span className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                Hinge Insights
              </span>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'} 
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
            >
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <Badge className="mb-4 bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300">
            Premium Dating Analytics
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Transform Your
            <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent"> Dating Game</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            Upload your Hinge data and get AI-powered insights to optimize your dating profile, 
            improve conversation skills, and increase your match success rate.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-lg px-8 py-3"
            >
              <Upload className="w-5 h-5 mr-2" />
              Upload Data & Get Free Preview
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-3 border-2 border-pink-200 hover:border-pink-300"
            >
              View Sample Report
            </Button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Why Choose Hinge Insights?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Get actionable insights from your dating data
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <BarChart className="w-12 h-12 text-pink-500 mb-4" />
              <CardTitle>Match Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300">
                Detailed analysis of your match patterns, response rates, and conversation success metrics.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <TrendingUp className="w-12 h-12 text-purple-500 mb-4" />
              <CardTitle>Performance Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300">
                Track your dating progress over time with detailed timeline analysis and improvement suggestions.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <Users className="w-12 h-12 text-blue-500 mb-4" />
              <CardTitle>Conversation Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300">
                AI analysis of your conversation patterns to help you craft better opening messages.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="border-2 border-gray-200 dark:border-gray-700">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Free Preview</CardTitle>
              <div className="text-4xl font-bold">$0</div>
              <p className="text-gray-600 dark:text-gray-300">Get started with basic insights</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-green-500" />
                  <span>Basic match statistics</span>
                </div>
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-green-500" />
                  <span>Conversation overview</span>
                </div>
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-green-500" />
                  <span>Limited data analysis</span>
                </div>
              </div>
              <Button 
                className="w-full" 
                variant="outline"
                onClick={() => window.location.href = '/api/login'}
              >
                Upload Data for Free
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-pink-500 relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-1">
                Most Popular
              </Badge>
            </div>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl flex items-center justify-center gap-2">
                <Crown className="w-6 h-6 text-yellow-500" />
                Premium
              </CardTitle>
              <div className="text-4xl font-bold">$9.99</div>
              <p className="text-gray-600 dark:text-gray-300">per month</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-green-500" />
                  <span>AI-powered insights & recommendations</span>
                </div>
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-green-500" />
                  <span>Advanced conversation analysis</span>
                </div>
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-green-500" />
                  <span>Profile optimization tips</span>
                </div>
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-green-500" />
                  <span>Export reports (PDF/CSV)</span>
                </div>
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-green-500" />
                  <span>Priority support</span>
                </div>
              </div>
              <Button 
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                onClick={() => window.location.href = '/api/login'}
              >
                Start Free Trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-sm text-center text-gray-500">7-day free trial • Cancel anytime</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* How it Works */}
      <div className="bg-gray-50 dark:bg-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Get insights in 3 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-pink-100 dark:bg-pink-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-pink-600 dark:text-pink-400">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Upload Your Data</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Export your Hinge data and upload the JSON file securely to our platform.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Analysis</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Our AI analyzes your patterns, conversations, and match success rates.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Get Insights</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Receive personalized recommendations to improve your dating success.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center space-x-2">
            <Heart className="w-6 h-6 text-pink-500" />
            <span className="text-xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              Hinge Insights
            </span>
          </div>
          <p className="text-center text-gray-600 dark:text-gray-300 mt-4">
            Transform your dating experience with data-driven insights
          </p>
        </div>
      </footer>
    </div>
  );
}