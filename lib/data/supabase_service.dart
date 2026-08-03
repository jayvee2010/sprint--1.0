// =============================================================================
// Sprint Venue — Supabase Service
// =============================================================================
// Drop-in replacement for MockData. Wire this up when your Supabase project
// is live and the seed data has been run.
//
// Usage:
//   1. Add supabase_flutter to pubspec.yaml:
//        supabase_flutter: ^2.5.0
//   2. Initialize in main.dart (before runApp):
//        await Supabase.initialize(
//          url: 'https://YOUR_PROJECT.supabase.co',
//          anonKey: 'YOUR_ANON_KEY',
//        );
//   3. Replace `MockData.X` with `SupabaseService.X` throughout the app.
//   4. All method calls are async — use FutureBuilder or similar state mgmt.
// =============================================================================

import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/models.dart';

class SupabaseService {
  SupabaseService._();

  /// Reference to the Supabase client (must be initialized before use).
  static SupabaseClient get _client => Supabase.instance.client;

  /// The venue ID. For multi-venue support, derive from the authenticated
  /// user's user_venues mapping (see migration 00002).
  static const venueId = '00000000-0000-0000-0000-000000000001';

  // ---------------------------------------------------------------------------
  // Courts
  // ---------------------------------------------------------------------------
  static Future<List<Court>> getCourts() async {
    final data = await _client
        .from('courts')
        .select('*, sports(*)')
        .eq('venue_id', venueId)
        .eq('is_active', true)
        .order('sort_order');

    return (data as List).map((row) {
      final sportData = row['sports'] as Map<String, dynamic>?;
      return Court(
        id: row['id'] as String,
        name: row['name'] as String,
        sport: _parseSport(sportData?['name'] as String? ?? ''),
        surface: row['surface'] as String? ?? '',
      );
    }).toList();
  }

  // ---------------------------------------------------------------------------
  // Booking Slots
  // ---------------------------------------------------------------------------
  static Future<List<BookingSlot>> getSlotsForDate(DateTime date) async {
    final dateStr = '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';

    final data = await _client
        .from('booking_slots')
        .select('*')
        .eq('booking_date', dateStr)
        .order('hour');

    return (data as List).map((row) => BookingSlot(
      courtId: row['court_id'] as String,
      hour: row['hour'] as int,
      status: _parseStatus(row['status'] as String? ?? 'available'),
      playerName: row['player_name'] as String?,
      price: (row['price'] as num).toDouble(),
    )).toList();
  }

  // ---------------------------------------------------------------------------
  // Players
  // ---------------------------------------------------------------------------
  static Future<List<VenuePlayer>> getPlayers() async {
    final data = await _client
        .from('players')
        .select('*, favorite_court:courts!favorite_court_id(name), favorite_sport:sports!favorite_sport_id(name, label)')
        .eq('venue_id', venueId)
        .order('total_spend', ascending: false);

    return (data as List).map((row) {
      final courtData = row['favorite_court'] as Map<String, dynamic>?;
      final sportData = row['favorite_sport'] as Map<String, dynamic>?;
      return VenuePlayer(
        id: row['id'] as String,
        name: row['name'] as String,
        phone: row['phone'] as String? ?? '',
        segment: _parseSegment(row['segment'] as String? ?? 'new'),
        totalVisits: row['total_visits'] as int? ?? 0,
        totalSpend: (row['total_spend'] as num?)?.toDouble() ?? 0,
        reliability: (row['reliability'] as num?)?.toDouble() ?? 100,
        lastVisit: row['last_visit'] != null ? DateTime.parse(row['last_visit'] as String) : DateTime.now(),
        favoriteSport: _parseSport(sportData?['name'] as String? ?? ''),
        favoriteCourt: courtData?['name'] as String? ?? '',
        note: row['note'] as String?,
      );
    }).toList();
  }

  // ---------------------------------------------------------------------------
  // Transactions
  // ---------------------------------------------------------------------------
  static Future<List<BookingTransaction>> getTransactions() async {
    final data = await _client
        .from('transactions')
        .select('*')
        .eq('venue_id', venueId)
        .order('transaction_date', ascending: false);

    return (data as List).map((row) => BookingTransaction(
      id: row['id'] as String,
      playerName: row['player_name'] as String,
      courtName: row['court_name'] as String,
      dateTimeString: _formatTxDate(row['transaction_date'] as String),
      amount: (row['amount'] as num).toDouble(),
      paymentMethod: row['payment_method'] as String? ?? 'UPI',
      isPaid: row['is_paid'] as bool? ?? true,
      source: row['source'] as String? ?? 'Offline',
    )).toList();
  }

  // ---------------------------------------------------------------------------
  // Revenue Records
  // ---------------------------------------------------------------------------
  static Future<List<RevenuePoint>> getRevenueWeek() async {
    final data = await _client
        .from('revenue_records')
        .select('*')
        .eq('venue_id', venueId)
        .order('record_date', ascending: true)
        .limit(7);

    return (data as List).map((row) => RevenuePoint(
      label: _dayLabel(row['record_date'] as String),
      revenue: (row['revenue'] as num).toDouble(),
      bookings: row['bookings'] as int? ?? 0,
      utilisation: (row['utilisation'] as num?)?.toDouble() ?? 0,
    )).toList();
  }

