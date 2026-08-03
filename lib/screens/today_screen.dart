import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import '../data/data_repository.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import '../widgets/shared_widgets.dart';
import '../models/models.dart';

class TodayScreen extends StatefulWidget {
  const TodayScreen({super.key});

  @override
  State<TodayScreen> createState() => _TodayScreenState();
}

class _TodayScreenState extends State<TodayScreen> {
  String _chartMode = 'Revenue'; // 'Revenue' or 'Bookings'

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.of(context).size.width >= 900;
    
    // Calculate metrics
    final slots = DataRepository.todaySlots;
    
    // Occupancy right now
    int hourForNow = DateTime.now().hour;
    if (hourForNow < DataRepository.openHour || hourForNow >= DataRepository.closeHour) {
      hourForNow = 18; // Default to 6 PM peak hour for demo if out of hours
    }
    final currentSlots = slots.where((s) => s.hour == hourForNow);
    final bookedNow = currentSlots.where((s) => 
      s.status == SlotStatus.confirmed || 
      s.status == SlotStatus.pending || 
      s.status == SlotStatus.platform
    ).length;
    final totalCourts = DataRepository.courts.length;

    final todayEarnings = slots.where((s) => 
      s.status == SlotStatus.confirmed || 
      s.status == SlotStatus.pending || 
      s.status == SlotStatus.platform
    ).fold<double>(0.0, (sum, slot) => sum + slot.price);

    // Unpaid bookings count
    final unpaidBookings = DataRepository.upcomingBookings.where((b) => !b.paid).toList();
    final unpaidCount = unpaidBookings.length;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(SprintSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: "Today's summary",
            subtitle: "Quick look at how your venue is doing right now",
          ),
          const SizedBox(height: SprintSpacing.lg),

