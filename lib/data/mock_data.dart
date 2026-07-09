import 'dart:math';
import 'package:flutter/foundation.dart';
import '../models/models.dart';

/// All data below is fabricated for demo purposes only — no real venue or
/// player data. Swap this out for real API/Supabase calls when wiring a
/// backend.
class MockData {
  MockData._();

  static const venueName = 'Greenfield Sports Arena';
  static const venueLocation = 'Kharadi, Pune';

  static final courts = <Court>[
    const Court(id: 'c1', name: 'Court 1', sport: Sport.football, surface: 'Artificial grass'),
    const Court(id: 'c2', name: 'Court 2', sport: Sport.badminton, surface: 'Synthetic'),
    const Court(id: 'c3', name: 'Court 3', sport: Sport.badminton, surface: 'Synthetic'),
    const Court(id: 'c4', name: 'Court 4', sport: Sport.cricket, surface: 'Artificial turf'),
    const Court(id: 'c5', name: 'Court 5', sport: Sport.pickleball, surface: 'Acrylic'),
  ];

  static const openHour = 6;
  static const closeHour = 23;

  /// Deterministic pseudo-random slot grid so the UI has a believable,
  /// stable pattern every time it's rebuilt.
  static List<BookingSlot>? _todaySlotsCached;
  static List<BookingSlot> get todaySlots {
    if (_todaySlotsCached == null) {
      final rnd = Random(42);
      final names = [
        'Rohan Mehta', 'Aisha Khan', 'Vikram Rao', 'Priya Nair', 'Sameer Joshi',
        'Ananya Iyer', 'Kabir Singh', 'Neha Kulkarni', 'Arjun Patel', 'Divya Menon',
      ];
      final slots = <BookingSlot>[];
      for (final court in courts) {
        for (int hour = openHour; hour < closeHour; hour++) {
          final roll = rnd.nextDouble();
          SlotStatus status;
          String? name;
          if (roll < 0.45) {
            status = SlotStatus.confirmed;
            name = names[rnd.nextInt(names.length)];
          } else if (roll < 0.55) {
            status = SlotStatus.pending;
            name = names[rnd.nextInt(names.length)];
          } else if (roll < 0.60) {
            status = SlotStatus.blocked;
          } else if (roll < 0.70) {
            status = SlotStatus.platform;
            name = names[rnd.nextInt(names.length)];
          } else {
            status = SlotStatus.available;
          }
          final isPeak = (hour >= 17 && hour <= 21) || (hour >= 6 && hour <= 9);
          final base = court.sport == Sport.football ? 1400.0 : 700.0;
          final price = isPeak ? base * 1.4 : base;
          slots.add(BookingSlot(courtId: court.id, hour: hour, status: status, playerName: name, price: price));
        }
      }
      _todaySlotsCached = slots;
    }
    return _todaySlotsCached!;
  }

