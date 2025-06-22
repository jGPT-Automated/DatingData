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

  processAllData() {
    const results = {
      totalMatches: 0,
      totalConversations: 0,
      totalLikes: 0,
      successRate: 0,
      averageMessagesPerConversation: 0,
      youLikedFirst: 0,
      theyLikedFirst: 0,
      conversations: [] as any[]
    };

    let totalMessages = 0;
    let conversationsWithMessages = 0;
    let youInitiated = 0;
    let theyInitiated = 0;

    for (const entry of this.matchesData) {
      // Count matches
      if (entry.match && entry.match.length > 0) {
        results.totalMatches++;
      }

      // Count likes
      if (entry.like && entry.like.length > 0) {
        results.totalLikes++;
      }

      // Process conversations
      if (entry.chats && entry.chats.length > 0) {
        results.totalConversations++;
        conversationsWithMessages++;

        const messages = entry.chats.map((chat: any, index: number) => ({
          id: index,
          body: chat.body || '',
          timestamp: chat.timestamp || '',
          sender: this.determineSender(chat, entry),
          parsedTimestamp: this.parseTimestamp(chat.timestamp)
        }));

        totalMessages += messages.length;

        // Determine who liked first
        const likeAnalysis = this.analyzeInitiation(entry);
        if (likeAnalysis === 'you') {
          youInitiated++;
        } else if (likeAnalysis === 'them') {
          theyInitiated++;
        }

        // Create conversation object
        const conversation = {
          matchName: this.extractMatchName(entry),
          messages: messages,
          messageCount: messages.length,
          duration: this.calculateDuration(messages),
          lastMessage: messages[messages.length - 1]?.body || '',
          lastMessageDate: this.formatDate(messages[messages.length - 1]?.parsedTimestamp),
          initiatedBy: this.determineConversationInitiator(messages)
        };

        results.conversations.push(conversation);
      }
    }

    // Calculate metrics
    results.averageMessagesPerConversation = conversationsWithMessages > 0 
      ? totalMessages / conversationsWithMessages 
      : 0;

    results.successRate = results.totalLikes > 0 
      ? (results.totalMatches / results.totalLikes) * 100 
      : 0;

    results.youLikedFirst = youInitiated;
    results.theyLikedFirst = theyInitiated;

    // Sort conversations by message count (most active first)
    results.conversations.sort((a, b) => b.messageCount - a.messageCount);

    return results;
  }

  private determineSender(chat: any, entry: any): string {
    // Simple heuristic: if the message contains certain patterns, it's likely from the system or them
    const body = chat.body?.toLowerCase() || '';
    
    if (body.includes('liked your') || body.includes('commented on') || body.includes('sent you a rose')) {
      return 'System';
    }
    
    // For now, alternate between 'You' and them based on message index
    // This is a simplified approach - in real implementation, you'd need more sophisticated logic
    const chatIndex = entry.chats?.indexOf(chat) || 0;
    return chatIndex % 2 === 0 ? 'You' : 'Them';
  }

  private analyzeInitiation(entry: any): string {
    const hasYourLike = entry.like && entry.like.length > 0;
    const hasMatch = entry.match && entry.match.length > 0;
    
    if (hasYourLike && hasMatch) {
      const yourLikeTime = this.parseTimestamp(entry.like[0]?.timestamp);
      const matchTime = this.parseTimestamp(entry.match[0]?.timestamp);
      
      if (yourLikeTime && matchTime) {
        const timeDiff = Math.abs(matchTime.getTime() - yourLikeTime.getTime()) / 1000;
        return timeDiff < 60 ? 'them' : 'you';
      }
    } else if (hasMatch && !hasYourLike) {
      return 'them';
    } else if (hasYourLike && !hasMatch) {
      return 'you';
    }
    
    return 'unknown';
  }

  private extractMatchName(entry: any): string {
    // Try to extract name from various possible fields
    if (entry.match && entry.match[0] && entry.match[0].name) {
      return entry.match[0].name;
    }
    if (entry.like && entry.like[0] && entry.like[0].name) {
      return entry.like[0].name;
    }
    // Fallback to extracting from chat messages
    const firstChat = entry.chats?.[0];
    if (firstChat && firstChat.body) {
      const nameMatch = firstChat.body.match(/with (\w+)/);
      if (nameMatch) {
        return nameMatch[1];
      }
    }
    return 'Unknown Match';
  }

  private calculateDuration(messages: any[]): string {
    if (messages.length < 2) return '0.0h';
    
    const first = messages[0]?.parsedTimestamp;
    const last = messages[messages.length - 1]?.parsedTimestamp;
    
    if (!first || !last) return '0.0h';
    
    const diffMs = Math.abs(last.getTime() - first.getTime());
    const diffHours = diffMs / (1000 * 60 * 60);
    
    if (diffHours < 1) {
      return `${Math.round(diffMs / (1000 * 60))}m`;
    }
    
    return `${diffHours.toFixed(1)}h`;
  }

  private formatDate(date: Date | null): string {
    if (!date) return 'No date';
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString();
  }

  private determineConversationInitiator(messages: any[]): string {
    const firstNonSystemMessage = messages.find(msg => msg.sender !== 'System');
    return firstNonSystemMessage?.sender || 'Unknown';
  }
}