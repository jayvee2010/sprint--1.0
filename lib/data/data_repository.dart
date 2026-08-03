// =============================================================================
// Sprint Venue — Data Repository
// =============================================================================
// A sync bridge between MockData (in-memory demo data) and SupabaseService
// (persistent cloud storage). Screens read from this repository instead of
// MockData directly. The repository tries Supabase first on startup and falls
// back to MockData if Supabase isn't configured.
//
// Write operations update local state immediately (for UI responsiveness) and
// also fire the corresponding Supabase RPC in the background.
// =============================================================================

import 'package:flutter/foundation.dart';
import '../models/models.dart';
import 'supabase_service.dart';
import 'mock_data.dart';

/// Central data repository that merges MockData (in-memory) with Supabase
/// (persistent backend). Screens should import this instead of mock_data.dart.
class DataRepository {
  DataRepository._();

  // ---------------------------------------------------------------------------
  // Internal mutable state
  // ---------------------------------------------------------------------------
  static List<Court> _courts = [];
  static List<BookingSlot> _slots = [];
  static List<BookingTransaction> _transactions = [];
  static List<VenuePlayer> _players = [];
  static List<RevenuePoint> _revenueWeek = [];
  static List<PricingSuggestion> _pricingSuggestions = [];
  static List<UpcomingBooking> _upcomingBookings = [];

  static bool _useSupabase = false;
  static bool _initialized = false;

  // ---------------------------------------------------------------------------
  // Constants (mirrors MockData)
  // ---------------------------------------------------------------------------
  static const openHour = 6;
  static const closeHour = 23;
  static const venueName = 'Greenfield Sports Arena';
  static const venueLocation = 'Kharadi, Pune';

  // ---------------------------------------------------------------------------
  // Initialisation — call once from main() before runApp
  // ---------------------------------------------------------------------------
  static Future<void> initialize() async {
    if (_initialized) return;

    try {
      final courts = await SupabaseService.getCourts();
      if (courts.isNotEmpty) {
        // Supabase has real data — use it
        _useSupabase = true;
        _courts = List<Court>.from(courts);
        _slots = await SupabaseService.getSlotsForDate(DateTime.now());
        _players = await SupabaseService.getPlayers();
        _transactions = await SupabaseService.getTransactions();
        _revenueWeek = await SupabaseService.getRevenueWeek();
        _pricingSuggestions = await SupabaseService.getPricingSuggestions();
        _upcomingBookings = _deriveUpcomingBookings();
        _initialized = true;
        debugPrint('DataRepository: loaded from Supabase (${courts.length} courts, ${_slots.length} slots)');
        return;
      }
      debugPrint('DataRepository: Supabase tables exist but empty — seeding from MockData');
    } catch (e) {
      debugPrint('DataRepository: Supabase unavailable, falling back to MockData ($e)');
    }

    // Fallback — seed all lists from MockData
    // This provides demo data immediately and Supabase writes still fire 
    // in the background via addBooking() for any bookings the user makes.
    _useSupabase = false;
    _courts = List<Court>.from(MockData.courts);
    _slots = List<BookingSlot>.from(MockData.todaySlots);
    _players = List<VenuePlayer>.from(MockData.players);
    _transactions = List<BookingTransaction>.from(MockData.transactions);
    _revenueWeek = List<RevenuePoint>.from(MockData.revenueWeek);
    _pricingSuggestions = List<PricingSuggestion>.from(MockData.pricingSuggestions);
    _upcomingBookings = List<UpcomingBooking>.from(MockData.upcomingBookings);
    _initialized = true;
    debugPrint('DataRepository: initialised from MockData');
  }

  // ---------------------------------------------------------------------------
  // Sync getters — screens treat these exactly like MockData.X
  // ---------------------------------------------------------------------------
  static List<Court> get courts => _initialized ? _courts : MockData.courts;
  static List<BookingSlot> get todaySlots => _initialized ? _slots : MockData.todaySlots;
  static List<BookingTransaction> get transactions =>
      _initialized ? _transactions : MockData.transactions;
  static List<VenuePlayer> get players => _initialized ? _players : MockData.players;
  static List<RevenuePoint> get revenueWeek =>
      _initialized ? _revenueWeek : MockData.revenueWeek;
  static List<PricingSuggestion> get pricingSuggestions =>
      _initialized ? _pricingSuggestions : MockData.pricingSuggestions;
  static List<UpcomingBooking> get upcomingBookings =>
      _initialized ? _upcomingBookings : MockData.upcomingBookings;

  static Map<PlayerSegment, int> get segmentCounts {
    final map = <PlayerSegment, int>{
      for (final s in PlayerSegment.values) s: 0,
    };
    for (final p in players) {
      map[p.segment] = (map[p.segment] ?? 0) + 1;
    }
    return map;
  }

