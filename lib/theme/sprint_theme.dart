import 'package:flutter/material.dart';
import 'sprint_colors.dart';
import 'sprint_text_styles.dart';

class SprintTheme {
  SprintTheme._();

  static ThemeData get dark {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: SprintColors.background,
      colorScheme: const ColorScheme.dark(
        primary: SprintColors.primary,
        secondary: SprintColors.info,
        surface: SprintColors.surface,
        error: SprintColors.danger,
      ),
      cardColor: SprintColors.surface,
      dividerColor: SprintColors.border,
      textTheme: TextTheme(
        displayLarge: SprintTextStyles.displayLarge,
        displayMedium: SprintTextStyles.displayMedium,
        headlineLarge: SprintTextStyles.headlineLarge,
        headlineMedium: SprintTextStyles.headlineMedium,
        bodyLarge: SprintTextStyles.bodyLarge,
        bodyMedium: SprintTextStyles.bodyMedium,
        labelMedium: SprintTextStyles.labelMedium,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: SprintColors.background,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
      ),
      navigationRailTheme: const NavigationRailThemeData(
        backgroundColor: SprintColors.surface,
        selectedIconTheme: IconThemeData(color: SprintColors.primary),
        unselectedIconTheme: IconThemeData(color: SprintColors.textSecondary),
        selectedLabelTextStyle: TextStyle(color: SprintColors.primary, fontSize: 12),
        unselectedLabelTextStyle: TextStyle(color: SprintColors.textSecondary, fontSize: 12),
      ),
      splashFactory: InkRipple.splashFactory,
    );
  }
}
