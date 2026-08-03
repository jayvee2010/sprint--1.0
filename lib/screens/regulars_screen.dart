import 'package:flutter/material.dart';

import '../data/data_repository.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import '../widgets/shared_widgets.dart';
import '../models/models.dart';

class RegularsScreen extends StatefulWidget {
  const RegularsScreen({super.key});

  @override
  State<RegularsScreen> createState() => _RegularsScreenState();
}

class _RegularsScreenState extends State<RegularsScreen> {
  // Filters: 'Regulars' (Champions/Regulars), 'New' (New), 'Haven't seen in a while' (At-risk/Lost)
  String _activeFilter = 'Regulars';

  @override
  Widget build(BuildContext context) {
    // Filter players
    final filteredPlayers = DataRepository.players.where((p) {
      if (_activeFilter == 'Regulars') {
        return p.segment == PlayerSegment.champion || p.segment == PlayerSegment.regular;
      } else if (_activeFilter == 'New') {
        return p.segment == PlayerSegment.newPlayer;
      } else {
        return p.segment == PlayerSegment.atRisk || p.segment == PlayerSegment.lost;
      }
    }).toList();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(SprintSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: "Your regulars",
            subtitle: "Send discounts and messages directly to your customers",
          ),
          const SizedBox(height: SprintSpacing.lg),

          // Filters
          Row(
            children: [
              _filterChip('Regulars'),
              const SizedBox(width: 8),
              _filterChip('New'),
              const SizedBox(width: 8),
              _filterChip("Haven't seen in a while"),
            ],
          ),
          const SizedBox(height: SprintSpacing.lg),

          // Customer list
          SprintCard(
            padding: EdgeInsets.zero,
            child: ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: filteredPlayers.length,
              separatorBuilder: (context, index) => const Divider(height: 1, color: SprintColors.border),
              itemBuilder: (context, index) {
                final p = filteredPlayers[index];
                return _playerRow(p);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _filterChip(String label) {
    final active = _activeFilter == label;
    return ChoiceChip(
      label: Text(label),
      selected: active,
      onSelected: (selected) {
        if (selected) {
          setState(() {
            _activeFilter = label;
          });
        }
      },
      selectedColor: SprintColors.primarySurface,
      backgroundColor: SprintColors.surface,
      labelStyle: TextStyle(
        color: active ? SprintColors.primary : SprintColors.textSecondary,
        fontWeight: active ? FontWeight.bold : FontWeight.normal,
      ),
      side: BorderSide(color: active ? SprintColors.primary : SprintColors.border),
    );
  }

  Widget _playerRow(VenuePlayer p) {
    // Calculate last visit in plain English
    final difference = DateTime.now().difference(p.lastVisit).inDays;
    String lastVisitString;
    if (difference == 0) {
      lastVisitString = "visited today";
    } else if (difference == 1) {
      lastVisitString = "visited yesterday";
    } else {
      lastVisitString = "visited $difference days ago";
    }

    // Map reliability score to simple English label
    String reliabilityText;
    Color reliabilityColor;
    if (p.reliability >= 85) {
      reliabilityText = "Yes";
      reliabilityColor = SprintColors.success;
    } else if (p.reliability >= 65) {
      reliabilityText = "Sometimes";
      reliabilityColor = SprintColors.warning;
    } else {
      reliabilityText = "Rarely";
      reliabilityColor = SprintColors.danger;
    }

    // Determine primary action button based on segment
    String actionText;
    VoidCallback onAction;
    if (p.segment == PlayerSegment.champion || p.segment == PlayerSegment.regular) {
      actionText = "Book slot";
      onAction = () {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Starting a new booking sheet for ${p.name}...")),
        );
      };
    } else if (p.segment == PlayerSegment.newPlayer) {
      actionText = "Say welcome";
      onAction = () {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Welcome message sent to ${p.name}!")),
        );
      };
    } else {
      actionText = "Send 10% off";
      onAction = () {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("10% discount promo sent to ${p.name}!")),
        );
      };
    }

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: SprintSpacing.md, vertical: SprintSpacing.md),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(p.name, style: SprintTextStyles.bodyLarge.copyWith(fontSize: 15)),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: SprintColors.surfaceRaised,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        p.segment == PlayerSegment.champion ? "🏆 Top Player" : "Regular",
                        style: const TextStyle(fontSize: 10, color: SprintColors.primary, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Row(
                  children: [
                    Text(lastVisitString, style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
                    const SizedBox(width: 8),
                    const Text("·", style: TextStyle(color: SprintColors.textTertiary)),
                    const SizedBox(width: 8),
                    Text("Shows up reliably? ", style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
                    Text(reliabilityText, style: SprintTextStyles.labelMedium.copyWith(color: reliabilityColor, fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 4),
                GestureDetector(
                  onTap: () => _showPlayerDetailsDialog(p),
                  child: const Text(
                    "More about them",
                    style: TextStyle(
                      fontSize: 12,
                      color: SprintColors.info,
                      decoration: TextDecoration.underline,
                    ),
                  ),
                ),
              ],
            ),
          ),
          ElevatedButton(
            onPressed: onAction,
            style: ElevatedButton.styleFrom(
              backgroundColor: SprintColors.surfaceRaised,
              foregroundColor: SprintColors.textPrimary,
              side: const BorderSide(color: SprintColors.border),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            ),
            child: Text(actionText, style: const TextStyle(fontSize: 13)),
          ),
        ],
      ),
    );
  }

  void _showPlayerDetailsDialog(VenuePlayer p) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: SprintColors.surface,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(p.name, style: SprintTextStyles.headlineMedium),
            Text(p.phone, style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary)),
          ],
        ),
        content: SizedBox(
          width: 320,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _detailRow("Total visits", "${p.totalVisits} times"),
              _detailRow("Total money spent", inr(p.totalSpend)),
              _detailRow("Favorite sport", p.favoriteSport.label),
              _detailRow("Favorite court", p.favoriteCourt),
              const Divider(height: 20, color: SprintColors.border),
              const Text("Private notes:", style: TextStyle(fontSize: 12, color: SprintColors.textSecondary, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text(
                p.note ?? "No private notes written yet. Tap to add notes about this customer.",
                style: SprintTextStyles.bodyMedium.copyWith(fontStyle: p.note == null ? FontStyle.italic : FontStyle.normal),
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

  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 13, color: SprintColors.textSecondary)),
          Text(value, style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}
