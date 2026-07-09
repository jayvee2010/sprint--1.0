import 'package:flutter/material.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import '../widgets/shared_widgets.dart';

class RepairReminder {
  final String task;
  final String court;
  final String urgency; // Urgent, Normal, Low
  bool isDone;

  RepairReminder({
    required this.task,
    required this.court,
    required this.urgency,
    this.isDone = false,
  });
}

class BillChecklist {
  final String name;
  bool isPaid;

  BillChecklist({
    required this.name,
    this.isPaid = false,
  });
}

class ChecklistItem {
  final String name;
  bool isDone;

  ChecklistItem({
    required this.name,
    this.isDone = false,
  });
}

class ChecklistsScreen extends StatefulWidget {
  const ChecklistsScreen({super.key});

  @override
  State<ChecklistsScreen> createState() => _ChecklistsScreenState();
}

class _ChecklistsScreenState extends State<ChecklistsScreen> {
  // State lists
  final List<RepairReminder> _repairs = [
    RepairReminder(task: 'Fix loose netting on Court 1', court: 'Court 1', urgency: 'Urgent'),
    RepairReminder(task: 'Replace LED floodlight bulb', court: 'Court 3', urgency: 'Normal'),
    RepairReminder(task: 'Groom turf rubber infill pile', court: 'Court 4', urgency: 'Low'),
  ];

  final List<BillChecklist> _bills = [
    BillChecklist(name: 'Electricity utility bill (₹18,500)', isPaid: true),
    BillChecklist(name: 'Water supply connection bill (₹3,200)', isPaid: true),
    BillChecklist(name: 'Staff salaries payroll (₹45,000)', isPaid: false),
    BillChecklist(name: 'Turf cleaning & maintenance service (₹8,000)', isPaid: false),
    BillChecklist(name: 'Internet & dashboard booking software (₹1,500)', isPaid: true),
  ];

  final List<ChecklistItem> _dailyTasks = [
    ChecklistItem(name: 'Sanitize washrooms & players lounge', isDone: true),
    ChecklistItem(name: 'Refill drinking water stations', isDone: false),
    ChecklistItem(name: 'Empty garbage bins near courts', isDone: false),
    ChecklistItem(name: 'Test court floodlights alignment', isDone: true),
  ];

  final List<ChecklistItem> _staffShifts = [
    ChecklistItem(name: 'Amit (Head Coach) - Present', isDone: true),
    ChecklistItem(name: 'Ramesh (Turf Operator) - Present', isDone: true),
    ChecklistItem(name: 'Suresh (Security Guard) - Present', isDone: true),
  ];

  final List<ChecklistItem> _inventoryChecks = [
    ChecklistItem(name: 'Football count (12 verified)', isDone: true),
    ChecklistItem(name: 'Badminton racquets (8 verified)', isDone: true),
    ChecklistItem(name: 'Pickleball paddles (6 verified)', isDone: false),
    ChecklistItem(name: 'First-aid kit refilled & checked', isDone: true),
  ];

  // Input controllers for adding repairs
  final _repairTaskController = TextEditingController();
  String _selectedCourt = 'Court 1';
  String _selectedUrgency = 'Normal';

  // Input controller for adding custom bills
  final _billNameController = TextEditingController();

  @override
  void dispose() {
    _repairTaskController.dispose();
    _billNameController.dispose();
    super.dispose();
  }

  void _addRepairReminder() {
    final taskText = _repairTaskController.text.trim();
    if (taskText.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please describe the repair work.')),
      );
      return;
    }

    setState(() {
      _repairs.add(
        RepairReminder(
          task: taskText,
          court: _selectedCourt,
          urgency: _selectedUrgency,
        ),
      );
      _repairTaskController.clear();
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Added repair reminder: "$taskText"')),
    );
  }

  void _addCustomBill() {
    final billText = _billNameController.text.trim();
    if (billText.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a bill description.')),
      );
      return;
    }

    setState(() {
      _bills.add(BillChecklist(name: billText));
      _billNameController.clear();
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Added bill item: "$billText"')),
    );
  }

