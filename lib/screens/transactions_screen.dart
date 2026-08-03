import 'package:flutter/material.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import '../widgets/shared_widgets.dart';
import '../models/models.dart';
import '../data/data_repository.dart';

class TransactionsScreen extends StatefulWidget {
  const TransactionsScreen({super.key});

  @override
  State<TransactionsScreen> createState() => _TransactionsScreenState();
}

class _TransactionsScreenState extends State<TransactionsScreen> {
  // Court occupancy database grid percentage
  final Map<String, List<int>> _courtUtilization = {
    'Court 1 (Football)': [55, 45, 60, 50, 75, 95, 90], // Mon-Sun
    'Court 2 (Badminton)': [40, 35, 50, 45, 65, 85, 80],
    'Court 3 (Badminton)': [30, 25, 40, 35, 55, 75, 70],
    'Court 4 (Cricket)': [50, 40, 55, 45, 70, 90, 85],
    'Court 5 (Pickleball)': [45, 40, 50, 50, 60, 80, 75],
  };

  final List<String> _days = const ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // Filters state
  String _searchQuery = '';
  String _selectedCourt = 'All';
  String _selectedStatus = 'All';
  String _selectedMethod = 'All';

  Color _getUtilizationColor(int percentage) {
    if (percentage >= 85) {
      return SprintColors.primaryDark;
    } else if (percentage >= 60) {
      return SprintColors.primary;
    } else if (percentage >= 40) {
      return SprintColors.primary.withValues(alpha: 0.6);
    } else if (percentage >= 20) {
      return SprintColors.primary.withValues(alpha: 0.25);
    } else {
      return SprintColors.surfaceRaised;
    }
  }

