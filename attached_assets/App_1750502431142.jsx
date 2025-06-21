import { useState, useEffect, useMemo, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog.jsx'
import { ScrollArea } from '@/components/ui/scroll-area.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Area, AreaChart, Scatter, ScatterChart
} from 'recharts'
import {
  Heart, MessageCircle, Users, TrendingUp, Calendar, Clock, Zap,
  ArrowRight, Filter, Search, Eye, MessageSquare, ThumbsUp, ThumbsDown,
  Expand, ChevronDown, ChevronUp, Upload, FileText, BarChart3, Activity,
  User, Bot, AlertCircle, CheckCircle
} from 'lucide-react'
import './App.css'

// Enhanced data processor class (client-side)
class HingeDataProcessor {
  constructor() {
    this.matchesData = []
    this.processedData = {}
  }

  loadJsonData(jsonData) {
    if (typeof jsonData === 'string') {
      this.matchesData = JSON.parse(jsonData)
    } else {
      this.matchesData = jsonData
    }
    console.log(`Loaded ${this.matchesData.length} entries`)
    return true
  }

  parseTimestamp(timestampStr) {
    if (!timestampStr) return null
    try {
      if (timestampStr.includes('T')) {
        return new Date(timestampStr.replace('Z', '+00:00'))
      } else {
        return new Date(timestampStr)
      }
    } catch {
      return null
    }
  }

  isGeneralSystemMessage(messageBody) {
    const patterns = [
      "invited you to start the chat",
      "you matched with"
    ]
    return patterns.some(pattern => messageBody.toLowerCase().includes(pattern.toLowerCase()))
  }

  isTheirActionMessage(messageBody) {
    const patterns = [
      "liked your",
      "commented on your",
      "sent you a rose",
      "wants to meet you"
    ]
    return patterns.some(pattern => messageBody.toLowerCase().includes(pattern.toLowerCase()))
  }

  assignMessageSenders(entry) {
    const chats = entry.chats || []
    if (!chats.length) return []

    const sortedChats = chats.sort((a, b) => {
      const timeA = this.parseTimestamp(a.timestamp) || new Date(0)
      const timeB = this.parseTimestamp(b.timestamp) || new Date(0)
      return timeA - timeB
    })

    const hasYourLike = entry.like && entry.like.length > 0
    let lastUserSender = null // 'user' or 'them'

    const enhancedChats = []
    for (const chat of sortedChats) {
      let sender = 'unknown'
      let isSystem = false

      if (this.isGeneralSystemMessage(chat.body)) {
        sender = 'system'
        isSystem = true
      } else if (this.isTheirActionMessage(chat.body)) {
        sender = 'them_action' // System message representing their action
        isSystem = true
      } else {
        // This is an actual user message
        if (!lastUserSender) {
          // This is the first user message in the conversation
          sender = hasYourLike ? 'user' : 'them'
        } else {
          // Alternate sender for subsequent user messages
          sender = lastUserSender === 'user' ? 'them' : 'user'
        }
        lastUserSender = sender
      }

      enhancedChats.push({
        body: chat.body,
        timestamp: chat.timestamp,
        sender: sender,
        isSystem: isSystem,
        parsedTimestamp: this.parseTimestamp(chat.timestamp)
      })
    }
    return enhancedChats
  }

  determineConversationInitiator(entry) {
    const enhancedChats = this.assignMessageSenders(entry) // Use the new sender assignment
    
    // Find the first message that is not a general system message
    const firstRelevantMessage = enhancedChats.find(chat => !this.isGeneralSystemMessage(chat.body))

    if (!firstRelevantMessage) {
      return "No User Chat"
    }

    // The sender of the first relevant message determines the initiator
    if (firstRelevantMessage.sender === 'user') {
      return "You"
    } else if (firstRelevantMessage.sender === 'them' || firstRelevantMessage.sender === 'them_action') {
      return "Them"
    } else {
      return "Unknown"
    }
  }

