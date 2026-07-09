import 'package:flutter/material.dart';

/// Sprint design system — colors.
/// "Coach's whiteboard meets a Bloomberg terminal": dark, dense, alive.
class SprintColors {
  SprintColors._();

  // Primary — minty green-teal
  static const primary = Color(0xFF76D7C4);
  static const primaryDark = Color(0xFF45B39D);
  static const primaryLight = Color(0xFFD0ECE7);
  static const primarySurface = Color(0xFF0C1B19);

  // Neutral
  static const background = Color(0xFF0D0D0D);
  static const surface = Color(0xFF1A1A1A);
  static const surfaceRaised = Color(0xFF242424);
  static const border = Color(0xFF2E2E2E);
  static const borderStrong = Color(0xFF404040);

  // Text
  static const textPrimary = Color(0xFFF2F2F2);
  static const textSecondary = Color(0xFF9E9E9E);
  static const textTertiary = Color(0xFF616161);

  // Semantic
  static const success = Color(0xFF76D7C4);
  static const warning = Color(0xFFFFA726);
  static const danger = Color(0xFFEF5350);
  static const info = Color(0xFF42A5F5);

  // Sport accents
  static const football = Color(0xFF4CAF50);
  static const badminton = Color(0xFF7E57C2);
  static const cricket = Color(0xFF26C6DA);
  static const tennis = Color(0xFFFFEE58);
  static const pickleball = Color(0xFFFF7043);
  static const basketball = Color(0xFFFF8F00);

  // Slot-grid status colors (venue dashboard live court view)
  static const slotConfirmed = Color(0xFF76D7C4);
  static const slotPending = Color(0xFFFFA726);
  static const slotBlocked = Color(0xFFEF5350);
  static const slotPlatform = Color(0xFF26C6DA);
  static const slotAvailable = Color(0xFF242424);

  // Demand heat scale (cold -> hot), used by dynamic pricing screen
  static const demandCold = Color(0xFF1E3A5F);
  static const demandCool = Color(0xFF2E6F8E);
  static const demandWarm = Color(0xFFCC8B2C);
  static const demandHot = Color(0xFFE65100);
}