  static List<BookingTransaction>? _transactionsCached;
  static List<BookingTransaction> get transactions {
    if (_transactionsCached == null) {
      _transactionsCached = [
        const BookingTransaction(id: 'TX1001', playerName: 'Rohan Mehta', courtName: 'Court 1 — Football', dateTimeString: 'Today, 6:00 PM', amount: 1400, paymentMethod: 'UPI', isPaid: true, source: 'Offline'),
        const BookingTransaction(id: 'TX1002', playerName: 'Aisha Khan', courtName: 'Court 2 — Badminton', dateTimeString: 'Today, 6:30 PM', amount: 700, paymentMethod: 'Card', isPaid: false, source: 'Playo'),
        const BookingTransaction(id: 'TX1003', playerName: 'Vikram Rao', courtName: 'Court 4 — Cricket', dateTimeString: 'Today, 7:00 PM', amount: 1680, paymentMethod: 'UPI', isPaid: true, source: 'Hudle'),
        const BookingTransaction(id: 'TX1004', playerName: 'Priya Nair', courtName: 'Court 5 — Pickleball', dateTimeString: 'Today, 7:30 PM', amount: 750, paymentMethod: 'Cash', isPaid: true, source: 'Offline'),
        const BookingTransaction(id: 'TX1005', playerName: 'Sameer Joshi', courtName: 'Court 3 — Badminton', dateTimeString: 'Today, 8:00 PM', amount: 700, paymentMethod: 'UPI', isPaid: false, source: 'KheloMore'),
        const BookingTransaction(id: 'TX1006', playerName: 'Arjun Patel', courtName: 'Court 1 — Football', dateTimeString: 'Yesterday, 5:00 PM', amount: 1400, paymentMethod: 'UPI', isPaid: true, source: 'Offline'),
        const BookingTransaction(id: 'TX1007', playerName: 'Divya Menon', courtName: 'Court 2 — Badminton', dateTimeString: 'Yesterday, 8:00 PM', amount: 700, paymentMethod: 'Card', isPaid: true, source: 'Playo'),
        const BookingTransaction(id: 'TX1008', playerName: 'Kabir Singh', courtName: 'Court 1 — Football', dateTimeString: '4 Jul, 9:00 PM', amount: 1960, paymentMethod: 'UPI', isPaid: true, source: 'Hudle'),
        const BookingTransaction(id: 'TX1009', playerName: 'Neha Kulkarni', courtName: 'Court 3 — Badminton', dateTimeString: '4 Jul, 4:00 PM', amount: 650, paymentMethod: 'UPI', isPaid: false, source: 'Playo'),
        const BookingTransaction(id: 'TX1010', playerName: 'Ananya Iyer', courtName: 'Court 5 — Pickleball', dateTimeString: '3 Jul, 6:00 PM', amount: 950, paymentMethod: 'Cash', isPaid: true, source: 'Offline'),
        const BookingTransaction(id: 'TX1011', playerName: 'Rohan Mehta', courtName: 'Court 1 — Football', dateTimeString: '3 Jul, 10:00 AM', amount: 1400, paymentMethod: 'UPI', isPaid: true, source: 'Offline'),
        const BookingTransaction(id: 'TX1012', playerName: 'Aisha Khan', courtName: 'Court 2 — Badminton', dateTimeString: '2 Jul, 7:00 AM', amount: 980, paymentMethod: 'UPI', isPaid: true, source: 'Playo'),
        const BookingTransaction(id: 'TX1013', playerName: 'Vikram Rao', courtName: 'Court 4 — Cricket', dateTimeString: '2 Jul, 6:00 PM', amount: 1680, paymentMethod: 'Card', isPaid: true, source: 'KheloMore'),
        const BookingTransaction(id: 'TX1014', playerName: 'Sameer Joshi', courtName: 'Court 3 — Badminton', dateTimeString: '1 Jul, 5:00 PM', amount: 700, paymentMethod: 'Cash', isPaid: true, source: 'Offline'),
        const BookingTransaction(id: 'TX1015', playerName: 'Kabir Singh', courtName: 'Court 1 — Football', dateTimeString: '1 Jul, 8:00 PM', amount: 1960, paymentMethod: 'UPI', isPaid: true, source: 'Offline'),
      ];
    }
    return _transactionsCached!;
  }