          // Big numbers at a glance
          LayoutBuilder(builder: (context, constraints) {
            final cols = wide ? 2 : 1;
            return GridView.count(
              crossAxisCount: cols,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: SprintSpacing.md,
              crossAxisSpacing: SprintSpacing.md,
              childAspectRatio: wide ? 3.0 : 2.5,
              children: [
                SprintCard(
                  accentColor: SprintColors.primary,
                  padding: const EdgeInsets.symmetric(horizontal: SprintSpacing.md, vertical: SprintSpacing.sm),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text("YOU EARNED TODAY", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
                      const SizedBox(height: 6),
                      Text(inr(todayEarnings), style: SprintTextStyles.headlineLarge.copyWith(fontSize: 36, color: SprintColors.textPrimary)),
                      const SizedBox(height: 4),
                      Text("Includes all confirmed and online bookings", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textTertiary)),
                    ],
                  ),
                ),
                SprintCard(
                  accentColor: SprintColors.info,
                  padding: const EdgeInsets.symmetric(horizontal: SprintSpacing.md, vertical: SprintSpacing.sm),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text("COURTS BUSY RIGHT NOW", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
                      const SizedBox(height: 6),
                      Text("$bookedNow of $totalCourts courts full", style: SprintTextStyles.headlineLarge.copyWith(fontSize: 32, color: SprintColors.textPrimary)),
                      const SizedBox(height: 4),
                      Text("Looking at ${formatHour(hourForNow)} time slots", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textTertiary)),
                    ],
                  ),
                ),
              ],
            );
          }),
          const SizedBox(height: SprintSpacing.lg),

          // Things needing attention (1-3 items)
          Text("Needs your attention", style: SprintTextStyles.headlineMedium),
          const SizedBox(height: SprintSpacing.sm),
          SprintCard(
            padding: const EdgeInsets.all(SprintSpacing.md),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildAttentionItem(
                  context,
                  icon: Icons.local_offer_outlined,
                  message: "Court 3 (Badminton) is empty tonight from 6 PM to 9 PM.",
                  actionLabel: "Offer 20% discount to regulars",
                  onAction: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text("Discount sent to regular badminton players!")),
                    );
                  },
                ),
                if (unpaidCount > 0) ...[
                  const Divider(height: 24, color: SprintColors.border),
                  _buildAttentionItem(
                    context,
                    icon: Icons.hourglass_bottom_rounded,
                    message: "$unpaidCount bookings for tonight haven't paid yet.",
                    actionLabel: "Send friendly payment reminders",
                    onAction: () {
                      _showUnpaidDialog(context, unpaidBookings);
                    },
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: SprintSpacing.lg),

          // Layout grid
          if (wide)
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(flex: 3, child: _buildLiveCourtView()),
                const SizedBox(width: SprintSpacing.lg),
                Expanded(flex: 2, child: _buildUpcomingFeed()),
              ],
            )
          else
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildLiveCourtView(),
                const SizedBox(height: SprintSpacing.lg),
                _buildUpcomingFeed(),
              ],
            ),
          const SizedBox(height: SprintSpacing.lg),

          // Weekly chart (optional trend, below the fold)
          _buildRevenueChart(),
        ],
      ),
    );
  }

  Widget _buildAttentionItem(
    BuildContext context, {
    required IconData icon,
    required String message,
    required String actionLabel,
    required VoidCallback onAction,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, color: SprintColors.warning, size: 20),
        const SizedBox(width: SprintSpacing.md),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(message, style: SprintTextStyles.bodyMedium),
              const SizedBox(height: 8),
              OutlinedButton(
                onPressed: onAction,
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  side: const BorderSide(color: SprintColors.borderStrong),
                ),
                child: Text(actionLabel, style: const TextStyle(fontSize: 12, color: SprintColors.primary)),
              ),
            ],
          ),
        ),
      ],
    );
  }

  void _showUnpaidDialog(BuildContext context, List<UpcomingBooking> unpaid) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: SprintColors.surface,
        title: Text("Unpaid bookings", style: SprintTextStyles.headlineMedium),
        content: SizedBox(
          width: 320,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              for (final b in unpaid)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text(b.playerName, style: SprintTextStyles.bodyLarge),
                  subtitle: Text("${b.court} at ${b.time}"),
                  trailing: TextButton(
                    onPressed: () {
                      Navigator.pop(context);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text("Reminder message sent to ${b.playerName}!")),
                      );
                    },
                    child: const Text("Remind"),
                  ),
                ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text("Close", style: TextStyle(color: SprintColors.textSecondary)),
          ),
        ],
      ),
    );
  }

  Widget _buildLiveCourtView() {
    final slots = DataRepository.todaySlots;
    final hours = List.generate(DataRepository.closeHour - DataRepository.openHour, (i) => DataRepository.openHour + i);

    return SprintCard(
      padding: const EdgeInsets.all(SprintSpacing.md),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Court grid for today',
            subtitle: 'Horizontal scroll showing court schedules hourly',
          ),
          const SizedBox(height: SprintSpacing.md),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const SizedBox(width: 90),
                    for (final h in hours)
                      SizedBox(width: 46, child: Text(formatHour(h), style: SprintTextStyles.labelMedium, textAlign: TextAlign.center)),
                  ],
                ),
                const SizedBox(height: 6),
                for (final court in DataRepository.courts)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 4),
                    child: Row(
                      children: [
                        SizedBox(
                          width: 90,
                          child: Text(court.name, style: SprintTextStyles.bodyMedium.copyWith(color: SprintColors.textPrimary)),
                        ),
                        for (final h in hours)
                          _SlotCell(slot: slots.firstWhere((s) => s.courtId == court.id && s.hour == h)),
                      ],
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: SprintSpacing.sm),
          Wrap(
            spacing: SprintSpacing.md,
            runSpacing: 6,
            children: [
              _legendDot(SprintColors.slotConfirmed, 'Booked (Green)'),
              _legendDot(SprintColors.slotAvailable, 'Empty (Outline)', outline: true),
              _legendDot(const Color(0xFF333333), 'Blocked (Dark Gray)'),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            "Note: hourglass icon indicates pending payment, globe icon indicates online platform booking.",
            style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textTertiary),
          ),
        ],
      ),
    );
  }

  Widget _legendDot(Color color, String label, {bool outline = false}) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 10,
          height: 10,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
            border: outline ? Border.all(color: SprintColors.borderStrong) : null,
          ),
        ),
        const SizedBox(width: 5),
        Text(label, style: SprintTextStyles.labelMedium),
      ],
    );
  }

  Widget _buildUpcomingFeed() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(title: "Who's coming tonight"),
          const SizedBox(height: SprintSpacing.sm),
          for (final b in DataRepository.upcomingBookings)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(
                children: [
                  ReliabilityRing(score: b.reliability, size: 34),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(b.playerName, style: SprintTextStyles.bodyLarge.copyWith(fontSize: 14)),
                        const SizedBox(height: 2),
                        Row(
                          children: [
                            SportChip(sport: b.sport),
                            const SizedBox(width: 6),
                            Expanded(child: Text('${b.court} · ${b.time}', style: SprintTextStyles.labelMedium, overflow: TextOverflow.ellipsis)),
                          ],
                        ),
                      ],
                    ),
                  ),
                  Icon(
                    b.paid ? Icons.check_circle : Icons.schedule,
                    size: 16,
                    color: b.paid ? SprintColors.success : SprintColors.warning,
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildRevenueChart() {
    final data = DataRepository.revenueWeek;
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionHeader(
            title: 'Weekly performance chart (optional)',
            subtitle: 'How you did day by day this week',
            trailing: SegmentedButton<String>(
              segments: const [
                ButtonSegment(value: 'Revenue', label: Text('Earnings')),
                ButtonSegment(value: 'Bookings', label: Text('Bookings')),
              ],
              selected: {_chartMode},
              onSelectionChanged: (s) => setState(() => _chartMode = s.first),
            ),
          ),
          const SizedBox(height: SprintSpacing.lg),
          SizedBox(
            height: 180,
            child: BarChart(
              BarChartData(
                gridData: const FlGridData(show: false),
                borderData: FlBorderData(show: false),
                titlesData: FlTitlesData(
                  leftTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      getTitlesWidget: (v, meta) => Padding(
                        padding: const EdgeInsets.only(top: 8),
                        child: Text(data[v.toInt()].label, style: SprintTextStyles.labelMedium),
                      ),
                    ),
                  ),
                ),
                barGroups: [
                  for (int i = 0; i < data.length; i++)
                    BarChartGroupData(x: i, barRods: [
                      BarChartRodData(
                        toY: _chartMode == 'Bookings' ? data[i].bookings.toDouble() : data[i].revenue / 100,
                        color: SprintColors.primary,
                        width: 22,
                        borderRadius: const BorderRadius.vertical(top: Radius.circular(6)),
                      ),
                    ]),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _SlotCell extends StatelessWidget {
  final BookingSlot slot;
  const _SlotCell({required this.slot});

  @override
  Widget build(BuildContext context) {
    // Map status Confirmed, Pending, Platform -> Booked (Green)
    // Available -> Empty (Outline)
    // Blocked -> Blocked (Dark Gray)
    Color cellColor;
    IconData? icon;

    switch (slot.status) {
      case SlotStatus.confirmed:
        cellColor = SprintColors.slotConfirmed;
        break;
      case SlotStatus.pending:
        cellColor = SprintColors.slotConfirmed; // Merged to Booked
        icon = Icons.access_time_rounded; // Hourglass/Pending symbol
        break;
      case SlotStatus.platform:
        cellColor = SprintColors.slotConfirmed; // Merged to Booked
        icon = Icons.language_rounded; // Globe/Web symbol
        break;
      case SlotStatus.blocked:
        cellColor = const Color(0xFF333333); // Blocked is dark gray
        break;
      case SlotStatus.available:
        cellColor = SprintColors.slotAvailable;
        break;
    }

    return Tooltip(
      message: slot.playerName != null
          ? '${slot.playerName} · ${slot.status.label} · ${inr(slot.price)}'
          : '${slot.status.label} · ${inr(slot.price)}',
      child: Container(
        width: 40,
        height: 32,
        margin: const EdgeInsets.symmetric(horizontal: 3, vertical: 2),
        decoration: BoxDecoration(
          color: cellColor,
          borderRadius: BorderRadius.circular(4),
          border: slot.status == SlotStatus.available
              ? Border.all(color: SprintColors.borderStrong)
              : null,
        ),
        child: icon != null
            ? Center(
                child: Icon(
                  icon,
                  size: 12,
                  color: Colors.black,
                ),
              )
            : null,
      ),
    );
  }
}
