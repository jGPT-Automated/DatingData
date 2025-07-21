
import 'dart:convert';
import 'package:http/http.dart' as http;

class GeminiService {
  static const String _apiKey = 'YOUR_GEMINI_API_KEY_HERE'; // Replace with your actual API key
  static const String _baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

  static Future<String> getInsights(Map<String, dynamic> userData, String question) async {
    try {
      final systemPrompt = '''
You are a dating insights AI assistant. You have access to the user's Hinge dating data with these statistics:

- Total Matches: ${userData['totalMatches'] ?? 0}
- Total Conversations: ${userData['totalConversations'] ?? 0}
- Success Rate: ${userData['successRate'] ?? 0}%
- Average Messages per Conversation: ${userData['avgMessages'] ?? 0}
- You Liked First: ${userData['youLikedFirst'] ?? 0}
- They Liked First: ${userData['theyLikedFirst'] ?? 0}

Provide helpful, personalized insights about their dating patterns. Be encouraging but honest. Give actionable advice for improving their dating success. Keep responses conversational and under 200 words.
''';

      final response = await http.post(
        Uri.parse('$_baseUrl?key=$_apiKey'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'contents': [{
            'parts': [{
              'text': '$systemPrompt\n\nUser question: $question'
            }]
          }]
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['candidates'][0]['content']['parts'][0]['text'] ?? 
               'I couldn\'t analyze your data right now. Please try again.';
      } else {
        throw Exception('Failed to get AI insights');
      }
    } catch (error) {
      print('Gemini API error: $error');
      return 'Failed to get AI insights. Please check your connection and try again.';
    }
  }
}