  // ---------------------------------------------------------------------------
  // Pricing Suggestions
  // ---------------------------------------------------------------------------
  static Future<List<PricingSuggestion>> getPricingSuggestions() async {
    final data = await _client
        .from('pricing_suggestions')
        .select('*, courts(name)')
        .eq('venue_id', venueId)
        .order('demand', ascending: false);

    return (data as List).map((row) {
      final courtData = row['courts'] as Map<String, dynamic>?;
      return PricingSuggestion(
        courtName: courtData?['name'] as String? ?? '',
        timeRange: row['time_range'] as String,
        currentPrice: (row['current_price'] as num).toDouble(),
        suggestedPrice: (row['suggested_price'] as num).toDouble(),
        demand: (row['demand'] as num).toDouble(),
      );
    }).toList();
  }

  // ---------------------------------------------------------------------------
  // FAQs (for customer website but useful for reference)
  // ---------------------------------------------------------------------------
  static Future<List<Map<String, dynamic>>> getFAQs() async {
    final data = await _client
        .from('faqs')
        .select('question, answer, category')
        .eq('venue_id', venueId)
        .eq('is_published', true)
        .order('sort_order');

    return (data as List).cast<Map<String, dynamic>>();
  }

  // ---------------------------------------------------------------------------
  // Book a slot (uses the atomic create_booking RPC)
  // ---------------------------------------------------------------------------
  static Future<Map<String, dynamic>> createBooking({
    required String playerName,
    required String phone,
    required String courtId,
    required DateTime date,
    required int hour,
    required double price,
    required String source,
    required bool isPaid,
    required String paymentMethod,
    String? email,
  }) async {
    final dateStr = '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';

    final result = await _client.rpc('create_booking', params: {
      'p_venue_id': venueId,
      'p_player_name': playerName,
      'p_player_phone': phone,
      'p_email': email,
      'p_court_id': courtId,
      'p_booking_date': dateStr,
      'p_slot_hour': hour,
      'p_price': price,
      'p_is_paid': isPaid,
      'p_payment_method': paymentMethod,
      'p_source': source,
    });

    // The RPC returns { booking_id, player_id, status, message } or { error }
    return result as Map<String, dynamic>;
  }

  // ---------------------------------------------------------------------------
  // Contact / Q&A submission
  // ---------------------------------------------------------------------------
  static Future<void> submitContactMessage({
    required String name,
    required String email,
    required String message,
    String? phone,
    String? subject,
  }) async {
    await _client.from('contact_messages').insert({
      'venue_id': venueId,
      'name': name,
      'email': email,
      'phone': phone,
      'subject': subject ?? 'General enquiry',
      'message': message,
    });
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  static Sport _parseSport(String name) {
    switch (name.toLowerCase()) {
      case 'football': return Sport.football;
      case 'badminton': return Sport.badminton;
      case 'cricket': return Sport.cricket;
      case 'tennis': return Sport.tennis;
      case 'pickleball': return Sport.pickleball;
      case 'basketball': return Sport.basketball;
      default: return Sport.football;
    }
  }

  static SlotStatus _parseStatus(String status) {
    switch (status) {
      case 'confirmed': return SlotStatus.confirmed;
      case 'pending': return SlotStatus.pending;
      case 'blocked': return SlotStatus.blocked;
      case 'platform': return SlotStatus.platform;
      default: return SlotStatus.available;
    }
  }

  static PlayerSegment _parseSegment(String segment) {
    switch (segment) {
      case 'champion': return PlayerSegment.champion;
      case 'regular': return PlayerSegment.regular;
      case 'at_risk': return PlayerSegment.atRisk;
      case 'new': return PlayerSegment.newPlayer;
      case 'lost': return PlayerSegment.lost;
      default: return PlayerSegment.newPlayer;
    }
  }

  static String _formatTxDate(String iso) {
    final dt = DateTime.parse(iso);
    final now = DateTime.now();
    final diff = now.difference(dt).inDays;

    if (diff == 0) return 'Today, ${_formatHour(dt.hour)}';
    if (diff == 1) return 'Yesterday, ${_formatHour(dt.hour)}';
    return '${dt.day} ${_monthAbbr(dt.month)}, ${_formatHour(dt.hour)}';
  }

  static String _formatHour(int hour) {
    if (hour == 12) return '12:00 PM';
    if (hour == 0 || hour == 24) return '12:00 AM';
    return hour > 12 ? '${hour - 12}:00 PM' : '$hour:00 AM';
  }

  static String _dayLabel(String iso) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    final dt = DateTime.parse(iso);
    return days[dt.weekday % 7];
  }

  static String _monthAbbr(int month) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[month - 1];
  }
}
