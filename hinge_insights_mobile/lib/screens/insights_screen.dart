
import 'package:flutter/material.dart';
import '../services/local_storage_service.dart';
import '../services/gemini_service.dart';

class InsightsScreen extends StatefulWidget {
  @override
  _InsightsScreenState createState() => _InsightsScreenState();
}

class _InsightsScreenState extends State<InsightsScreen> {
  final _questionController = TextEditingController();
  String _response = '';
  bool _isLoading = false;
  Map<String, dynamic>? _userStats;

  @override
  void initState() {
    super.initState();
    _loadUserStats();
  }

  Future<void> _loadUserStats() async {
    final stats = await LocalStorageService.getUserStats();
    setState(() => _userStats = stats);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('AI Insights'),
        backgroundColor: Colors.purple.shade600,
        foregroundColor: Colors.white,
      ),
      body: _userStats == null 
        ? Center(
            child: Text(
              'Upload your data first to get AI insights',
              style: TextStyle(fontSize: 16, color: Colors.grey),
            ),
          )
        : Padding(
            padding: EdgeInsets.all(16),
            child: Column(
              children: [
                TextField(
                  controller: _questionController,
                  decoration: InputDecoration(
                    hintText: 'Ask about your dating patterns...',
                    border: OutlineInputBorder(),
                    suffixIcon: IconButton(
                      icon: Icon(Icons.send),
                      onPressed: _isLoading ? null : _askQuestion,
                    ),
                  ),
                  onSubmitted: (_) => _askQuestion(),
                ),
                SizedBox(height: 16),
                Expanded(
                  child: Container(
                    width: double.infinity,
                    padding: EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.grey.shade100,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: _isLoading
                        ? Center(child: CircularProgressIndicator())
                        : _response.isEmpty
                            ? Text(
                                'Ask me anything about your dating patterns!\n\nTry questions like:\n• "What can I improve about my profile?"\n• "Why aren\'t my conversations converting?"\n• "What\'s my success rate telling me?"',
                                style: TextStyle(color: Colors.grey.shade600),
                              )
                            : SingleChildScrollView(
                                child: Text(
                                  _response,
                                  style: TextStyle(fontSize: 16),
                                ),
                              ),
                  ),
                ),
              ],
            ),
          ),
    );
  }

  Future<void> _askQuestion() async {
    final question = _questionController.text.trim();
    if (question.isEmpty || _userStats == null) return;

    setState(() {
      _isLoading = true;
      _response = '';
    });

    try {
      final response = await GeminiService.getInsights(_userStats!, question);
      setState(() => _response = response);
    } catch (e) {
      setState(() => _response = 'Error getting insights. Please try again.');
    } finally {
      setState(() => _isLoading = false);
      _questionController.clear();
    }
  }
}
