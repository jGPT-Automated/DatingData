
import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class LocalStorageService {
  static const String _hingeDataKey = 'hinge_data';
  static const String _userStatsKey = 'user_stats';

  static Future<void> saveHingeData(Map<String, dynamic> data) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_hingeDataKey, jsonEncode(data));
  }

  static Future<Map<String, dynamic>?> getHingeData() async {
    final prefs = await SharedPreferences.getInstance();
    final dataString = prefs.getString(_hingeDataKey);
    if (dataString != null) {
      return jsonDecode(dataString);
    }
    return null;
  }

  static Future<void> saveUserStats(Map<String, dynamic> stats) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_userStatsKey, jsonEncode(stats));
  }

  static Future<Map<String, dynamic>?> getUserStats() async {
    final prefs = await SharedPreferences.getInstance();
    final statsString = prefs.getString(_userStatsKey);
    if (statsString != null) {
      return jsonDecode(statsString);
    }
    return null;
  }

  static Future<void> clearAllData() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_hingeDataKey);
    await prefs.remove(_userStatsKey);
  }
}
