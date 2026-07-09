import 'package:flutter/material.dart';
import '../theme/sprint_colors.dart';

enum Sport { football, badminton, cricket, tennis, pickleball, basketball }

extension SportX on Sport {
  String get label {
    switch (this) {
      case Sport.football:
        return 'Football';
      case Sport.badminton:
        return 'Badminton';
      case Sport.cricket:
        return 'Cricket (Box)';
      case Sport.tennis:
        return 'Tennis';
      case Sport.pickleball:
        return 'Pickleball';
      case Sport.basketball:
        return 'Basketball';
    }
  }

  Color get color {
    switch (this) {
      case Sport.football:
        return SprintColors.football;
      case Sport.badminton:
        return SprintColors.badminton;
      case Sport.cricket:
        return SprintColors.cricket;
      case Sport.tennis:
        return SprintColors.tennis;
      case Sport.pickleball:
        return SprintColors.pickleball;
      case Sport.basketball:
        return SprintColors.basketball;
    }
  }
}

enum SlotStatus { confirmed, pending, blocked, platform, available }

extension SlotStatusX on SlotStatus {
  Color get color {
    switch (this) {
      case SlotStatus.confirmed:
        return SprintColors.slotConfirmed;
      case SlotStatus.pending:
        return SprintColors.slotPending;
      case SlotStatus.blocked:
        return SprintColors.slotBlocked;
      case SlotStatus.platform:
        return SprintColors.slotPlatform;
      case SlotStatus.available:
        return SprintColors.slotAvailable;
    }
  }

  String get label {
    switch (this) {
      case SlotStatus.confirmed:
        return 'Confirmed';
      case SlotStatus.pending:
        return 'Pending payment';
      case SlotStatus.blocked:
        return 'Blocked';
      case SlotStatus.platform:
        return 'Platform booking';
      case SlotStatus.available:
        return 'Available';
    }
  }
}

class Court {
  final String id;
  final String name;
  final Sport sport;
  final String surface;

  const Court({
    required this.id,
    required this.name,
    required this.sport,
    required this.surface,
  });
}

class BookingSlot {
  final String courtId;
  final int hour; // 24h, e.g. 18 = 6pm
  final SlotStatus status;
  final String? playerName;
  final double price;

  const BookingSlot({
    required this.courtId,
    required this.hour,
    required this.status,
    this.playerName,
    required this.price,
  });
}

enum PlayerSegment { champion, regular, atRisk, newPlayer, lost }

extension PlayerSegmentX on PlayerSegment {
  String get label {
    switch (this) {
      case PlayerSegment.champion:
        return 'Champion';
      case PlayerSegment.regular:
        return 'Regular';
      case PlayerSegment.atRisk:
        return 'At-risk';
      case PlayerSegment.newPlayer:
        return 'New';
      case PlayerSegment.lost:
        return 'Lost';
    }
  }

  Color get color {
    switch (this) {
      case PlayerSegment.champion:
        return SprintColors.primary;
      case PlayerSegment.regular:
        return SprintColors.info;
      case PlayerSegment.atRisk:
        return SprintColors.warning;
      case PlayerSegment.newPlayer:
        return const Color(0xFF7E57C2);
      case PlayerSegment.lost:
        return SprintColors.textTertiary;
    }
  }
}

class VenuePlayer {
  final String id;
  final String name;
  final String phone;
  final PlayerSegment segment;
  final int totalVisits;
  final double totalSpend;
  final double reliability; // 0-100
  final DateTime lastVisit;
  final Sport favoriteSport;
  final String favoriteCourt;
  final String? note;

  const VenuePlayer({
    required this.id,
    required this.name,
    required this.phone,
    required this.segment,
    required this.totalVisits,
    required this.totalSpend,
    required this.reliability,
    required this.lastVisit,
    required this.favoriteSport,
    required this.favoriteCourt,
    this.note,
  });
}

class RevenuePoint {
  final String label; // e.g. "Mon"
  final double revenue;
  final int bookings;
  final double utilisation; // 0-1

  const RevenuePoint({
    required this.label,
    required this.revenue,
    required this.bookings,
    required this.utilisation,
  });
}

class PricingSuggestion {
  final String courtName;
  final String timeRange;
  final double currentPrice;
  final double suggestedPrice;
  final double demand; // 0-1

  const PricingSuggestion({
    required this.courtName,
    required this.timeRange,
    required this.currentPrice,
    required this.suggestedPrice,
    required this.demand,
  });

  double get lift => suggestedPrice - currentPrice;
}

class UpcomingBooking {
  final String playerName;
  final Sport sport;
  final String court;
  final String time;
  final bool paid;
  final double reliability;

  const UpcomingBooking({
    required this.playerName,
    required this.sport,
    required this.court,
    required this.time,
    required this.paid,
    required this.reliability,
  });
}

class BookingTransaction {
  final String id;
  final String playerName;
  final String courtName;
  final String dateTimeString;
  final double amount;
  final String paymentMethod; // UPI, Card, Cash
  final bool isPaid;
  final String source; // Offline, Playo, Hudle, etc.

  const BookingTransaction({
    required this.id,
    required this.playerName,
    required this.courtName,
    required this.dateTimeString,
    required this.amount,
    required this.paymentMethod,
    required this.isPaid,
    required this.source,
  });
}
