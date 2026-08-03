import 'package:flutter/material.dart';
import '../data/data_repository.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import '../widgets/shared_widgets.dart';
import '../models/models.dart';

class MoneyScreen extends StatefulWidget {
  const MoneyScreen({super.key});

  @override
  State<MoneyScreen> createState() => _MoneyScreenState();
}

class _MoneyScreenState extends State<MoneyScreen> {
  final Set<int> _appliedDiscounts = {};

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.of(context).size.width >= 900;

    // Calculate weekly earnings dynamically
    final weeklyEarnings = DataRepository.revenueWeek.fold<double>(0.0, (sum, p) => sum + p.revenue);

    // Filter slow times (demand below 0.5)
    final slowTimes = DataRepository.pricingSuggestions.where((s) => s.demand < 0.5).toList();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(SprintSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: "Money & pricing",
            subtitle: "See how much you're making and how to earn more",
          ),
          const SizedBox(height: SprintSpacing.lg),

          // Layout
          if (wide)
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(flex: 3, child: _buildLeftColumn(weeklyEarnings, slowTimes)),
                const SizedBox(width: SprintSpacing.lg),
                Expanded(flex: 2, child: _buildRightColumn()),
              ],
            )
          else
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildLeftColumn(weeklyEarnings, slowTimes),
                const SizedBox(height: SprintSpacing.lg),
                _buildRightColumn(),
              ],
            ),
        ],
      ),
    );
  }

  Widget _buildLeftColumn(double weeklyEarnings, List<PricingSuggestion> slowTimes) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // 1. "This week" Section
        Text("Your earnings this week", style: SprintTextStyles.headlineMedium),
        const SizedBox(height: SprintSpacing.sm),
        SprintCard(
          accentColor: SprintColors.primary,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text("WHAT YOU EARNED THIS WEEK", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
              const SizedBox(height: 6),
              Text(inr(weeklyEarnings), style: SprintTextStyles.headlineLarge.copyWith(fontSize: 36, color: SprintColors.textPrimary)),
              const SizedBox(height: 4),
              Row(
                children: [
                  const Icon(Icons.trending_up, color: SprintColors.success, size: 16),
                  const SizedBox(width: 4),
                  Text(
                    "₹12,400 more than last week (Up 8%)",
                    style: SprintTextStyles.bodyMedium.copyWith(color: SprintColors.success, fontWeight: FontWeight.bold),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              const Divider(height: 24, color: SprintColors.border),
              Text("DAILY BREAKDOWN THIS WEEK", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
              const SizedBox(height: 8),
              for (final p in DataRepository.revenueWeek)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Row(
                    children: [
                      SizedBox(
                        width: 48,
                        child: Text(
                          p.label,
                          style: SprintTextStyles.bodyMedium.copyWith(fontWeight: FontWeight.bold, color: SprintColors.textPrimary),
                        ),
                      ),
                      Expanded(
                        child: Text(
                          "${p.bookings} bookings (${(p.utilisation * 100).toInt()}% full)",
                          style: SprintTextStyles.bodyMedium,
                        ),
                      ),
                      Text(
                        inr(p.revenue),
                        style: SprintTextStyles.bodyMedium.copyWith(color: SprintColors.primary, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: SprintSpacing.lg),

        _buildProfitLossCard(weeklyEarnings),
        const SizedBox(height: SprintSpacing.lg),

        // 2. "Where it's slow" Section
        Text("Slow times you can fill", style: SprintTextStyles.headlineMedium),
        const SizedBox(height: SprintSpacing.sm),
        SprintCard(
          padding: const EdgeInsets.all(SprintSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                "These courts are empty most of the time. Offer a discount to fill them up.",
                style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary),
              ),
              const SizedBox(height: SprintSpacing.md),
              for (int i = 0; i < slowTimes.length; i++) ...[
                if (i > 0) const Divider(height: 24, color: SprintColors.border),
                _buildSlowSlotRow(i, slowTimes[i]),
              ],
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildSlowSlotRow(int index, PricingSuggestion suggestion) {
    final applied = _appliedDiscounts.contains(index);
    // Format suggestion in plain English
    final timeStr = suggestion.timeRange;
    final courtStr = suggestion.courtName;
    final normalPrice = inr(suggestion.currentPrice);
    final suggestedDiscountPrice = inr(suggestion.suggestedPrice);

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(courtStr, style: SprintTextStyles.bodyLarge.copyWith(fontSize: 14)),
              const SizedBox(height: 2),
              Text("Usually empty during: $timeStr", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
              const SizedBox(height: 4),
              Text("Normal price: $normalPrice · Suggested: $suggestedDiscountPrice", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textTertiary)),
            ],
          ),
        ),
        const SizedBox(width: 8),
        ElevatedButton(
          onPressed: applied
              ? null
              : () {
                  setState(() {
                    _appliedDiscounts.add(index);
                  });
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text("Discount of $suggestedDiscountPrice applied for $timeStr slots!")),
                  );
                },
          style: ElevatedButton.styleFrom(
            backgroundColor: applied ? SprintColors.surface : SprintColors.surfaceRaised,
            foregroundColor: applied ? SprintColors.textTertiary : SprintColors.primary,
            side: BorderSide(color: applied ? SprintColors.border : SprintColors.primary),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          ),
          child: Text(applied ? "Discount active" : "Offer discount", style: const TextStyle(fontSize: 12)),
        ),
      ],
    );
  }

  Widget _buildRightColumn() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // 3. "Money coming in" Section
        Text("Payouts coming to you", style: SprintTextStyles.headlineMedium),
        const SizedBox(height: SprintSpacing.sm),
        SprintCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _payoutRow("Monday, 6 Jul", "₹84,200", "Estimated"),
              const Divider(height: 16, color: SprintColors.border),
              _payoutRow("Friday, 10 Jul", "₹92,100", "Processing"),
              const SizedBox(height: 16),
              const Divider(height: 24, color: SprintColors.border),
              Text("GST & PAYOUT SETTINGS", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
              const SizedBox(height: 8),
              _detailRow("Platform fee rate", "2.5%"),
              _detailRow("GST collected (18%)", "₹31,734"),
              _detailRow("TCS/TDS deducted", "₹1,763"),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(SprintSpacing.sm),
                decoration: BoxDecoration(
                  color: SprintColors.surfaceRaised,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: SprintColors.border),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.account_balance, color: SprintColors.primary, size: 16),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text("HDFC Bank **** 5678", style: SprintTextStyles.bodyMedium.copyWith(fontSize: 12, fontWeight: FontWeight.bold)),
                          const SizedBox(height: 2),
                          Text("Branch: Kharadi, Pune", style: SprintTextStyles.labelMedium.copyWith(fontSize: 11)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: SprintSpacing.lg),

        // 4. Consolidated Business Insights (from Insights Hub)
        Text("Quick tips for your business", style: SprintTextStyles.headlineMedium),
        const SizedBox(height: SprintSpacing.sm),
        SprintCard(
          accentColor: SprintColors.info,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _insightBullet("Court 1 (Football) is your highest earner, driving 38% of your total revenue."),
              const SizedBox(height: 10),
              _insightBullet("No-shows cost you ₹4,200 this week. Try requesting deposit prepayments for customers who show up rarely."),
              const SizedBox(height: 10),
              _insightBullet("Champions make up 25% of your regulars but generate 46% of your earnings. Keep them happy!"),
            ],
          ),
        ),
      ],
    );
  }

  Widget _payoutRow(String date, String amount, String status) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(date, style: SprintTextStyles.bodyLarge.copyWith(fontSize: 14)),
            const SizedBox(height: 2),
            Text("Status: $status", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textTertiary)),
          ],
        ),
        Text(amount, style: SprintTextStyles.bodyLarge.copyWith(color: SprintColors.primary, fontWeight: FontWeight.bold)),
      ],
    );
  }

  Widget _insightBullet(String text) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Icon(Icons.lightbulb_outline_rounded, color: SprintColors.info, size: 16),
        const SizedBox(width: 8),
        Expanded(
          child: Text(text, style: SprintTextStyles.bodyMedium.copyWith(fontSize: 13)),
        ),
      ],
    );
  }



  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 13, color: SprintColors.textSecondary)),
          Text(value, style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary)),
        ],
      ),
    );
  }

  Widget _buildProfitLossCard(double weeklyEarnings) {
    // Platform commission deducted dynamically: 15% platforms commission on platform bookings
    final platformBookingsSum = DataRepository.todaySlots
        .where((s) => s.status == SlotStatus.platform)
        .fold<double>(0.0, (sum, s) => sum + s.price);
    final commissionDeducted = platformBookingsSum * 0.15;

    // Overhead expenses (scaled weekly portions)
    const weeklyOverhead = 14500.0;
    final totalExpenses = weeklyOverhead + commissionDeducted;
    final netProfit = weeklyEarnings - totalExpenses;
    final isProfit = netProfit >= 0;

    return SprintCard(
      accentColor: isProfit ? SprintColors.success : SprintColors.danger,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: SectionHeader(
                  title: 'Profit & loss overview (Demo)',
                  subtitle: 'Estimated earnings minus platform commission and overhead',
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: isProfit
                      ? SprintColors.success.withValues(alpha: 0.15)
                      : SprintColors.danger.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  isProfit ? 'PROFIT' : 'LOSS',
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    color: isProfit ? SprintColors.success : SprintColors.danger,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: SprintSpacing.md),
          Row(
            children: [
              Expanded(
                child: _pnlStatTile(
                  'Weekly Revenue',
                  inr(weeklyEarnings),
                  SprintColors.textPrimary,
                ),
              ),
              Expanded(
                child: _pnlStatTile(
                  'Platform Commission (15%)',
                  '-${inr(commissionDeducted)}',
                  SprintColors.warning,
                ),
              ),
            ],
          ),
          const Divider(height: 24, color: SprintColors.border),
          Row(
            children: [
              Expanded(
                child: _pnlStatTile(
                  'Weekly Overhead',
                  '-${inr(weeklyOverhead)}',
                  SprintColors.textSecondary,
                ),
              ),
              Expanded(
                child: _pnlStatTile(
                  'Net Profit / Loss',
                  inr(netProfit),
                  isProfit ? SprintColors.success : SprintColors.danger,
                  isBoldValue: true,
                ),
              ),
            ],
          ),
          const SizedBox(height: SprintSpacing.sm),
        ],
      ),
    );
  }

  Widget _pnlStatTile(String label, String value, Color valueColor, {bool isBoldValue = false}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(fontSize: 11, color: SprintColors.textSecondary),
        ),
        const SizedBox(height: 4),
        Text(
          value,
          style: SprintTextStyles.dataMedium.copyWith(
            fontSize: 15,
            color: valueColor,
            fontWeight: isBoldValue ? FontWeight.bold : FontWeight.w500,
          ),
        ),
      ],
    );
  }
}