  determineWhoLikedFirst(entry) {
    // If there's a 'like' entry, it means YOU liked them
    // If there's no 'like' entry but there's a match, it means THEY liked you first
    const hasYourLike = entry.like && entry.like.length > 0
    const hasMatch = entry.match && entry.match.length > 0
    
    if (hasYourLike && hasMatch) {
      const yourLikeTime = this.parseTimestamp(entry.like[0].timestamp)
      const matchTime = this.parseTimestamp(entry.match[0].timestamp)
      
      // If your like timestamp is very close to match timestamp (within 1 minute), 
      // it likely means they liked you first and you liked back immediately
      const timeDiff = Math.abs(matchTime - yourLikeTime) / 1000 // seconds
      
      if (timeDiff < 60) {
        return "They Liked First (You Liked Back)"
      } else {
        return "You Liked First"
      }
    } else if (hasMatch && !hasYourLike) {
      return "They Liked First"
    } else if (hasYourLike && !hasMatch) {
      return "You Liked (No Match)"
    } else {
      return "Unknown"
    }
  }

  calculateConversationMetrics(entry) {
    const chats = entry.enhancedChats || [] // Use enhanced chats for metrics
    if (!chats.length) {
      return {
        messageCount: 0,
        userMessageCount: 0,
        systemMessageCount: 0,
        conversationDurationHours: 0,
        avgMessageLength: 0,
        questionCount: 0,
        firstMessageTimestamp: null,
        lastMessageTimestamp: null
      }
    }

    const sortedChats = chats.sort((a, b) => {
      const timeA = a.parsedTimestamp || new Date(0)
      const timeB = b.parsedTimestamp || new Date(0)
      return timeA - timeB
    })

    let userMessages = []
    let systemMessages = []
    let questionCount = 0
    let totalLength = 0

    for (const chat of sortedChats) {
      if (chat.isSystem) {
        systemMessages.push(chat)
      } else {
        userMessages.push(chat)
        totalLength += chat.body.length
        questionCount += (chat.body.match(/\?/g) || []).length
      }
    }

    const firstTimestamp = sortedChats[0].parsedTimestamp
    const lastTimestamp = sortedChats[sortedChats.length - 1].parsedTimestamp
    
    let durationHours = 0
    if (firstTimestamp && lastTimestamp) {
      durationHours = (lastTimestamp - firstTimestamp) / (1000 * 60 * 60)
    }

    const avgLength = userMessages.length > 0 ? totalLength / userMessages.length : 0

    return {
      messageCount: chats.length,
      userMessageCount: userMessages.length,
      systemMessageCount: systemMessages.length,
      conversationDurationHours: durationHours,
      avgMessageLength: avgLength,
      questionCount: questionCount,
      firstMessageTimestamp: firstTimestamp,
      lastMessageTimestamp: lastTimestamp
    }
  }

