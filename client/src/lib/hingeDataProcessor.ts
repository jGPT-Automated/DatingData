export class HingeDataProcessor {
  private matchesData: any[] = [];
  private processedData: any = {};

  loadJsonData(jsonData: any) {
    if (typeof jsonData === 'string') {
      this.matchesData = JSON.parse(jsonData);
    } else {
      this.matchesData = jsonData;
    }
    console.log(`Loaded ${this.matchesData.length} entries`);
    return true;
  }

  parseTimestamp(timestampStr: string | null) {
    if (!timestampStr) return null;
    try {
      if (timestampStr.includes('T')) {
        return new Date(timestampStr.replace('Z', '+00:00'));
      } else {
        return new Date(timestampStr);
      }
    } catch {
      return null;
    }
  }

  isGeneralSystemMessage(messageBody: string) {
    const patterns = [
      "invited you to start the chat",
      "you matched with"
    ];
    return patterns.some(pattern => messageBody.toLowerCase().includes(pattern.toLowerCase()));
  }

  isTheirActionMessage(messageBody: string) {
    const patterns = [
      "liked your",
      "commented on your",
      "sent you a rose",
      "wants to meet you"
    ];
    return patterns.some(pattern => messageBody.toLowerCase().includes(pattern.toLowerCase()));
  }

  assignMessageSenders(entry: any) {
    const chats = entry.chats || [];
    if (!chats.length) return [];

    const sortedChats = chats.sort((a: any, b: any) => {
      const timeA = this.parseTimestamp(a.timestamp) || new Date(0);
      const timeB = this.parseTimestamp(b.timestamp) || new Date(0);
      return timeA.getTime() - timeB.getTime();
    });

    const hasYourLike = entry.like && entry.like.length > 0;
    let lastUserSender = null;

    const enhancedChats = [];
    for (const chat of sortedChats) {
      let sender = 'unknown';
      let isSystem = false;

      if (this.isGeneralSystemMessage(chat.body)) {
        sender = 'system';
        isSystem = true;
      } else if (this.isTheirActionMessage(chat.body)) {
        sender = 'them_action';
        isSystem = true;
      } else {
        if (!lastUserSender) {
          sender = hasYourLike ? 'user' : 'them';
        } else {
          sender = lastUserSender === 'user' ? 'them' : 'user';
        }
        lastUserSender = sender;
      }

      enhancedChats.push({
        body: chat.body,
        timestamp: chat.timestamp,
        sender: sender,
        isSystem: isSystem,
        parsedTimestamp: this.parseTimestamp(chat.timestamp)
      });
    }
    return enhancedChats;
  }

  determineConversationInitiator(entry: any) {
    const enhancedChats = this.assignMessageSenders(entry);
    
    const firstRelevantMessage = enhancedChats.find(chat => !this.isGeneralSystemMessage(chat.body));

    if (!firstRelevantMessage) {
      return "No User Chat";
    }

    if (firstRelevantMessage.sender === 'user') {
      return "You";
    } else if (firstRelevantMessage.sender === 'them' || firstRelevantMessage.sender === 'them_action') {
      return "Them";
    } else {
      return "Unknown";
    }
  }

  determineWhoLikedFirst(entry: any) {
    const hasYourLike = entry.like && entry.like.length > 0;
    const hasMatch = entry.match && entry.match.length > 0;
    
    if (hasYourLike && hasMatch) {
      const yourLikeTime = this.parseTimestamp(entry.like[0].timestamp);
      const matchTime = this.parseTimestamp(entry.match[0].timestamp);
      
      if (yourLikeTime && matchTime) {
        const timeDiff = Math.abs(matchTime.getTime() - yourLikeTime.getTime()) / 1000;
        
        if (timeDiff < 60) {
          return "They Liked First (You Liked Back)";
        } else {
          return "You Liked First";
        }
      }
    } else if (hasMatch && !hasYourLike) {
      return "They Liked First";
    } else if (hasYourLike && !hasMatch) {
      return "You Liked (No Match)";
    } else {
      return "Unknown";
    }
  }

  calculateConversationMetrics(entry: any) {
    const chats = entry.enhancedChats || [];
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
      };
    }

    const sortedChats = chats.sort((a: any, b: any) => {
      const timeA = a.parsedTimestamp || new Date(0);
      const timeB = b.parsedTimestamp || new Date(0);
      return timeA.getTime() - timeB.getTime();
    });

    let userMessages = [];
    let systemMessages = [];
    let questionCount = 0;
    let totalLength = 0;

    for (const chat of sortedChats) {
      if (chat.isSystem) {
        systemMessages.push(chat);
      } else {
        userMessages.push(chat);
        totalLength += chat.body.length;
        questionCount += (chat.body.match(/\?/g) || []).length;
      }
    }

    const firstTimestamp = sortedChats[0].parsedTimestamp;
    const lastTimestamp = sortedChats[sortedChats.length - 1].parsedTimestamp;
    
    let durationHours = 0;
    if (firstTimestamp && lastTimestamp) {
      durationHours = (lastTimestamp.getTime() - firstTimestamp.getTime()) / (1000 * 60 * 60);
    }

    const avgLength = userMessages.length > 0 ? totalLength / userMessages.length : 0;

    return {
      messageCount: chats.length,
      userMessageCount: userMessages.length,
      systemMessageCount: systemMessages.length,
      conversationDurationHours: durationHours,
      avgMessageLength: avgLength,
      questionCount: questionCount,
      firstMessageTimestamp: firstTimestamp,
      lastMessageTimestamp: lastTimestamp
    };
  }

  processAllData() {
    const processedEntries = [];
    
    for (let i = 0; i < this.matchesData.length; i++) {
      const entry = this.matchesData[i];
      
      const processedEntry: any = {
        id: i,
        hasMatch: !!(entry.match && entry.match.length > 0),
        hasLike: !!(entry.like && entry.like.length > 0),
        hasChats: !!(entry.chats && entry.chats.length > 0),
        wasDeleted: !!(entry.block && entry.block.length > 0)
      };

      // Timestamps
      if (processedEntry.hasMatch) {
        processedEntry.matchTimestamp = entry.match[0].timestamp;
        processedEntry.matchDate = this.parseTimestamp(entry.match[0].timestamp);
      }

      if (processedEntry.hasLike) {
        processedEntry.likeTimestamp = entry.like[0].timestamp;
        processedEntry.likeDate = this.parseTimestamp(entry.like[0].timestamp);
        processedEntry.likeComment = entry.like[0].comment;
      }

      if (processedEntry.wasDeleted) {
        processedEntry.blockTimestamp = entry.block[0].timestamp;
        processedEntry.blockDate = this.parseTimestamp(entry.block[0].timestamp);
      }

      // Assign senders to individual messages first
      processedEntry.enhancedChats = this.assignMessageSenders(entry);

      // Enhanced analysis based on assigned senders
      processedEntry.whoLikedFirst = this.determineWhoLikedFirst(entry);
      processedEntry.conversationInitiator = this.determineConversationInitiator(entry);
      
      const conversationMetrics = this.calculateConversationMetrics(processedEntry);
      Object.assign(processedEntry, conversationMetrics);

      processedEntries.push(processedEntry);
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
    };

    this.processedData = {
      entries: processedEntries,
      summaryStats: summaryStats
    };

    return this.processedData;
  }
}
