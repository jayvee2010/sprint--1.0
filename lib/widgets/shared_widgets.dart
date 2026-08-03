import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import '../models/models.dart';

/// Section header used at the top of major dashboard blocks.
class SectionHeader extends StatelessWidget {
  final String title;
  final String? subtitle;
  final Widget? trailing;

  const SectionHeader({super.key, required this.title, this.subtitle, this.trailing});

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: SprintTextStyles.headlineMedium),
              if (subtitle != null) ...[
                const SizedBox(height: 2),
                Text(subtitle!, style: SprintTextStyles.bodyMedium),
              ],
            ],
          ),
        ),
        if (trailing != null) trailing!,
      ],
    );
  }
}

/// A card shell with the standard Sprint surface treatment.
class SprintCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final Color? accentColor;

  const SprintCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(SprintSpacing.md),
    this.accentColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: SprintColors.surface,
        borderRadius: const BorderRadius.all(SprintRadius.lg),
        border: Border.all(color: SprintColors.border),
      ),
      child: ClipRRect(
        borderRadius: const BorderRadius.all(SprintRadius.lg),
        child: Material(
          color: Colors.transparent,
          child: Stack(
            children: [
              Padding(
                padding: accentColor == null
                    ? padding
                    : padding.add(const EdgeInsets.only(left: 4)),
                child: child,
              ),
              if (accentColor != null)
                Positioned(
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 4,
                  child: Container(
                    color: accentColor,
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Stat card with an optional trend indicator, used across the dashboard.
class MetricCard extends StatelessWidget {
  final String label;
  final String value;
  final double? trendPct; // positive = up, negative = down
  final Color? valueColor;
  final IconData? icon;

  const MetricCard({
    super.key,
    required this.label,
    required this.value,
    this.trendPct,
    this.valueColor,
    this.icon,
  });

  @override
  Widget build(BuildContext context) {
    final up = (trendPct ?? 0) >= 0;
    return SprintCard(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              if (icon != null) ...[
                Icon(icon, size: 16, color: SprintColors.textTertiary),
                const SizedBox(width: 6),
              ],
              Expanded(child: Text(label, style: SprintTextStyles.labelMedium)),
            ],
          ),
          const SizedBox(height: 10),
          Text(value, style: SprintTextStyles.dataLarge.copyWith(color: valueColor)),
          if (trendPct != null) ...[
            const SizedBox(height: 6),
            Row(
              children: [
                Icon(
                  up ? Icons.arrow_upward_rounded : Icons.arrow_downward_rounded,
                  size: 14,
                  color: up ? SprintColors.success : SprintColors.danger,
                ),
                const SizedBox(width: 2),
                Text(
                  '${trendPct!.abs().toStringAsFixed(1)}% vs yesterday',
                  style: SprintTextStyles.labelMedium.copyWith(
                    color: up ? SprintColors.success : SprintColors.danger,
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

/// Small colored pill for tagging a sport.
class SportChip extends StatelessWidget {
  final Sport sport;
  const SportChip({super.key, required this.sport});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: sport.color.withValues(alpha: 0.15),
        borderRadius: const BorderRadius.all(SprintRadius.pill),
        border: Border.all(color: sport.color.withValues(alpha: 0.4)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(width: 6, height: 6, decoration: BoxDecoration(color: sport.color, shape: BoxShape.circle)),
          const SizedBox(width: 6),
          Text(sport.label, style: SprintTextStyles.labelMedium.copyWith(color: sport.color)),
        ],
      ),
    );
  }
}

/// Badge for a CRM player segment (Champion / Regular / At-risk / New / Lost).
class SegmentBadge extends StatelessWidget {
  final PlayerSegment segment;
  const SegmentBadge({super.key, required this.segment});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: segment.color.withValues(alpha: 0.15),
        borderRadius: const BorderRadius.all(SprintRadius.pill),
      ),
      child: Text(
        segment.label,
        style: SprintTextStyles.labelMedium.copyWith(color: segment.color),
      ),
    );
  }
}

/// Circular reliability-score ring (0-100), used on player rows and profile.
class ReliabilityRing extends StatelessWidget {
  final double score;
  final double size;
  const ReliabilityRing({super.key, required this.score, this.size = 44});

  Color get _color {
    if (score >= 80) return SprintColors.success;
    if (score >= 50) return SprintColors.warning;
    return SprintColors.danger;
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: Stack(
        alignment: Alignment.center,
        children: [
          SizedBox.expand(
            child: CircularProgressIndicator(
              value: score / 100,
              strokeWidth: 4,
              backgroundColor: SprintColors.border,
              valueColor: AlwaysStoppedAnimation(_color),
            ),
          ),
          Text(
            score.toStringAsFixed(0),
            style: SprintTextStyles.dataSmall.copyWith(fontSize: size * 0.28, color: _color),
          ),
        ],
      ),
    );
  }
}

/// Empty state block — never show a bare blank screen (Sprint UX rule #1).
class SprintEmptyState extends StatelessWidget {
  final IconData icon;
  final String title;
  final String message;
  final String? actionLabel;
  final VoidCallback? onAction;

  const SprintEmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.message,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(SprintSpacing.xl),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 64,
              height: 64,
              decoration: const BoxDecoration(color: SprintColors.surfaceRaised, shape: BoxShape.circle),
              child: Icon(icon, color: SprintColors.textSecondary, size: 28),
            ),
            const SizedBox(height: SprintSpacing.md),
            Text(title, style: SprintTextStyles.headlineMedium, textAlign: TextAlign.center),
            const SizedBox(height: SprintSpacing.xs),
            Text(message, style: SprintTextStyles.bodyMedium, textAlign: TextAlign.center),
            if (actionLabel != null) ...[
              const SizedBox(height: SprintSpacing.md),
              FilledButton(onPressed: onAction, child: Text(actionLabel!)),
            ],
          ],
        ),
      ),
    );
  }
}

/// Maps a 0-1 demand value onto the cold -> hot color scale.
Color demandColor(double demand) {
  final stops = [
    SprintColors.demandCold,
    SprintColors.demandCool,
    SprintColors.demandWarm,
    SprintColors.demandHot,
  ];
  final double scaled = (demand.clamp(0.0, 1.0) * (stops.length - 1)).toDouble();
  final int i = scaled.floor().clamp(0, stops.length - 2);
  final double t = scaled - i;
  return Color.lerp(stops[i], stops[i + 1], t)!;
}

String formatHour(int hour) {
  final h = hour % 24;
  final period = h >= 12 ? 'PM' : 'AM';
  final display = h % 12 == 0 ? 12 : h % 12;
  return '$display $period';
}

String inr(double amount) {
  final format = NumberFormat.currency(locale: 'en_IN', symbol: '₹', decimalDigits: 0);
  return format.format(amount);
}