  processAllData() {
    const processedEntries = []
    
    for (let i = 0; i < this.matchesData.length; i++) {
      const entry = this.matchesData[i]
      
      const processedEntry = {
        id: i,
        hasMatch: !!(entry.match && entry.match.length > 0),
        hasLike: !!(entry.like && entry.like.length > 0),
        hasChats: !!(entry.chats && entry.chats.length > 0),
        wasDeleted: !!(entry.block && entry.block.length > 0)
      }

      // Timestamps
      if (processedEntry.hasMatch) {
        processedEntry.matchTimestamp = entry.match[0].timestamp
        processedEntry.matchDate = this.parseTimestamp(entry.match[0].timestamp)
      }

      if (processedEntry.hasLike) {
        processedEntry.likeTimestamp = entry.like[0].timestamp
        processedEntry.likeDate = this.parseTimestamp(entry.like[0].timestamp)
        processedEntry.likeComment = entry.like[0].comment
      }

      if (processedEntry.wasDeleted) {
        processedEntry.blockTimestamp = entry.block[0].timestamp
        processedEntry.blockDate = this.parseTimestamp(entry.block[0].timestamp)
      }

      // Assign senders to individual messages first
      processedEntry.enhancedChats = this.assignMessageSenders(entry)

      // Enhanced analysis based on assigned senders
      processedEntry.whoLikedFirst = this.determineWhoLikedFirst(entry)
      processedEntry.conversationInitiator = this.determineConversationInitiator(entry)
      
      const conversationMetrics = this.calculateConversationMetrics(processedEntry) // Pass processedEntry with enhancedChats
      Object.assign(processedEntry, conversationMetrics)

      processedEntries.push(processedEntry)
    }

    // Summary statistics
    const summaryStats = {
      totalEntries: processedEntries.length,
      totalMatches: processedEntries.filter(e => e.hasMatch).length,
      totalLikes: processedEntries.filter(e => e.hasLike).length,
      totalConversations: processedEntries.filter(e => e.hasChats).length,
      totalBlocks: processedEntries.filter(e => e.wasDeleted).length,
      totalUserMessages: processedEntries.reduce((sum, e) => sum + e.userMessageCount, 0),
      avgMessagesPerConversation: processedEntries.filter(e => e.hasChats).length > 0 
        ? processedEntries.filter(e => e.hasChats).reduce((sum, e) => sum + e.userMessageCount, 0) / processedEntries.filter(e => e.hasChats).length 
        : 0,
      likeToMatchRate: processedEntries.filter(e => e.hasLike).length > 0 
        ? (processedEntries.filter(e => e.hasMatch).length / processedEntries.filter(e => e.hasLike).length) * 100 
        : 0,
      matchToChatRate: processedEntries.filter(e => e.hasMatch).length > 0 
        ? (processedEntries.filter(e => e.hasChats).length / processedEntries.filter(e => e.hasMatch).length) * 100 
        : 0
    }

    // Who liked first breakdown (only for matches)
    const matchedEntries = processedEntries.filter(e => e.hasMatch)
    const whoLikedFirstBreakdown = {}
    matchedEntries.forEach(e => {
      whoLikedFirstBreakdown[e.whoLikedFirst] = (whoLikedFirstBreakdown[e.whoLikedFirst] || 0) + 1
    })

    // Conversation initiator breakdown (only for conversations)
    const conversationEntries = processedEntries.filter(e => e.hasChats)
    const conversationInitiatorBreakdown = {}
    conversationEntries.forEach(e => {
      conversationInitiatorBreakdown[e.conversationInitiator] = (conversationInitiatorBreakdown[e.conversationInitiator] || 0) + 1
    })

    // Cross-analysis: Like initiation vs Conversation initiation
    const crossAnalysis = {
      youLikedFirst_youMessaged: 0,
      youLikedFirst_theyMessaged: 0,
      theyLikedFirst_youMessaged: 0,
      theyLikedFirst_theyMessaged: 0
    }

    conversationEntries.forEach(e => {
      const likedFirst = e.whoLikedFirst.includes("You") ? "you" : "they"
      const messagedFirst = e.conversationInitiator === "You" ? "you" : "they"
      
      if (likedFirst === "you" && messagedFirst === "you") {
        crossAnalysis.youLikedFirst_youMessaged++
      } else if (likedFirst === "you" && messagedFirst === "they") {
        crossAnalysis.youLikedFirst_theyMessaged++
      } else if (likedFirst === "they" && messagedFirst === "you") {
        crossAnalysis.theyLikedFirst_youMessaged++
      } else if (likedFirst === "they" && messagedFirst === "they") {
        crossAnalysis.theyLikedFirst_theyMessaged++
      }
    })

    this.processedData = {
      entries: processedEntries,
      summaryStats: summaryStats,
      whoLikedFirstBreakdown: whoLikedFirstBreakdown,
      conversationInitiatorBreakdown: conversationInitiatorBreakdown,
      crossAnalysis: crossAnalysis
    }

    return this.processedData
  }
}