  Color _getTextColor(int percentage) {
    if (percentage >= 60) {
      return Colors.black;
    } else {
      return SprintColors.textPrimary;
    }
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.of(context).size.width >= 900;

    // Filtered transaction items
    final filteredTransactions = DataRepository.transactions.where((tx) {
      final matchesSearch = tx.playerName.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          tx.id.toLowerCase().contains(_searchQuery.toLowerCase());
      final matchesCourt = _selectedCourt == 'All' || tx.courtName.contains(_selectedCourt);
      final matchesStatus = _selectedStatus == 'All' ||
          (_selectedStatus == 'Paid' && tx.isPaid) ||
          (_selectedStatus == 'Pending' && !tx.isPaid);
      final matchesMethod = _selectedMethod == 'All' || tx.paymentMethod == _selectedMethod;

      return matchesSearch && matchesCourt && matchesStatus && matchesMethod;
    }).toList();

    return Scaffold(
      backgroundColor: SprintColors.background,
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(SprintSpacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SectionHeader(
              title: 'Transactions & reports',
              subtitle: 'Track booking financials and court occupancy rates',
            ),
            const SizedBox(height: SprintSpacing.lg),

            if (wide)
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(flex: 3, child: _buildTransactionsList(filteredTransactions)),
                  const SizedBox(width: SprintSpacing.lg),
                  Expanded(flex: 2, child: _buildUtilisationGrid()),
                ],
              )
            else
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildUtilisationGrid(),
                  const SizedBox(height: SprintSpacing.lg),
                  _buildTransactionsList(filteredTransactions),
                ],
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildUtilisationGrid() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Court occupancy grid',
            subtitle: 'Utilisation percentage by day of week',
          ),
          const SizedBox(height: SprintSpacing.md),
          // Day header row
          Row(
            children: [
              const SizedBox(width: 90), // alignment offset for court labels
              for (final day in _days)
                Expanded(
                  child: Center(
                    child: Text(
                      day,
                      style: SprintTextStyles.labelMedium.copyWith(
                        fontWeight: FontWeight.bold,
                        color: SprintColors.textSecondary,
                      ),
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 6),
          // Court utilisation rows
          for (final entry in _courtUtilization.entries) ...[
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  SizedBox(
                    width: 90,
                    child: Text(
                      entry.key,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textPrimary),
                    ),
                  ),
                  for (final pct in entry.value)
                    Expanded(
                      child: Container(
                        height: 34,
                        margin: const EdgeInsets.symmetric(horizontal: 2),
                        decoration: BoxDecoration(
                          color: _getUtilizationColor(pct),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Center(
                          child: Text(
                            '$pct%',
                            style: TextStyle(
                              fontSize: 9,
                              fontWeight: FontWeight.bold,
                              color: _getTextColor(pct),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ],
          const SizedBox(height: SprintSpacing.md),
          // Grid Legend
          Row(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              Text('Utilisation legend:', style: SprintTextStyles.labelMedium),
              const SizedBox(width: 8),
              _legendItem('Empty', _getUtilizationColor(10)),
              _legendItem('Low', _getUtilizationColor(30)),
              _legendItem('Mid', _getUtilizationColor(55)),
              _legendItem('Full', _getUtilizationColor(90)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _legendItem(String label, Color color) {
    return Padding(
      padding: const EdgeInsets.only(left: 8),
      child: Row(
        children: [
          Container(
            width: 10,
            height: 10,
            decoration: BoxDecoration(
              color: color,
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(width: 4),
          Text(label, style: const TextStyle(fontSize: 10, color: SprintColors.textSecondary)),
        ],
      ),
    );
  }

  Widget _buildTransactionsList(List<BookingTransaction> transactions) {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Transaction history',
            subtitle: 'Search and filter customer payments',
          ),
          const SizedBox(height: SprintSpacing.md),

          // Filters Card
          Container(
            padding: const EdgeInsets.all(SprintSpacing.sm),
            decoration: BoxDecoration(
              color: SprintColors.surfaceRaised,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: SprintColors.border),
            ),
            child: Column(
              children: [
                // Search bar
                TextField(
                  onChanged: (val) => setState(() => _searchQuery = val),
                  style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary),
                  decoration: const InputDecoration(
                    prefixIcon: Icon(Icons.search, size: 16, color: SprintColors.textSecondary),
                    hintText: 'Search by customer name or ID...',
                    hintStyle: TextStyle(color: SprintColors.textTertiary, fontSize: 13),
                    isDense: true,
                    contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    border: InputBorder.none,
                  ),
                ),
                const Divider(height: 16, color: SprintColors.border),
                // Dropdown filters row
                Row(
                  children: [
                    // Court Dropdown
                    Expanded(
                      child: _buildFilterDropdown(
                        label: 'Court',
                        value: _selectedCourt,
                        items: const ['All', 'Court 1', 'Court 2', 'Court 3', 'Court 4', 'Court 5'],
                        onChanged: (val) {
                          if (val != null) setState(() => _selectedCourt = val);
                        },
                      ),
                    ),
                    const SizedBox(width: 8),
                    // Status Dropdown
                    Expanded(
                      child: _buildFilterDropdown(
                        label: 'Status',
                        value: _selectedStatus,
                        items: const ['All', 'Paid', 'Pending'],
                        onChanged: (val) {
                          if (val != null) setState(() => _selectedStatus = val);
                        },
                      ),
                    ),
                    const SizedBox(width: 8),
                    // Method Dropdown
                    Expanded(
                      child: _buildFilterDropdown(
                        label: 'Method',
                        value: _selectedMethod,
                        items: const ['All', 'UPI', 'Card', 'Cash'],
                        onChanged: (val) {
                          if (val != null) setState(() => _selectedMethod = val);
                        },
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: SprintSpacing.md),

          // Ledger list
          if (transactions.isEmpty)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 40),
              child: Center(
                child: Text(
                  'No transactions found matching your filters.',
                  style: TextStyle(color: SprintColors.textTertiary, fontSize: 13),
                ),
              ),
            )
          else
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: transactions.length,
              separatorBuilder: (context, index) => const Divider(height: 16, color: SprintColors.border),
              itemBuilder: (context, index) {
                final tx = transactions[index];
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 2),
                  child: Row(
                    children: [
                      // Status dot indicator
                      Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          color: tx.isPaid ? SprintColors.primary : SprintColors.danger,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 12),
                      // Details
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Text(
                                  tx.playerName,
                                  style: SprintTextStyles.bodyLarge.copyWith(fontSize: 14, fontWeight: FontWeight.bold),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  '(${tx.id})',
                                  style: SprintTextStyles.labelMedium.copyWith(fontSize: 11),
                                ),
                              ],
                            ),
                            const SizedBox(height: 2),
                            Text(
                              '${tx.courtName} · ${tx.dateTimeString}',
                              style: SprintTextStyles.labelMedium.copyWith(color: SprintColors.textSecondary),
                            ),
                          ],
                        ),
                      ),
                      // Value & Method
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            inr(tx.amount),
                            style: SprintTextStyles.dataMedium.copyWith(
                              fontSize: 14,
                              color: SprintColors.textPrimary,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Row(
                            children: [
                              Text(
                                tx.paymentMethod,
                                style: SprintTextStyles.labelMedium.copyWith(fontSize: 11),
                              ),
                              const SizedBox(width: 4),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                                decoration: BoxDecoration(
                                  color: tx.isPaid
                                      ? SprintColors.primary.withValues(alpha: 0.15)
                                      : SprintColors.danger.withValues(alpha: 0.15),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  tx.isPaid ? 'Paid' : 'Unpaid',
                                  style: TextStyle(
                                    fontSize: 9,
                                    color: tx.isPaid ? SprintColors.primary : SprintColors.danger,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),
        ],
      ),
    );
  }

  Widget _buildFilterDropdown({
    required String label,
    required String value,
    required List<String> items,
    required ValueChanged<String?> onChanged,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(fontSize: 10, color: SprintColors.textSecondary, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 4),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 1),
          decoration: BoxDecoration(
            color: SprintColors.surface,
            borderRadius: BorderRadius.circular(6),
            border: Border.all(color: SprintColors.border),
          ),
          child: DropdownButton<String>(
            value: value,
            dropdownColor: SprintColors.surface,
            isExpanded: true,
            isDense: true,
            underline: const SizedBox(),
            style: const TextStyle(fontSize: 12, color: SprintColors.textPrimary),
            items: [
              for (final item in items)
                DropdownMenuItem(
                  value: item,
                  child: Text(item),
                ),
            ],
            onChanged: onChanged,
          ),
        ),
      ],
    );
  }
}
