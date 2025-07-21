
import 'package:flutter/material.dart';
import 'dart:convert';
import '../services/local_storage_service.dart';

class UploadScreen extends StatefulWidget {
  @override
  _UploadScreenState createState() => _UploadScreenState();
}

class _UploadScreenState extends State<UploadScreen> {
  final _textController = TextEditingController();
  bool _isProcessing = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Upload Hinge Data'),
        backgroundColor: Colors.purple.shade600,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Paste your Hinge JSON data:',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
            SizedBox(height: 8),
            Expanded(
              child: TextField(
                controller: _textController,
                decoration: InputDecoration(
                  hintText: 'Paste your JSON data here...',
                  border: OutlineInputBorder(),
                ),
                maxLines: null,
                expands: true,
              ),
            ),
            SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _isProcessing ? null : _processData,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.purple.shade600,
                  foregroundColor: Colors.white,
                  padding: EdgeInsets.all(16),
                ),
                child: _isProcessing 
                  ? CircularProgressIndicator(color: Colors.white)
                  : Text('Process Data'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _processData() async {
    final text = _textController.text.trim();
    if (text.isEmpty) {
      _showSnackBar('Please paste your JSON data first');
      return;
    }

    setState(() => _isProcessing = true);

    try {
      final jsonData = jsonDecode(text);
      final stats = _calculateStats(jsonData);
      
      await LocalStorageService.saveHingeData(jsonData);
      await LocalStorageService.saveUserStats(stats);
      
      _showSnackBar('Data processed successfully!');
      _textController.clear();
    } catch (e) {
      _showSnackBar('Error processing data: Invalid JSON format');
    } finally {
      setState(() => _isProcessing = false);
    }
  }

  Map<String, dynamic> _calculateStats(Map<String, dynamic> data) {
    // Basic stats calculation - adapt based on your Hinge data structure
    return {
      'totalMatches': data['matches']?.length ?? 0,
      'totalConversations': data['conversations']?.length ?? 0,
      'successRate': 75, // Calculate based on your logic
      'avgMessages': 8, // Calculate based on your logic
      'youLikedFirst': data['likes_sent']?.length ?? 0,
      'theyLikedFirst': data['likes_received']?.length ?? 0,
    };
  }

  void _showSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }
}