function App() {
  const [jsonData, setJsonData] = useState(null)
  const [processedData, setProcessedData] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const [selectedMetric, setSelectedMetric] = useState(null)
  const [conversationFilter, setConversationFilter] = useState('all')
  const [expandedConversations, setExpandedConversations] = useState(new Set())
  const [uploadProgress, setUploadProgress] = useState(0)

  const processor = useMemo(() => new HingeDataProcessor(), [])

  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setIsProcessing(true)
    setError(null)
    setUploadProgress(0)

    try {
      const text = await file.text()
      setUploadProgress(50)
      
      const data = JSON.parse(text)
      setUploadProgress(75)
      
      processor.loadJsonData(data)
      const processed = processor.processAllData()
      
      setJsonData(data)
      setProcessedData(processed)
      setUploadProgress(100)
      
      setTimeout(() => setUploadProgress(0), 1000)
    } catch (err) {
      setError(`Error processing file: ${err.message}`)
    } finally {
      setIsProcessing(false)
    }
  }, [processor])

  const metrics = useMemo(() => {
    if (!processedData) return null
    return processedData.summaryStats
  }, [processedData])

  const conversationData = useMemo(() => {
    if (!processedData) return []
    return processedData.entries.filter(e => e.hasChats)
  }, [processedData])

  const filteredConversations = useMemo(() => {
    if (conversationFilter === 'all') return conversationData
    
    const filterMap = {
      'one': (conv) => conv.userMessageCount === 1,
      'short': (conv) => conv.userMessageCount >= 2 && conv.userMessageCount <= 3,
      'medium': (conv) => conv.userMessageCount >= 4 && conv.userMessageCount <= 10,
      'long': (conv) => conv.userMessageCount > 10
    }
    
    return conversationData.filter(filterMap[conversationFilter] || (() => true))
  }, [conversationData, conversationFilter])

  const toggleConversationExpansion = (convId) => {
    const newExpanded = new Set(expandedConversations)
    if (newExpanded.has(convId)) {
      newExpanded.delete(convId)
    } else {
      newExpanded.add(convId)
    }
    setExpandedConversations(newExpanded)
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Unknown time'
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getMessageBubbleStyle = (sender) => {
    if (sender === 'user') {
      return 'bg-blue-500 text-white ml-auto max-w-[80%] rounded-lg rounded-br-sm'
    } else if (sender === 'them' || sender === 'them_action') {
      return 'bg-gray-200 text-gray-800 mr-auto max-w-[80%] rounded-lg rounded-bl-sm'
    } else if (sender === 'system') {
      return 'bg-transparent text-gray-500 text-center w-full'
    } else {
      return ''
    }
  }

  const getSenderIcon = (sender) => {
    if (sender === 'user') {
      return <User className="h-4 w-4 text-blue-500" />
    } else if (sender === 'them' || sender === 'them_action') {
      return <Users className="h-4 w-4 text-gray-500" />
    } else if (sender === 'system') {
      return <Bot className="h-4 w-4 text-gray-400" />
    } else {
      return null
    }
  }

  if (!processedData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-2">
              <Heart className="h-8 w-8 text-pink-500" />
              Hinge Dating Analytics
            </h1>
            <p className="text-gray-600">Upload your Hinge data to get started</p>
            <Badge variant="outline" className="text-xs">v3.3 • Corrected Initiation & Message Bubbles</Badge>
          </div>

          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Your Hinge Data
              </CardTitle>
              <CardDescription>
                Upload your matches.json file from your Hinge data export to analyze your dating journey
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <Label htmlFor="file-upload" className="cursor-pointer">
                  <span className="text-lg font-medium text-gray-700">
                    Choose your matches.json file
                  </span>
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </Label>
                <p className="text-sm text-gray-500 mt-2">
                  Supports large JSON files with automatic processing
                </p>
              </div>

              {uploadProgress > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Processing...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}

              {isProcessing && (
                <Alert>
                  <Activity className="h-4 w-4" />
                  <AlertDescription>
                    Processing your data... This may take a moment for large files.
                  </AlertDescription>
                </Alert>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="text-sm text-gray-600 space-y-2">
                <p><strong>How to get your data:</strong></p>
                <ol className="list-decimal list-inside space-y-1 ml-4">
                  <li>Go to Hinge Settings → Account → Download My Data</li>
                  <li>Wait for the email with your data export</li>
                  <li>Extract the ZIP file and find matches.json</li>
                  <li>Upload that file here</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-2">
            <Heart className="h-8 w-8 text-pink-500" />
            Hinge Dating Analytics
          </h1>
          <p className="text-gray-600">Your dating journey visualized • {metrics.totalEntries.toLocaleString()} total interactions</p>
          <div className="flex items-center justify-center gap-4">
            <Badge variant="outline" className="text-xs">v3.3 • Corrected Initiation & Message Bubbles</Badge>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => window.location.reload()}
              className="text-xs"
            >
              <Upload className="h-3 w-3 mr-1" />
              Upload New File
            </Button>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-r from-pink-500 to-rose-500 text-white cursor-pointer hover:scale-105 transition-transform"
                onClick={() => setSelectedMetric('matches')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Total Matches
                <ArrowRight className="h-3 w-3 ml-auto" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalMatches.toLocaleString()}</div>
              <p className="text-xs opacity-90">Click to explore matches</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white cursor-pointer hover:scale-105 transition-transform"
                onClick={() => setSelectedMetric('conversations')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Conversations
                <ArrowRight className="h-3 w-3 ml-auto" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalConversations}</div>
              <p className="text-xs opacity-90">Click for conversation analysis</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Success Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.likeToMatchRate.toFixed(1)}%</div>
              <p className="text-xs opacity-90">Likes to matches</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Avg Messages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.avgMessagesPerConversation.toFixed(1)}</div>
              <p className="text-xs opacity-90">Per conversation</p>
            </CardContent>
          </Card>
        </div>

        {/* Conversation Deep Dive Modal */}
        {selectedMetric === 'conversations' && (
          <Dialog open={!!selectedMetric} onOpenChange={() => setSelectedMetric(null)}>
            <DialogContent className="max-w-6xl max-h-[90vh]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Conversation Deep Dive
                </DialogTitle>
                <DialogDescription>
                  Detailed analysis of your {metrics.totalConversations} conversations with enhanced message visualization
                </DialogDescription>
              </DialogHeader>
              
              <ScrollArea className="h-[70vh]">
                <div className="space-y-6">
                  {/* Conversation Filters */}
                  <div className="flex gap-2 flex-wrap">
                    <Button 
                      variant={conversationFilter === 'all' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setConversationFilter('all')}
                    >
                      All ({conversationData.length})
                    </Button>
                    <Button 
                      variant={conversationFilter === 'one' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setConversationFilter('one')}
                    >
                      One Message ({conversationData.filter(c => c.userMessageCount === 1).length})
                    </Button>
                    <Button 
                      variant={conversationFilter === 'short' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setConversationFilter('short')}
                    >
                      Short (2-3) ({conversationData.filter(c => c.userMessageCount >= 2 && c.userMessageCount <= 3).length})
                    </Button>
                    <Button 
                      variant={conversationFilter === 'medium' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setConversationFilter('medium')}
                    >
                      Medium (4-10) ({conversationData.filter(c => c.userMessageCount >= 4 && c.userMessageCount <= 10).length})
                    </Button>
                    <Button 
                      variant={conversationFilter === 'long' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setConversationFilter('long')}
                    >
                      Long (10+) ({conversationData.filter(c => c.userMessageCount > 10).length})
                    </Button>
                  </div>

                  {/* Conversation List with Enhanced Message Bubbles */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">
                      {conversationFilter === 'all' ? 'All Conversations' : `Filtered Conversations`}
                      ({filteredConversations.length})
                    </h3>
                    
                    <div className="grid gap-4">
                      {filteredConversations.slice(0, 50).map((conv, idx) => {
                        const isExpanded = expandedConversations.has(conv.id)
                        const chats = conv.enhancedChats || []
                        const displayChats = isExpanded ? chats : chats.slice(0, 2)
                        
                        return (
                          <Card key={idx} className="p-4">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex gap-2">
                                <Badge variant="outline">{conv.conversationInitiator}</Badge>
                                {conv.wasDeleted && <Badge variant="destructive">Deleted</Badge>}
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="text-sm text-gray-500">
                                  {conv.userMessageCount} messages • {conv.conversationDurationHours.toFixed(1)}h duration
                                </div>
                                {chats.length > 2 && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => toggleConversationExpansion(conv.id)}
                                    className="p-1 h-auto"
                                  >
                                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                  </Button>
                                )}
                              </div>
                            </div>
                            
                            {/* Enhanced Message Bubbles */}
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                              {displayChats.map((msg, msgIdx) => (
                                <div key={msgIdx} className="flex items-start gap-2">
                                  <div className="flex-shrink-0 mt-1">
                                    {getSenderIcon(msg.sender)}
                                  </div>
                                  <div className={`p-3 ${getMessageBubbleStyle(msg.sender)}`}>
                                    {!msg.isSystem && (
                                      <div className="text-xs opacity-70 mb-1">
                                        {msg.sender === 'user' ? 'You' : 'Them'} • {formatTimestamp(msg.parsedTimestamp)}
                                      </div>
                                    )}
                                    {msg.isSystem && (
                                      <div className="text-xs text-center text-gray-500 mb-1">
                                        {formatTimestamp(msg.parsedTimestamp)}
                                      </div>
                                    )}
                                    <div className="leading-relaxed">
                                      {msg.body}
                                    </div>
                                  </div>
                                </div>
                              ))}
                              
                              {chats.length > 2 && !isExpanded && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => toggleConversationExpansion(conv.id)}
                                  className="w-full mt-2"
                                >
                                  <Expand className="h-4 w-4 mr-2" />
                                  Show all {chats.length} messages
                                </Button>
                              )}
                            </div>
                            
                            <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center text-xs text-gray-500">
                              <div>
                                Questions: {conv.questionCount} • Avg length: {conv.avgMessageLength.toFixed(0)} chars
                              </div>
                              <div>
                                {conv.conversationInitiator}
                              </div>
                            </div>
                          </Card>
                        )
                      })}
                      
                      {filteredConversations.length > 50 && (
                        <div className="text-center text-gray-500 text-sm">
                          Showing first 50 of {filteredConversations.length} conversations
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        )}

        {/* Enhanced Analytics Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="initiation">Initiation</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Enhanced Success Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Success Metrics</CardTitle>
                  <CardDescription>Your dating funnel performance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Like → Match Rate</span>
                      <span className="text-sm font-bold">{metrics.likeToMatchRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={metrics.likeToMatchRate} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Match → Chat Rate</span>
                      <span className="text-sm font-bold">{metrics.matchToChatRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={metrics.matchToChatRate} className="h-2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-600">{metrics.totalUserMessages}</div>
                      <div className="text-xs text-gray-600">Total Messages Sent</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-red-600">{metrics.totalBlocks}</div>
                      <div className="text-xs text-gray-600">Deleted/Removed</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Who Starts Conversations */}
              <Card>
                <CardHeader>
                  <CardTitle>Who Starts Conversations</CardTitle>
                  <CardDescription>Based on enhanced message analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={Object.entries(processedData.conversationInitiatorBreakdown).map(([key, value]) => ({
                          name: key,
                          value: value,
                          fill: key === 'You' ? '#3B82F6' : '#EF4444'
                        }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        dataKey="value"
                      />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="initiation" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Who Liked First */}
              <Card>
                <CardHeader>
                  <CardTitle>Who Liked First</CardTitle>
                  <CardDescription>Analysis of initial like patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={Object.entries(processedData.whoLikedFirstBreakdown).map(([key, value]) => ({
                          name: key,
                          value: value,
                          fill: key.includes('You') ? '#3B82F6' : '#EF4444'
                        }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name.replace('You Liked First', 'You').replace('They Liked First', 'Them')} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        dataKey="value"
                      />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Cross Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Like vs Message Initiation</CardTitle>
                  <CardDescription>Who liked first vs who messaged first</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-lg font-bold text-blue-600">{processedData.crossAnalysis.youLikedFirst_youMessaged}</div>
                        <div className="text-xs text-gray-600">You Liked → You Messaged</div>
                      </div>
                      <div className="text-center p-3 bg-red-50 rounded-lg">
                        <div className="text-lg font-bold text-red-600">{processedData.crossAnalysis.youLikedFirst_theyMessaged}</div>
                        <div className="text-xs text-gray-600">You Liked → They Messaged</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-lg font-bold text-green-600">{processedData.crossAnalysis.theyLikedFirst_youMessaged}</div>
                        <div className="text-xs text-gray-600">They Liked → You Messaged</div>
                      </div>
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <div className="text-lg font-bold text-purple-600">{processedData.crossAnalysis.theyLikedFirst_theyMessaged}</div>
                        <div className="text-xs text-gray-600">They Liked → They Messaged</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Coming Soon: Deep Insights</CardTitle>
                <CardDescription>Opening line analysis and success patterns</CardDescription>
                </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4" />
                  <p>Advanced insights coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="patterns" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Coming Soon: Behavioral Patterns</CardTitle>
                <CardDescription>Activity heatmaps and usage patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Activity className="h-12 w-12 mx-auto mb-4" />
                  <p>Pattern analysis coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 py-4">
          <p>Enhanced Dashboard with Like/Chat Initiation Analysis • Built with React, Tailwind CSS, and Recharts</p>
        </div>
      </div>
    </div>
  )
}

export default App