  // ---------------------------------------------------------------------------
  // Write — add a booking (local + Supabase when available)
  // ---------------------------------------------------------------------------
  static void addBooking({
    required String playerName,
    required String phone,
    required Court court,
    required int hour,
    required String source,
    required double price,
    required bool isPaid,
    required String paymentMethod,
  }) {
    // 1. Fire-and-forget Supabase write (catches errors silently)
    if (_useSupabase) {
      SupabaseService.createBooking(
        playerName: playerName,
        phone: phone,
        courtId: court.id,
        date: DateTime.now(),
        hour: hour,
        price: price,
        source: source,
        isPaid: isPaid,
        paymentMethod: paymentMethod,
      ).then((_) {}).catchError((Object e) {
        debugPrint('DataRepository: Supabase createBooking failed — $e');
      });
    }

    // 2. Update local mutable state immediately (UI feedback)
    final status = source == 'Offline'
        ? (isPaid ? SlotStatus.confirmed : SlotStatus.pending)
        : SlotStatus.platform;

    final newSlot = BookingSlot(
      courtId: court.id,
      hour: hour,
      status: status,
      playerName: playerName,
      price: price,
    );

    final slotIndex = _slots.indexWhere((s) => s.courtId == court.id && s.hour == hour);
    if (slotIndex != -1) {
      _slots[slotIndex] = newSlot;
    } else {
      _slots.add(newSlot);
    }

    // Add transaction
    final txId = 'TX${1000 + _transactions.length + 1}';
    _transactions.insert(
      0,
      BookingTransaction(
        id: txId,
        playerName: playerName,
        courtName: '${court.name} (${court.sport.label})',
        dateTimeString: 'Today, ${_formatHour(hour)}',
        amount: price,
        paymentMethod: paymentMethod,
        isPaid: isPaid,
        source: source,
      ),
    );

    // Add / update player
    final playerIdx =
        _players.indexWhere((p) => p.name.toLowerCase() == playerName.toLowerCase());
    if (playerIdx != -1) {
      final existing = _players[playerIdx];
      _players[playerIdx] = VenuePlayer(
        id: existing.id,
        name: existing.name,
        phone: existing.phone,
        segment: PlayerSegment.champion,
        totalVisits: existing.totalVisits + 1,
        totalSpend: existing.totalSpend + price,
        reliability: existing.reliability,
        lastVisit: DateTime.now(),
        favoriteSport: court.sport,
        favoriteCourt: court.name,
        note: existing.note,
      );
    } else {
      final newPlayerId = 'p${_players.length + 1}';
      _players.add(VenuePlayer(
        id: newPlayerId,
        name: playerName,
        phone: phone,
        segment: PlayerSegment.newPlayer,
        totalVisits: 1,
        totalSpend: price,
        reliability: 100.0,
        lastVisit: DateTime.now(),
        favoriteSport: court.sport,
        favoriteCourt: court.name,
      ));
    }

    // Re-derive upcoming bookings
    _upcomingBookings = _deriveUpcomingBookings();

    AppStateNotifier.notifyChange();
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  /// Derive the "Who's coming tonight" list from today's booked slots.
  static List<UpcomingBooking> _deriveUpcomingBookings() {
    final courtMap = {for (final c in _courts) c.id: c};
    final eveningSlots = _slots.where((s) =>
        s.hour >= 17 &&
        s.hour <= 22 &&
        (s.status == SlotStatus.confirmed ||
            s.status == SlotStatus.pending ||
            s.status == SlotStatus.platform));

    return eveningSlots.map((s) {
      final court = courtMap[s.courtId];
      final paid = s.status != SlotStatus.pending;
      // Approximate reliability from status
      final reliability = switch (s.status) {
        SlotStatus.confirmed => 92.0,
        SlotStatus.platform => 75.0,
        SlotStatus.pending => 55.0,
        _ => 50.0,
      };
      return UpcomingBooking(
        playerName: s.playerName ?? 'Player',
        sport: court?.sport ?? Sport.football,
        court: court?.name ?? 'Court',
        time: 'Today, ${_formatHour(s.hour)}',
        paid: paid,
        reliability: reliability,
      );
    }).toList();
  }

  static String _formatHour(int hour) {
    if (hour == 12) return '12:00 PM';
    if (hour == 0 || hour == 24) return '12:00 AM';
    return hour > 12 ? '${hour - 12}:00 PM' : '$hour:00 AM';
  }
}

/// Notifier used by [AppShell] to trigger rebuilds when repository state
/// changes (e.g. after a new booking is added).
class AppStateNotifier {
  AppStateNotifier._();

  static final ValueNotifier<int> changeNotifier = ValueNotifier<int>(0);

  static void notifyChange() {
    changeNotifier.value++;
  }
}