  Color _getUrgencyColor(String urgency) {
    switch (urgency) {
      case 'Urgent':
        return SprintColors.danger;
      case 'Normal':
        return SprintColors.warning;
      default:
        return SprintColors.info;
    }
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.of(context).size.width >= 900;

    return Scaffold(
      backgroundColor: SprintColors.background,
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(SprintSpacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (wide)
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    flex: 3,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildRepairsListCard(),
                        const SizedBox(height: SprintSpacing.lg),
                        _buildBillsListCard(),
                      ],
                    ),
                  ),
                  const SizedBox(width: SprintSpacing.lg),
                  Expanded(
                    flex: 2,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildAddRepairCard(),
                        const SizedBox(height: SprintSpacing.lg),
                        _buildOperationsTasksCard(),
                        const SizedBox(height: SprintSpacing.lg),
                        _buildStaffScheduleCard(),
                        const SizedBox(height: SprintSpacing.lg),
                        _buildInventoryCard(),
                      ],
                    ),
                  ),
                ],
              )
            else
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildAddRepairCard(),
                  const SizedBox(height: SprintSpacing.lg),
                  _buildRepairsListCard(),
                  const SizedBox(height: SprintSpacing.lg),
                  _buildBillsListCard(),
                  const SizedBox(height: SprintSpacing.lg),
                  _buildOperationsTasksCard(),
                  const SizedBox(height: SprintSpacing.lg),
                  _buildStaffScheduleCard(),
                  const SizedBox(height: SprintSpacing.lg),
                  _buildInventoryCard(),
                ],
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildAddRepairCard() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Set repair reminder',
            subtitle: 'Log turf maintenance, floodlights, or netting work',
          ),
          const SizedBox(height: SprintSpacing.md),
          const Text('Work description', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
          const SizedBox(height: 6),
          TextField(
            controller: _repairTaskController,
            style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary),
            decoration: InputDecoration(
              filled: true,
              fillColor: SprintColors.surfaceRaised,
              hintText: 'e.g. Repair fence tear on Court 2',
              hintStyle: const TextStyle(color: SprintColors.textTertiary, fontSize: 13),
              contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.border)),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.border)),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.primary)),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Court location', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                    const SizedBox(height: 6),
                    _buildDropdown(
                      value: _selectedCourt,
                      items: const ['Court 1', 'Court 2', 'Court 3', 'Court 4', 'Court 5', 'All Courts'],
                      onChanged: (val) {
                        if (val != null) setState(() => _selectedCourt = val);
                      },
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Urgency', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                    const SizedBox(height: 6),
                    _buildDropdown(
                      value: _selectedUrgency,
                      items: const ['Urgent', 'Normal', 'Low'],
                      onChanged: (val) {
                        if (val != null) setState(() => _selectedUrgency = val);
                      },
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: SprintSpacing.lg),
          SizedBox(
            width: double.infinity,
            child: FilledButton.icon(
              onPressed: _addRepairReminder,
              icon: const Icon(Icons.notification_add_outlined, size: 16),
              label: const Text('Add Reminder'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildRepairsListCard() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Repair & maintenance reminders',
            subtitle: 'Outstanding turf tasks needing focus',
          ),
          const SizedBox(height: SprintSpacing.md),
          if (_repairs.isEmpty)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 24),
              child: Center(
                child: Text('No repair reminders logged.', style: TextStyle(color: SprintColors.textTertiary, fontSize: 13)),
              ),
            )
          else
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: _repairs.length,
              separatorBuilder: (context, index) => const Divider(height: 16, color: SprintColors.border),
              itemBuilder: (context, index) {
                final item = _repairs[index];
                return Row(
                  children: [
                    Checkbox(
                      value: item.isDone,
                      activeColor: SprintColors.primary,
                      onChanged: (val) {
                        if (val != null) setState(() => item.isDone = val);
                      },
                    ),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item.task,
                            style: TextStyle(
                              fontSize: 13,
                              color: item.isDone ? SprintColors.textTertiary : SprintColors.textPrimary,
                              decoration: item.isDone ? TextDecoration.lineThrough : TextDecoration.none,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Row(
                            children: [
                              Text(item.court, style: const TextStyle(fontSize: 11, color: SprintColors.textSecondary)),
                              const SizedBox(width: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                                decoration: BoxDecoration(
                                  color: _getUrgencyColor(item.urgency).withValues(alpha: 0.15),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  item.urgency,
                                  style: TextStyle(
                                    fontSize: 9,
                                    color: _getUrgencyColor(item.urgency),
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.delete_outline, size: 16, color: SprintColors.danger),
                      onPressed: () {
                        setState(() {
                          _repairs.removeAt(index);
                        });
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Reminder deleted.')),
                        );
                      },
                    ),
                  ],
                );
              },
            ),
        ],
      ),
    );
  }

  Widget _buildBillsListCard() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Monthly bills & payroll',
            subtitle: 'Track overhead expenses and salary payouts',
          ),
          const SizedBox(height: SprintSpacing.md),
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: _bills.length,
            separatorBuilder: (context, index) => const Divider(height: 12, color: SprintColors.border),
            itemBuilder: (context, index) {
              final item = _bills[index];
              return Row(
                children: [
                  Checkbox(
                    value: item.isPaid,
                    activeColor: SprintColors.primary,
                    onChanged: (val) {
                      if (val != null) setState(() => item.isPaid = val);
                    },
                  ),
                  Expanded(
                    child: Text(
                      item.name,
                      style: TextStyle(
                        fontSize: 13,
                        color: item.isPaid ? SprintColors.textTertiary : SprintColors.textPrimary,
                        decoration: item.isPaid ? TextDecoration.lineThrough : TextDecoration.none,
                      ),
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                    decoration: BoxDecoration(
                      color: item.isPaid
                          ? SprintColors.primary.withValues(alpha: 0.15)
                          : SprintColors.danger.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      item.isPaid ? 'Paid' : 'Unpaid',
                      style: TextStyle(
                        fontSize: 9,
                        color: item.isPaid ? SprintColors.primary : SprintColors.danger,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              );
            },
          ),
          const SizedBox(height: SprintSpacing.md),
          const Divider(height: 16, color: SprintColors.border),
          // Add custom bill section
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _billNameController,
                  style: const TextStyle(fontSize: 12, color: SprintColors.textPrimary),
                  decoration: const InputDecoration(
                    hintText: 'Add custom monthly bill description...',
                    hintStyle: TextStyle(color: SprintColors.textTertiary, fontSize: 12),
                    isDense: true,
                    contentPadding: EdgeInsets.symmetric(vertical: 8),
                    border: InputBorder.none,
                  ),
                ),
              ),
              IconButton(
                icon: const Icon(Icons.add_circle_outline, color: SprintColors.primary, size: 20),
                onPressed: _addCustomBill,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildOperationsTasksCard() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Daily operations checklist',
            subtitle: 'Daily chores for smooth turf management',
          ),
          const SizedBox(height: SprintSpacing.md),
          for (final item in _dailyTasks)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 2),
              child: Row(
                children: [
                  Checkbox(
                    value: item.isDone,
                    activeColor: SprintColors.primary,
                    onChanged: (val) {
                      if (val != null) setState(() => item.isDone = val);
                    },
                  ),
                  Expanded(
                    child: Text(
                      item.name,
                      style: TextStyle(
                        fontSize: 13,
                        color: item.isDone ? SprintColors.textTertiary : SprintColors.textPrimary,
                        decoration: item.isDone ? TextDecoration.lineThrough : TextDecoration.none,
                      ),
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildStaffScheduleCard() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Staff shifts & attendance',
            subtitle: 'Track team shifts scheduled for today',
          ),
          const SizedBox(height: SprintSpacing.md),
          for (final item in _staffShifts)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 2),
              child: Row(
                children: [
                  Checkbox(
                    value: item.isDone,
                    activeColor: SprintColors.primary,
                    onChanged: (val) {
                      if (val != null) setState(() => item.isDone = val);
                    },
                  ),
                  Expanded(
                    child: Text(
                      item.name,
                      style: TextStyle(
                        fontSize: 13,
                        color: item.isDone ? SprintColors.textPrimary : SprintColors.textTertiary,
                      ),
                    ),
                  ),
                  Container(
                    width: 6,
                    height: 6,
                    decoration: BoxDecoration(
                      color: item.isDone ? SprintColors.primary : SprintColors.textTertiary,
                      shape: BoxShape.circle,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Text(
                    item.isDone ? 'On Duty' : 'Off Duty',
                    style: TextStyle(fontSize: 10, color: item.isDone ? SprintColors.primary : SprintColors.textTertiary),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildInventoryCard() {
    return SprintCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Inventory & equipment checklist',
            subtitle: 'Check asset stocks before booking slots',
          ),
          const SizedBox(height: SprintSpacing.md),
          for (final item in _inventoryChecks)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 2),
              child: Row(
                children: [
                  Checkbox(
                    value: item.isDone,
                    activeColor: SprintColors.primary,
                    onChanged: (val) {
                      if (val != null) setState(() => item.isDone = val);
                    },
                  ),
                  Expanded(
                    child: Text(
                      item.name,
                      style: TextStyle(
                        fontSize: 13,
                        color: item.isDone ? SprintColors.textTertiary : SprintColors.textPrimary,
                        decoration: item.isDone ? TextDecoration.lineThrough : TextDecoration.none,
                      ),
                    ),
                  ),
                ],
              ),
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
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 1),
      decoration: BoxDecoration(
        color: SprintColors.surfaceRaised,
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
    );
  }
}