  static void addBookingToMockState({
    required String playerName,
    required String phone,
    required Court court,
    required int hour,
    required String source,
    required double price,
    required bool isPaid,
    required String paymentMethod,
  }) {
    // 1. Add to todaySlots list
    // If it's today (mocking today's slots)
    // Find the slot for this court and hour, and update it!
    final slots = todaySlots;
    final index = slots.indexWhere((s) => s.courtId == court.id && s.hour == hour);
    final status = source == 'Offline'
        ? (isPaid ? SlotStatus.confirmed : SlotStatus.pending)
        : SlotStatus.platform; // Playo/Hudle/etc. are platform bookings

    final newSlot = BookingSlot(
      courtId: court.id,
      hour: hour,
      status: status,
      playerName: playerName,
      price: price,
    );

    if (index != -1) {
      slots[index] = newSlot;
    } else {
      slots.add(newSlot);
    }

    // 2. Add transaction record
    final txList = transactions;
    final txId = 'TX${1000 + txList.length + 1}';
    txList.insert(
      0, // prepend so it appears first in history!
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

    // 3. Add player to player list if they are new, or update total spend
    final playerIdx = players.indexWhere((p) => p.name.toLowerCase() == playerName.toLowerCase());
    if (playerIdx != -1) {
      final existing = players[playerIdx];
      players[playerIdx] = VenuePlayer(
        id: existing.id,
        name: existing.name,
        phone: existing.phone,
        segment: PlayerSegment.champion, // upgrade segment
        totalVisits: existing.totalVisits + 1,
        totalSpend: existing.totalSpend + price,
        reliability: existing.reliability,
        lastVisit: DateTime.now(),
        favoriteSport: court.sport,
        favoriteCourt: court.name,
        note: existing.note,
      );
    } else {
      final newPlayerId = 'p${players.length + 1}';
      players.add(
        VenuePlayer(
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
        ),
      );
    }
    AppStateNotifier.notifyChange();
  }

  static String _formatHour(int hour) {
    if (hour == 12) return '12:00 PM';
    if (hour == 0 || hour == 24) return '12:00 AM';
    return hour > 12 ? '${hour - 12}:00 PM' : '$hour:00 AM';
  }

  static final revenueWeek = <RevenuePoint>[
    const RevenuePoint(label: 'Mon', revenue: 18400, bookings: 22, utilisation: 0.52),
    const RevenuePoint(label: 'Tue', revenue: 15200, bookings: 19, utilisation: 0.44),
    const RevenuePoint(label: 'Wed', revenue: 21800, bookings: 27, utilisation: 0.61),
    const RevenuePoint(label: 'Thu', revenue: 19600, bookings: 24, utilisation: 0.55),
    const RevenuePoint(label: 'Fri', revenue: 27300, bookings: 31, utilisation: 0.74),
    const RevenuePoint(label: 'Sat', revenue: 38900, bookings: 42, utilisation: 0.91),
    const RevenuePoint(label: 'Sun', revenue: 35100, bookings: 39, utilisation: 0.86),
  ];

  static final upcomingBookings = <UpcomingBooking>[
    const UpcomingBooking(playerName: 'Rohan Mehta', sport: Sport.football, court: 'Court 1', time: 'Today, 6:00 PM', paid: true, reliability: 92),
    const UpcomingBooking(playerName: 'Aisha Khan', sport: Sport.badminton, court: 'Court 2', time: 'Today, 6:30 PM', paid: false, reliability: 68),
    const UpcomingBooking(playerName: 'Vikram Rao', sport: Sport.cricket, court: 'Court 4', time: 'Today, 7:00 PM', paid: true, reliability: 88),
    const UpcomingBooking(playerName: 'Priya Nair', sport: Sport.pickleball, court: 'Court 5', time: 'Today, 7:30 PM', paid: true, reliability: 95),
    const UpcomingBooking(playerName: 'Sameer Joshi', sport: Sport.badminton, court: 'Court 3', time: 'Today, 8:00 PM', paid: false, reliability: 41),
  ];

  static final players = <VenuePlayer>[
    VenuePlayer(id: 'p1', name: 'Rohan Mehta', phone: '+91 98200 11223', segment: PlayerSegment.champion, totalVisits: 47, totalSpend: 68400, reliability: 94, lastVisit: DateTime.now().subtract(const Duration(days: 1)), favoriteSport: Sport.football, favoriteCourt: 'Court 1', note: 'VIP regular, always books Court 1, prefers 6 PM slot.'),
    VenuePlayer(id: 'p2', name: 'Aisha Khan', phone: '+91 99870 44556', segment: PlayerSegment.regular, totalVisits: 12, totalSpend: 9800, reliability: 71, lastVisit: DateTime.now().subtract(const Duration(days: 5)), favoriteSport: Sport.badminton, favoriteCourt: 'Court 2'),
    VenuePlayer(id: 'p3', name: 'Vikram Rao', phone: '+91 90210 77889', segment: PlayerSegment.champion, totalVisits: 63, totalSpend: 91200, reliability: 97, lastVisit: DateTime.now().subtract(const Duration(hours: 6)), favoriteSport: Sport.cricket, favoriteCourt: 'Court 4', note: 'Books group of 12 every Saturday morning.'),
    VenuePlayer(id: 'p4', name: 'Priya Nair', phone: '+91 98765 12340', segment: PlayerSegment.atRisk, totalVisits: 8, totalSpend: 6200, reliability: 55, lastVisit: DateTime.now().subtract(const Duration(days: 34)), favoriteSport: Sport.pickleball, favoriteCourt: 'Court 5'),
    VenuePlayer(id: 'p5', name: 'Sameer Joshi', phone: '+91 91234 56780', segment: PlayerSegment.newPlayer, totalVisits: 2, totalSpend: 1400, reliability: 75, lastVisit: DateTime.now().subtract(const Duration(days: 3)), favoriteSport: Sport.badminton, favoriteCourt: 'Court 3'),
    VenuePlayer(id: 'p6', name: 'Ananya Iyer', phone: '+91 90000 11122', segment: PlayerSegment.lost, totalVisits: 6, totalSpend: 4500, reliability: 60, lastVisit: DateTime.now().subtract(const Duration(days: 71)), favoriteSport: Sport.tennis, favoriteCourt: 'Court 5'),
    VenuePlayer(id: 'p7', name: 'Kabir Singh', phone: '+91 99887 65432', segment: PlayerSegment.regular, totalVisits: 15, totalSpend: 14300, reliability: 82, lastVisit: DateTime.now().subtract(const Duration(days: 2)), favoriteSport: Sport.football, favoriteCourt: 'Court 1'),
    VenuePlayer(id: 'p8', name: 'Neha Kulkarni', phone: '+91 90123 45678', segment: PlayerSegment.atRisk, totalVisits: 5, totalSpend: 3900, reliability: 48, lastVisit: DateTime.now().subtract(const Duration(days: 40)), favoriteSport: Sport.badminton, favoriteCourt: 'Court 2'),
  ];

  static final pricingSuggestions = <PricingSuggestion>[
    const PricingSuggestion(courtName: 'Court 1 — Football', timeRange: 'Sat 6–8 PM', currentPrice: 1400, suggestedPrice: 1900, demand: 0.94),
    const PricingSuggestion(courtName: 'Court 4 — Cricket', timeRange: 'Sun 7–9 AM', currentPrice: 1200, suggestedPrice: 1500, demand: 0.81),
    const PricingSuggestion(courtName: 'Court 2 — Badminton', timeRange: 'Weekdays 2–4 PM', currentPrice: 700, suggestedPrice: 500, demand: 0.22),
    const PricingSuggestion(courtName: 'Court 5 — Pickleball', timeRange: 'Fri 7–9 PM', currentPrice: 750, suggestedPrice: 950, demand: 0.77),
    const PricingSuggestion(courtName: 'Court 3 — Badminton', timeRange: 'Weekdays 11 AM–1 PM', currentPrice: 650, suggestedPrice: 450, demand: 0.18),
  ];

  // Segment counts, derived for quick display without recomputing per build.
  static Map<PlayerSegment, int> get segmentCounts {
    final map = <PlayerSegment, int>{for (final s in PlayerSegment.values) s: 0};
    for (final p in players) {
      map[p.segment] = (map[p.segment] ?? 0) + 1;
    }
    return map;
  }
}

class AppStateNotifier {
  static final ValueNotifier<int> changeNotifier = ValueNotifier(0);
  static void notifyChange() {
    changeNotifier.value++;
  }
}
