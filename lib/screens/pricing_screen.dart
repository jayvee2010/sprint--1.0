import 'package:flutter/material.dart';
import '../data/data_repository.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import '../widgets/shared_widgets.dart';
import '../models/models.dart';

class PricingScreen extends StatefulWidget {
  const PricingScreen({super.key});

  @override
  State<PricingScreen> createState() => _PricingScreenState();
}

class _PricingScreenState extends State<PricingScreen> {
  final Set<int> _applied = {};
  bool _appliedAll = false;

  final List<String> _rules = [
    'Peak hours (5–9 PM) — 1.4x standard rate',
    'Weekend slots — +₹200 flat fee',
    'Rainy day auto-discount (Badminton excluded)',
  ];

  String _selectedDays = 'Weekdays';
  String _selectedTime = '1 PM–4 PM';
  String _selectedAdjustment = 'Decrease by';
  final TextEditingController _amountController = TextEditingController(text: '150');

  // Weather pricing settings
  bool _weatherPricingEnabled = true;
  bool _rainOutdoorDiscount = true;
  bool _heatOutdoorDiscount = false;
  bool _rainIndoorPremium = true;

  @override
  void dispose() {
    _amountController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.of(context).size.width >= 900;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(SprintSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionHeader(
            title: 'AI pricing manager',
            subtitle: 'Review demand suggestions and bulk price rules',
            trailing: FilledButton.icon(
              onPressed: _appliedAll
                  ? null
                  : () => setState(() {
                        _applied.addAll(List.generate(DataRepository.pricingSuggestions.length, (i) => i));
                        _appliedAll = true;
                      }),
              icon: Icon(_appliedAll ? Icons.check : Icons.auto_awesome, size: 16),
              label: Text(_appliedAll ? 'Applied' : 'Apply AI suggestions'),
            ),
          ),
          const SizedBox(height: SprintSpacing.lg),
          _buildHeatLegend(),
          const SizedBox(height: SprintSpacing.md),
          if (wide)
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(flex: 3, child: _buildSuggestionsList()),
                const SizedBox(width: SprintSpacing.lg),
                Expanded(flex: 2, child: _buildFlashDealCreator()),
              ],
            )
          else
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildSuggestionsList(),
                const SizedBox(height: SprintSpacing.lg),
                _buildFlashDealCreator(),
              ],
            ),
        ],
      ),
    );
  }

  Widget _buildHeatLegend() {
    return Row(
      children: [
        Text('Demand scale:', style: SprintTextStyles.labelMedium),
        const SizedBox(width: SprintSpacing.sm),
        for (double d in [0.1, 0.35, 0.6, 0.85]) ...[
          Container(
            width: 28,
            height: 10,
            decoration: BoxDecoration(
              color: demandColor(d),
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(width: 4),
        ],
        const SizedBox(width: 8),
        Text('Cold → Hot', style: SprintTextStyles.labelMedium),
      ],
    );
  }

  Widget _buildSuggestionsList() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Suggestions for this week',
            subtitle: 'Recommended smart adjustments based on demand',
          ),
          const SizedBox(height: SprintSpacing.md),
          for (int i = 0; i < DataRepository.pricingSuggestions.length; i++) ...[
            if (i > 0) const Divider(height: 24, color: SprintColors.border),
            _buildSuggestionRow(i, DataRepository.pricingSuggestions[i]),
          ],
        ],
      ),
    );
  }

  Widget _buildSuggestionRow(int index, PricingSuggestion suggestion) {
    final isApplied = _applied.contains(index);
    final demandVal = suggestion.demand;

    return Row(
      children: [
        Container(
          width: 6,
          height: 48,
          decoration: BoxDecoration(
            color: demandColor(demandVal),
            borderRadius: BorderRadius.circular(3),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(suggestion.courtName, style: SprintTextStyles.bodyLarge.copyWith(fontSize: 14)),
              const SizedBox(height: 2),
              Text(suggestion.timeRange, style: SprintTextStyles.labelMedium),
            ],
          ),
        ),
        Column(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Row(
              children: [
                Text(inr(suggestion.currentPrice),
                    style: SprintTextStyles.dataMedium.copyWith(
                      color: SprintColors.textTertiary,
                      decoration: TextDecoration.lineThrough,
                    )),
                const SizedBox(width: 8),
                Text(inr(suggestion.suggestedPrice),
                    style: SprintTextStyles.dataMedium.copyWith(
                      color: SprintColors.primary,
                      fontWeight: FontWeight.bold,
                    )),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              suggestion.lift >= 0
                  ? '+${inr(suggestion.lift)} lift'
                  : '${inr(suggestion.lift)} drop',
              style: SprintTextStyles.labelMedium.copyWith(
                color: suggestion.lift >= 0 ? SprintColors.success : SprintColors.danger,
              ),
            ),
          ],
        ),
        const SizedBox(width: 16),
        ElevatedButton(
          onPressed: isApplied
              ? null
              : () {
                  setState(() {
                    _applied.add(index);
                  });
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Applied price adjustment for ${suggestion.courtName}!')),
                  );
                },
          style: ElevatedButton.styleFrom(
            backgroundColor: isApplied ? SprintColors.surface : SprintColors.surfaceRaised,
            foregroundColor: isApplied ? SprintColors.textTertiary : SprintColors.textPrimary,
            side: BorderSide(color: isApplied ? SprintColors.border : SprintColors.primary),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          ),
          child: Text(isApplied ? 'Applied' : 'Apply', style: const TextStyle(fontSize: 12)),
        ),
      ],
    );
  }

  Widget _buildFlashDealCreator() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SprintCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SectionHeader(
                title: 'Create a flash deal',
                subtitle: 'Send an instant discount to boost slow hours',
              ),
              const SizedBox(height: SprintSpacing.md),
              const Text('Target court', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
              const SizedBox(height: 6),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                decoration: BoxDecoration(
                  color: SprintColors.surfaceRaised,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: SprintColors.border),
                ),
                child: DropdownButton<String>(
                  value: 'c2',
                  dropdownColor: SprintColors.surface,
                  isExpanded: true,
                  underline: const SizedBox(),
                  items: [
                    for (final c in DataRepository.courts)
                      DropdownMenuItem(
                        value: c.id,
                        child: Text(c.name, style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary)),
                      ),
                  ],
                  onChanged: (val) {},
                ),
              ),
              const SizedBox(height: 12),
              const Text('Discount percentage', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
              const SizedBox(height: 6),
              Row(
                children: [
                  _discountChip('20%'),
                  const SizedBox(width: 8),
                  _discountChip('30%'),
                  const SizedBox(width: 8),
                  _discountChip('50%'),
                ],
              ),
              const SizedBox(height: SprintSpacing.lg),
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Flash deal sent to local customers!')),
                    );
                  },
                  icon: const Icon(Icons.flash_on, size: 16),
                  label: const Text('Launch Flash Deal'),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: SprintSpacing.lg),
        
        // Custom Rule Creator Card
        SprintCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SectionHeader(
                title: 'Set bulk pricing rule',
                subtitle: 'Apply flat price adjustments across time slots',
              ),
              const SizedBox(height: SprintSpacing.md),
              const Text('Target days', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
              const SizedBox(height: 6),
              _buildDropdown(
                value: _selectedDays,
                items: const ['Weekdays', 'Weekends', 'Saturdays', 'Sundays', 'Everyday'],
                onChanged: (val) {
                  if (val != null) setState(() => _selectedDays = val);
                },
              ),
              const SizedBox(height: 12),
              const Text('Time range', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
              const SizedBox(height: 6),
              _buildDropdown(
                value: _selectedTime,
                items: const ['6 AM–9 AM', '11 AM–1 PM', '1 PM–4 PM', '5 PM–9 PM', '6 PM–8 PM'],
                onChanged: (val) {
                  if (val != null) setState(() => _selectedTime = val);
                },
              ),
              const SizedBox(height: 12),
              const Text('Price adjustment', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
              const SizedBox(height: 6),
              _buildDropdown(
                value: _selectedAdjustment,
                items: const ['Increase by', 'Decrease by'],
                onChanged: (val) {
                  if (val != null) setState(() => _selectedAdjustment = val);
                },
              ),
              const SizedBox(height: 12),
              const Text('Adjustment amount (Rupees)', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
              const SizedBox(height: 6),
              TextField(
                controller: _amountController,
                keyboardType: TextInputType.number,
                style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary),
                decoration: InputDecoration(
                  filled: true,
                  fillColor: SprintColors.surfaceRaised,
                  prefixText: '₹',
                  prefixStyle: const TextStyle(color: SprintColors.textSecondary),
                  hintText: 'e.g. 200',
                  hintStyle: const TextStyle(color: SprintColors.textTertiary),
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(8),
                    borderSide: const BorderSide(color: SprintColors.border),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(8),
                    borderSide: const BorderSide(color: SprintColors.border),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(8),
                    borderSide: const BorderSide(color: SprintColors.primary),
                  ),
                ),
              ),
              const SizedBox(height: SprintSpacing.lg),
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  onPressed: _addBulkRule,
                  icon: const Icon(Icons.add, size: 16),
                  label: const Text('Add Rule'),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: SprintSpacing.lg),
        
        // Weather dynamic pricing card
        SprintCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Expanded(
                    child: SectionHeader(
                      title: 'Weather dynamic pricing',
                      subtitle: 'Auto-adjust rates based on weather forecasts',
                    ),
                  ),
                  Switch(
                    value: _weatherPricingEnabled,
                    activeTrackColor: SprintColors.primary,
                    onChanged: (val) {
                      setState(() => _weatherPricingEnabled = val);
                    },
                  ),
                ],
              ),
              const SizedBox(height: SprintSpacing.md),
              if (_weatherPricingEnabled) ...[
                CheckboxListTile(
                  value: _rainOutdoorDiscount,
                  activeColor: SprintColors.primary,
                  title: const Text('Rainy day outdoor discount (-20%)', style: TextStyle(fontSize: 13, color: SprintColors.textPrimary)),
                  subtitle: const Text('Applies to Court 1 & 4 when rain is predicted', style: TextStyle(fontSize: 11, color: SprintColors.textSecondary)),
                  contentPadding: EdgeInsets.zero,
                  controlAffinity: ListTileControlAffinity.leading,
                  onChanged: (val) {
                    if (val != null) setState(() => _rainOutdoorDiscount = val);
                  },
                ),
                CheckboxListTile(
                  value: _heatOutdoorDiscount,
                  activeColor: SprintColors.primary,
                  title: const Text('Extreme heat outdoor relief (-30%)', style: TextStyle(fontSize: 13, color: SprintColors.textPrimary)),
                  subtitle: const Text('Applies to Court 1 & 4 on peak afternoons (12-4 PM)', style: TextStyle(fontSize: 11, color: SprintColors.textSecondary)),
                  contentPadding: EdgeInsets.zero,
                  controlAffinity: ListTileControlAffinity.leading,
                  onChanged: (val) {
                    if (val != null) setState(() => _heatOutdoorDiscount = val);
                  },
                ),
                CheckboxListTile(
                  value: _rainIndoorPremium,
                  activeColor: SprintColors.primary,
                  title: const Text('Indoor rain premium (+10%)', style: TextStyle(fontSize: 13, color: SprintColors.textPrimary)),
                  subtitle: const Text('Increase rates for Court 2, 3, 5 when outdoors is poor', style: TextStyle(fontSize: 11, color: SprintColors.textSecondary)),
                  contentPadding: EdgeInsets.zero,
                  controlAffinity: ListTileControlAffinity.leading,
                  onChanged: (val) {
                    if (val != null) setState(() => _rainIndoorPremium = val);
                  },
                ),
                const SizedBox(height: SprintSpacing.md),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Weather pricing rules updated and saved!')),
                      );
                    },
                    icon: const Icon(Icons.save_outlined, size: 16),
                    label: const Text('Save Weather Rules'),
                  ),
                ),
              ] else ...[
                const Padding(
                  padding: EdgeInsets.symmetric(vertical: SprintSpacing.md),
                  child: Text(
                    'Weather dynamic adjustments are disabled. Outdoor and indoor rates will remain at standard base/peak pricing.',
                    style: TextStyle(fontSize: 12, color: SprintColors.textTertiary),
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: SprintSpacing.lg),

        SprintCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SectionHeader(
                title: 'Active rules',
                subtitle: 'Bulk rules running automatically',
              ),
              const SizedBox(height: SprintSpacing.md),
              if (_rules.isEmpty)
                const Padding(
                  padding: EdgeInsets.symmetric(vertical: 8),
                  child: Text('No active rules configured.', style: TextStyle(color: SprintColors.textTertiary)),
                ),
              for (int i = 0; i < _rules.length; i++) ...[
                if (i > 0) const Divider(height: 8, color: SprintColors.border),
                _ruleRow(i, _rules[i]),
              ],
            ],
          ),
        ),
      ],
    );
  }

  Widget _ruleRow(int index, String rule) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          const Icon(Icons.check_circle_outline, color: SprintColors.primary, size: 16),
          const SizedBox(width: 8),
          Expanded(child: Text(rule, style: SprintTextStyles.bodyMedium)),
          IconButton(
            icon: const Icon(Icons.delete_outline, size: 16, color: SprintColors.danger),
            onPressed: () {
              setState(() {
                _rules.removeAt(index);
              });
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Rule deleted.')),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildDropdown({
    required String value,
    required List<String> items,
    required ValueChanged<String?> onChanged,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      decoration: BoxDecoration(
        color: SprintColors.surfaceRaised,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: SprintColors.border),
      ),
      child: DropdownButton<String>(
        value: value,
        dropdownColor: SprintColors.surface,
        isExpanded: true,
        underline: const SizedBox(),
        items: [
          for (final item in items)
            DropdownMenuItem(
              value: item,
              child: Text(item, style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary)),
            ),
        ],
        onChanged: onChanged,
      ),
    );
  }

  void _addBulkRule() {
    final amountText = _amountController.text.trim();
    if (amountText.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter an adjustment amount.')),
      );
      return;
    }
    final amount = double.tryParse(amountText);
    if (amount == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid number for the amount.')),
      );
      return;
    }

    final prefix = _selectedAdjustment == 'Increase by' ? '+' : '-';
    final ruleText = '$_selectedDays $_selectedTime — $prefix${inr(amount)}';
    
    setState(() {
      _rules.add(ruleText);
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Bulk rule added: "$ruleText"')),
    );
  }

  Widget _discountChip(String label) {
    final active = label == '20%';
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        color: active ? SprintColors.primarySurface : SprintColors.surfaceRaised,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: active ? SprintColors.primary : SprintColors.border),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 12,
          color: active ? SprintColors.primary : SprintColors.textPrimary,
          fontWeight: active ? FontWeight.bold : FontWeight.normal,
        ),
      ),
    );
  }
}
